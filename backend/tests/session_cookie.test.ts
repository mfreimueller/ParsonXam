import { describe, it, expect, beforeEach, beforeAll, afterAll, afterEach } from 'vitest';
import { app } from '../src/app.js';
import { setMailSender, type Mail } from '../src/lib/mailer.js';
import { resetRateLimits } from '../src/lib/rate_limit.js';
import { createSession } from '../src/lib/teacher_auth.js';
import { addTeacher } from '../src/lib/teachers.js';
import { sessionCookie, signedInTeacher, teacherOrigin, tokenFromSetCookie, useTestDb } from './helpers.js';

const t = useTestDb();
let mails: Mail[] = [];

beforeAll(async () => {
  setMailSender(async (m) => void mails.push(m));
  await addTeacher(t.current().db, 'cookie@school.edu', 'Cookie Teacher');
});
afterAll(() => setMailSender(null));
beforeEach(() => {
  mails = [];
  resetRateLimits();
});
afterEach(() => {
  delete process.env.AUTH_BEARER_FALLBACK;
  delete process.env.SESSION_COOKIE_SECURE;
  delete process.env.ALLOWED_ORIGINS;
});

const json = { 'Content-Type': 'application/json' };

async function verifyResponse(path = '/api/teacher/auth/verify'): Promise<Response> {
  await app.request('/api/teacher/auth/request-link', { method: 'POST', headers: json, body: JSON.stringify({ email: 'cookie@school.edu' }) });
  const token = /token=([a-f0-9]+)/.exec(mails.at(-1)!.text)![1]!;
  return app.request(path, { method: 'POST', headers: json, body: JSON.stringify({ token }) });
}

describe('session cookie', () => {
  it('is HttpOnly, SameSite=Strict, Path=/, Secure, __Host- prefixed, with the session length', async () => {
    const res = await verifyResponse();
    const line = res.headers.getSetCookie()[0]!;
    expect(line).toMatch(/^__Host-parsonxam_session=[a-f0-9]{20,};/);
    expect(line).toContain('HttpOnly');
    expect(line).toContain('Secure');
    expect(line).toContain('SameSite=Strict');
    expect(line).toContain('Path=/');
    expect(line).not.toContain('Domain');
    const maxAge = Number(/Max-Age=(\d+)/.exec(line)![1]);
    expect(maxAge).toBeGreaterThan(30 * 86400 - 60);
    expect(maxAge).toBeLessThanOrEqual(30 * 86400);
  });

  it('drops Secure and the __Host- prefix when SESSION_COOKIE_SECURE=false', async () => {
    process.env.SESSION_COOKIE_SECURE = 'false';
    const line = (await verifyResponse()).headers.getSetCookie()[0]!;
    expect(line).toMatch(/^parsonxam_session=/);
    expect(line).not.toContain('Secure');
    expect(line).toContain('HttpOnly');
  });

  it('is cleared on logout, which also ends the session', async () => {
    const token = tokenFromSetCookie(await verifyResponse())!;
    const res = await app.request('/api/teacher/auth/logout', {
      method: 'POST',
      headers: { Cookie: sessionCookie(token), Origin: teacherOrigin() },
    });
    expect(res.status).toBe(200);
    const line = res.headers.getSetCookie()[0]!;
    expect(line).toContain('__Host-parsonxam_session=;');
    expect(line).toMatch(/Max-Age=0|Expires=Thu, 01 Jan 1970/);
    const me = await app.request('/api/teacher/me', { headers: { Cookie: sessionCookie(token) } });
    expect(me.status).toBe(401);
  });

  it('answers 401 without cookie and without Bearer', async () => {
    expect((await app.request('/api/teacher/me')).status).toBe(401);
  });
});

describe('Bearer fallback', () => {
  it('is refused by default and accepted (with token in the verify response) when enabled', async () => {
    const { teacher } = await addTeacher(t.current().db, 'cookie@school.edu', 'Cookie Teacher');
    const { token } = await createSession(t.current().db, teacher.id);
    const bearer = { Authorization: `Bearer ${token}` };
    expect((await app.request('/api/teacher/me', { headers: bearer })).status).toBe(401);

    process.env.AUTH_BEARER_FALLBACK = 'true';
    expect((await app.request('/api/teacher/me', { headers: bearer })).status).toBe(200);
    // Bearer needs no Origin: other sites cannot set that header.
    const post = await app.request('/api/teacher/auth/logout', { method: 'POST', headers: bearer });
    expect(post.status).toBe(200);

    const res = await verifyResponse();
    expect(((await res.json()) as { token?: string }).token).toMatch(/^[a-f0-9]{20,}$/);
  });
});

