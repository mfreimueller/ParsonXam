import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { app } from '../src/app.js';
import { resolveTeacher } from '../src/auth/identity.js';
import { loadProviders, registerProvider, resetProviders } from '../src/auth/registry.js';
import type { ProvisioningPolicy, RedirectProvider, VerifiedIdentity } from '../src/auth/types.js';
import { resetRateLimits } from '../src/lib/rate_limit.js';
import { addTeacher, disableTeacher } from '../src/lib/teachers.js';
import { sessionCookie, teacherOrigin, tokenFromSetCookie, useTestDb } from './helpers.js';

const t = useTestDb();

// Stands in for an OIDC/SAML provider: "signs in" whoever `who` currently is.
let who: VerifiedIdentity;
const fake: RedirectProvider = {
  id: 'fake',
  kind: 'redirect',
  label: 'Fake SSO',
  async start(_c, { state, redirectUri }) {
    return { url: `https://idp.example/authorize?state=${state}&redirect_uri=${encodeURIComponent(redirectUri)}`, stash: 'nonce-1' };
  },
  async callback(c, { stash }) {
    if (stash !== 'nonce-1' || c.req.query('code') !== 'good') throw new Error('bad response');
    return who;
  },
};

const identity = (over: Partial<VerifiedIdentity> = {}): VerifiedIdentity => ({
  provider: 'fake',
  subject: 'sub-1',
  email: 'sso@school.edu',
  emailVerified: true,
  displayName: 'Sso Person',
  ...over,
});

beforeEach(() => {
  resetRateLimits();
  resetProviders();
  registerProvider(fake);
  who = identity();
});
afterEach(() => {
  resetProviders();
  delete process.env.AUTH_PROVIDERS;
  delete process.env.AUTH_FAKE_POLICY;
});

// Runs start, then plays the browser: keeps the flow cookie and follows the IdP's redirect back.
async function startFlow() {
  const start = await app.request('/api/teacher/auth/fake/start');
  const url = new URL(start.headers.get('location')!);
  const cookie = start.headers.getSetCookie()[0]!;
  return { start, url, flowCookie: cookie.split(';')[0]!, cookieLine: cookie };
}
const callback = (flowCookie: string, query: string) =>
  app.request(`/api/teacher/auth/fake/callback?${query}`, { headers: { Cookie: flowCookie } });

describe('redirect provider flow (fake IdP)', () => {
  it('start -> callback sets the session and redirects to the teacher app', async () => {
    await addTeacher(t.current().db, 'sso@school.edu', 'Sso Person');
    const { start, url, flowCookie, cookieLine } = await startFlow();
    expect(start.status).toBe(302);
    expect(url.origin + url.pathname).toBe('https://idp.example/authorize');
    expect(url.searchParams.get('redirect_uri')).toMatch(/\/api\/teacher\/auth\/fake\/callback$/);
    expect(cookieLine).toContain('HttpOnly');
    expect(cookieLine).toContain('SameSite=Lax'); // the IdP return is a cross-site navigation

    const res = await callback(flowCookie, `state=${url.searchParams.get('state')}&code=good`);
    expect(res.status).toBe(302);
    expect(res.headers.get('location')).toBe('http://localhost:5174/classes');
    const session = tokenFromSetCookie(res)!;
    expect(session).toBeTruthy();

    const me = await app.request('/api/teacher/me', { headers: { Cookie: sessionCookie(session) } });
    expect(await me.json()).toMatchObject({ teacher: { email: 'sso@school.edu' } });

    const [row] = await t.current().db<{ n: number }[]>`
      SELECT COUNT(*) AS n FROM teacher_identities WHERE provider = 'fake' AND subject = 'sub-1' AND last_login_at IS NOT NULL`;
    expect(Number(row!.n)).toBe(1);
  });

  it('refuses a wrong, missing or replayed state', async () => {
    await addTeacher(t.current().db, 'sso@school.edu', 'Sso Person');
    const { url, flowCookie } = await startFlow();
    const state = url.searchParams.get('state')!;

    for (const [cookie, q] of [[flowCookie, 'state=forged&code=good'], ['', `state=${state}&code=good`], [flowCookie, 'code=good']] as const) {
      const res = await callback(cookie, q);
      expect(res.headers.get('location')).toBe('http://localhost:5174/login?error=LOGIN_FAILED');
      expect(tokenFromSetCookie(res)).toBeNull();
    }
    const ok = await callback(flowCookie, `state=${state}&code=good`);
    expect(ok.headers.get('location')).toBe('http://localhost:5174/classes');
  });

  it('sends provider failures back to the login page without a session', async () => {
    await addTeacher(t.current().db, 'sso@school.edu', 'Sso Person');
    const { url, flowCookie } = await startFlow();
    const res = await callback(flowCookie, `state=${url.searchParams.get('state')}&code=bad`);
    expect(res.headers.get('location')).toBe('http://localhost:5174/login?error=LOGIN_FAILED');
    expect(tokenFromSetCookie(res)).toBeNull();
  });

  it('reports NOT_REGISTERED for unknown people under existing-only', async () => {
    who = identity({ email: 'stranger@school.edu', subject: 'sub-x' });
    const { url, flowCookie } = await startFlow();
    const res = await callback(flowCookie, `state=${url.searchParams.get('state')}&code=good`);
    expect(res.headers.get('location')).toBe('http://localhost:5174/login?error=NOT_REGISTERED');
  });

  it('lists the provider and refuses email-link routes for it', async () => {
    const list = (await (await app.request('/api/teacher/auth/providers')).json()) as { id: string }[];
    expect(list.map((p) => p.id)).toEqual(['email', 'fake']);
    const res = await app.request('/api/teacher/auth/fake/request', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: 'a@b.co' }),
    });
    expect(res.status).toBe(404);
  });
});

