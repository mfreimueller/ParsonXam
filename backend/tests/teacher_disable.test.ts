import { describe, it, expect, beforeEach, beforeAll, afterAll } from 'vitest';
import { app } from '../src/app.js';
import { setMailSender, type Mail } from '../src/lib/mailer.js';
import { resetRateLimits } from '../src/lib/rate_limit.js';
import { recordAuthEvent } from '../src/lib/audit.js';
import { pruneAuthData } from '../src/lib/sweeper.js';
import { addTeacher, disableTeacher, enableTeacher } from '../src/lib/teachers.js';
import { sessionCookie, signedInTeacher, teacherOrigin, tokenFromSetCookie, useTestDb } from './helpers.js';

const t = useTestDb();
let mails: Mail[] = [];

beforeAll(() => setMailSender(async (m) => void mails.push(m)));
afterAll(() => setMailSender(null));
beforeEach(() => {
  mails = [];
  resetRateLimits();
});

const post = (path: string, body: unknown) =>
  app.request(path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
const events = async (teacherId: number | null) =>
  (await t.current().db<{ event: string }[]>`
    SELECT event FROM auth_events WHERE teacher_id <=> ${teacherId} ORDER BY id`).map((r) => r.event);

describe('disabled teachers', () => {
  it('cannot request a link (silent 202), verify an old one, or use a session; can return after enable', async () => {
    const db = t.current().db;
    const { id, email, call } = await signedInTeacher(db, 'off@school.edu', 'Off Teacher');
    expect((await call('GET', '/api/teacher/me')).status).toBe(200);

    // A link issued before disabling.
    await post('/api/teacher/auth/request-link', { email });
    const oldLink = /token=([a-f0-9]+)/.exec(mails[0]!.text)![1]!;

    expect((await disableTeacher(db, email)).found).toBe(true);
    const sessions = await db<{ n: number }[]>`SELECT COUNT(*) AS n FROM teacher_sessions WHERE teacher_id = ${id}`;
    expect(Number(sessions[0]!.n)).toBe(0);
    expect((await call('GET', '/api/teacher/me')).status).toBe(401);

    mails = [];
    const req = await post('/api/teacher/auth/request-link', { email });
    expect(req.status).toBe(202);
    expect(mails).toHaveLength(0);

    const verify = await post('/api/teacher/auth/verify', { token: oldLink });
    expect(verify.status).toBe(400);
    expect(await verify.json()).toMatchObject({ error: 'LINK_INVALID' });

    expect((await enableTeacher(db, email)).found).toBe(true);
    await post('/api/teacher/auth/request-link', { email });
    expect(mails).toHaveLength(1);
    const ok = await post('/api/teacher/auth/verify', { token: /token=([a-f0-9]+)/.exec(mails[0]!.text)![1]! });
    expect(ok.status).toBe(200);
  });

  it('reports unknown emails and cannot be added as a class member', async () => {
    const db = t.current().db;
    expect((await disableTeacher(db, 'ghost@school.edu')).found).toBe(false);
    expect((await enableTeacher(db, 'ghost@school.edu')).found).toBe(false);

    const owner = await signedInTeacher(db, 'owner@school.edu', 'Owner');
    await addTeacher(db, 'gone@school.edu', 'Gone');
    const cls = (await (await owner.call('POST', '/api/teacher/classes', { name: 'C' })).json()) as { class: { id: number } };
    await disableTeacher(db, 'gone@school.edu');
    const res = await owner.call('POST', `/api/teacher/classes/${cls.class.id}/members`, { email: 'gone@school.edu' });
    expect(res.status).toBe(404);
    expect(await res.json()).toMatchObject({ error: 'TEACHER_NOT_FOUND' });
  });
});

describe('auth audit log', () => {
  it('records the sign-in lifecycle without emails or tokens', async () => {
    const db = t.current().db;
    const { teacher } = await addTeacher(db, 'audit@school.edu', 'Audit');
    await post('/api/teacher/auth/request-link', { email: 'audit@school.edu' });
    const token = /token=([a-f0-9]+)/.exec(mails[0]!.text)![1]!;
    const res = await post('/api/teacher/auth/verify', { token });
    const session = tokenFromSetCookie(res)!;
    await post('/api/teacher/auth/verify', { token }); // reuse -> failed
    await app.request('/api/teacher/auth/logout', { method: 'POST', headers: { Cookie: sessionCookie(session), Origin: teacherOrigin() } });
    await disableTeacher(db, 'audit@school.edu');
    await enableTeacher(db, 'audit@school.edu');
    expect(await events(teacher.id)).toEqual([
      'link_requested',
      'login_success',
      'login_failed',
      'logout',
      'teacher_disabled',
      'teacher_enabled',
    ]);

    const cols = await db<{ COLUMN_NAME: string }[]>`
      SELECT COLUMN_NAME FROM information_schema.COLUMNS WHERE TABLE_NAME = 'auth_events' AND TABLE_SCHEMA = DATABASE()`;
    expect(cols.map((c) => c.COLUMN_NAME).sort()).toEqual(['created_at', 'event', 'id', 'ip', 'teacher_id']);
  });

  it('logs nothing for unknown addresses on request, and a null-teacher failure for a bogus token', async () => {
    const db = t.current().db;
    const before = await events(null);
    await post('/api/teacher/auth/request-link', { email: 'nobody@school.edu' });
    expect(await events(null)).toEqual(before);
    await post('/api/teacher/auth/verify', { token: 'e'.repeat(64) });
    expect(await events(null)).toEqual([...before, 'login_failed']);
    const rows = await db<{ n: number }[]>`SELECT COUNT(*) AS n FROM auth_events WHERE event = 'link_requested' AND teacher_id IS NULL`;
    expect(Number(rows[0]!.n)).toBe(0);
  });

  it('never breaks the caller when the write fails', async () => {
    const broken = (() => Promise.reject(new Error('db down'))) as unknown as Parameters<typeof recordAuthEvent>[0];
    await expect(recordAuthEvent(broken, 'login_success', 1)).resolves.toBeUndefined();
  });
});

describe('pruneAuthData', () => {
  it('removes old expired rows and old audit events only', async () => {
    const db = t.current().db;
    const { teacher } = await addTeacher(db, 'prune@school.edu', 'Prune');
    const now = new Date();
    const ago = (days: number) => new Date(now.getTime() - days * 86_400_000);
    const tok = (h: string, exp: Date) =>
      db`INSERT INTO login_tokens (teacher_id, token_hash, expires_at, created_at) VALUES (${teacher.id}, ${h.repeat(64)}, ${exp}, ${now})`;
    const ses = (h: string, exp: Date) =>
      db`INSERT INTO teacher_sessions (teacher_id, token_hash, expires_at, created_at) VALUES (${teacher.id}, ${h.repeat(64)}, ${exp}, ${now})`;
    await tok('a', ago(2));
    await tok('b', ago(0.5));
    await ses('a', ago(2));
    await ses('b', new Date(now.getTime() + 86_400_000));
    await db`DELETE FROM auth_events`;
    await db`INSERT INTO auth_events (teacher_id, event, created_at) VALUES (${teacher.id}, 'logout', ${ago(200)}), (${teacher.id}, 'logout', ${ago(10)})`;

    const res = await pruneAuthData(db, now);
    expect(res).toEqual({ tokens: 1, sessions: 1, events: 1 });
    const left = await db<{ n: number }[]>`SELECT COUNT(*) AS n FROM auth_events`;
    expect(Number(left[0]!.n)).toBe(1);
    const tokens = await db<{ n: number }[]>`SELECT COUNT(*) AS n FROM login_tokens WHERE teacher_id = ${teacher.id}`;
    expect(Number(tokens[0]!.n)).toBe(1);
  });
});