describe('cross-site protection', () => {
  it('rejects state-changing cookie requests with a foreign or missing Origin, allows safe methods', async () => {
    const me = await signedInTeacher(t.current().db, 'csrf@school.edu', 'Csrf');
    const { teacher } = await addTeacher(t.current().db, 'csrf@school.edu', 'Csrf');
    const cookie = sessionCookie((await createSession(t.current().db, teacher.id)).token);
    const create = (origin?: string) =>
      app.request('/api/teacher/classes', {
        method: 'POST',
        headers: { ...json, Cookie: cookie, ...(origin ? { Origin: origin } : {}) },
        body: JSON.stringify({ name: 'C' }),
      });

    for (const origin of ['https://evil.example', undefined]) {
      const res = await create(origin);
      expect(res.status).toBe(403);
      expect(await res.json()).toMatchObject({ error: 'CROSS_SITE_REQUEST' });
    }
    expect((await create(teacherOrigin())).status).toBe(201);
    expect((await me.call('POST', '/api/teacher/classes', { name: 'D' })).status).toBe(201);

    // Reads do not change anything, so no Origin is needed.
    const read = await app.request('/api/teacher/classes', { headers: { Cookie: cookie } });
    expect(read.status).toBe(200);
  });

  it('also trusts origins from ALLOWED_ORIGINS', async () => {
    process.env.ALLOWED_ORIGINS = 'https://teachers.example';
    const { teacher } = await addTeacher(t.current().db, 'csrf@school.edu', 'Csrf');
    const cookie = sessionCookie((await createSession(t.current().db, teacher.id)).token);
    const res = await app.request('/api/teacher/classes', {
      method: 'POST',
      headers: { ...json, Cookie: cookie, Origin: 'https://teachers.example' },
      body: JSON.stringify({ name: 'E' }),
    });
    expect(res.status).toBe(201);
  });
});

describe('CORS with credentials', () => {
  it('allows credentials for allow-listed origins only', async () => {
    process.env.ALLOWED_ORIGINS = 'https://teachers.example';
    const ok = await app.request('/api/teacher/me', { headers: { Origin: 'https://teachers.example' } });
    expect(ok.headers.get('access-control-allow-credentials')).toBe('true');
    expect(ok.headers.get('access-control-allow-origin')).toBe('https://teachers.example');
    const other = await app.request('/api/teacher/me', { headers: { Origin: 'https://evil.example' } });
    expect(other.headers.get('access-control-allow-origin')).toBeNull();
  });
});

describe('old alias routes', () => {
  it('request-link and verify work, and so do the provider-scoped routes', async () => {
    const aliasReq = await app.request('/api/teacher/auth/request-link', {
      method: 'POST', headers: json, body: JSON.stringify({ email: 'cookie@school.edu' }),
    });
    expect(aliasReq.status).toBe(202);
    const scopedReq = await app.request('/api/teacher/auth/email/request', {
      method: 'POST', headers: json, body: JSON.stringify({ email: 'cookie@school.edu' }),
    });
    expect(scopedReq.status).toBe(202);
    const token = /token=([a-f0-9]+)/.exec(mails.at(-1)!.text)![1]!;
    const res = await app.request('/api/teacher/auth/email/verify', { method: 'POST', headers: json, body: JSON.stringify({ token }) });
    expect(res.status).toBe(200);
    expect(tokenFromSetCookie(res)).toBeTruthy();
    expect((await verifyResponse('/api/teacher/auth/verify')).status).toBe(200);
  });

  it('lists providers and 404s unknown or wrong-kind ones', async () => {
    const list = await app.request('/api/teacher/auth/providers');
    expect(await list.json()).toEqual([{ id: 'email', kind: 'email-link', label: 'Email link' }]);
    expect((await app.request('/api/teacher/auth/nope/start')).status).toBe(404);
    expect((await app.request('/api/teacher/auth/email/start')).status).toBe(404);
  });
});