describe('resolveTeacher', () => {
  const existing: ProvisioningPolicy = { provisioning: 'existing-only' };
  const auto: ProvisioningPolicy = { provisioning: 'auto-create', allowedEmailDomains: ['uni.edu'] };

  it('links a verified email to the existing teacher once, then finds it by (provider, subject)', async () => {
    const db = t.current().db;
    const { teacher } = await addTeacher(db, 'link@school.edu', 'Link');
    const first = await resolveTeacher(db, identity({ email: 'Link@School.edu', subject: 's-link' }), existing);
    expect(first.id).toBe(teacher.id);
    // Later the IdP reports another address: the subject still identifies the teacher.
    const second = await resolveTeacher(db, identity({ email: 'other@elsewhere.org', emailVerified: false, subject: 's-link' }), existing);
    expect(second.id).toBe(teacher.id);
  });

  it('never links or creates on an unverified email', async () => {
    const db = t.current().db;
    await addTeacher(db, 'victim@uni.edu', 'Victim');
    const spoof = identity({ email: 'victim@uni.edu', emailVerified: false, subject: 's-spoof' });
    for (const policy of [existing, auto]) {
      await expect(resolveTeacher(db, spoof, policy)).rejects.toMatchObject({ status: 403, code: 'NOT_REGISTERED' });
    }
    const fresh = identity({ email: 'new@uni.edu', emailVerified: false, subject: 's-new' });
    await expect(resolveTeacher(db, fresh, auto)).rejects.toMatchObject({ code: 'NOT_REGISTERED' });
  });

  it('existing-only rejects unknown people; auto-create makes teachers only for allowed domains', async () => {
    const db = t.current().db;
    const newbie = identity({ email: 'newbie@uni.edu', subject: 's-newbie', displayName: 'Newbie' });
    await expect(resolveTeacher(db, newbie, existing)).rejects.toMatchObject({ status: 403, code: 'NOT_REGISTERED' });

    const created = await resolveTeacher(db, newbie, auto);
    expect(created).toMatchObject({ email: 'newbie@uni.edu', displayName: 'Newbie' });
    expect((await resolveTeacher(db, newbie, existing)).id).toBe(created.id); // now known by identity
    const rows = await db<{ provider: string }[]>`SELECT provider FROM teacher_identities WHERE teacher_id = ${created.id} ORDER BY provider`;
    expect(rows.map((r) => r.provider)).toEqual(['email', 'fake']);

    const outsider = identity({ email: 'x@gmail.com', subject: 's-out' });
    await expect(resolveTeacher(db, outsider, auto)).rejects.toMatchObject({ code: 'NOT_REGISTERED' });
  });

  it('rejects disabled teachers on every path, and via the provider routes', async () => {
    const db = t.current().db;
    await addTeacher(db, 'gone@school.edu', 'Gone');
    who = identity({ email: 'gone@school.edu', subject: 's-gone' });
    await resolveTeacher(db, who, existing); // linked while enabled
    await disableTeacher(db, 'gone@school.edu');

    await expect(resolveTeacher(db, who, existing)).rejects.toMatchObject({ status: 403, code: 'ACCOUNT_DISABLED' });
    const byEmail = identity({ email: 'gone@school.edu', subject: 's-other-sub' });
    await expect(resolveTeacher(db, byEmail, existing)).rejects.toMatchObject({ code: 'ACCOUNT_DISABLED' });

    const { url, flowCookie } = await startFlow();
    const res = await callback(flowCookie, `state=${url.searchParams.get('state')}&code=good`);
    expect(res.headers.get('location')).toBe('http://localhost:5174/login?error=ACCOUNT_DISABLED');
    expect(tokenFromSetCookie(res)).toBeNull();
  });
});

describe('identities and registry', () => {
  it('addTeacher creates the email identity', async () => {
    const db = t.current().db;
    const { teacher } = await addTeacher(db, 'Fresh@School.edu', 'Fresh');
    const rows = await db<{ provider: string; subject: string }[]>`
      SELECT provider, subject FROM teacher_identities WHERE teacher_id = ${teacher.id}`;
    expect(rows).toEqual([{ provider: 'email', subject: 'fresh@school.edu' }]);
  });

  it('fails fast on unknown providers and bad policies', () => {
    process.env.AUTH_PROVIDERS = 'email,mystery';
    expect(() => loadProviders()).toThrow(/Unknown AUTH_PROVIDERS entry "mystery"/);
    process.env.AUTH_PROVIDERS = 'email';
    process.env.AUTH_EMAIL_POLICY = 'auto-create';
    expect(() => loadProviders()).toThrow(/ALLOWED_EMAIL_DOMAINS/);
    process.env.AUTH_EMAIL_POLICY = 'whatever';
    expect(() => loadProviders()).toThrow(/unknown policy/);
    delete process.env.AUTH_EMAIL_POLICY;
  });

  it('keeps the allowed origin helper consistent', () => {
    expect(teacherOrigin()).toBe('http://localhost:5174');
  });
});
