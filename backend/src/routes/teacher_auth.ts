import { randomBytes, timingSafeEqual } from 'node:crypto';
import { Hono, type Context } from 'hono';
import { z } from 'zod';
import { getDb } from '../db/connection.js';
import { AppError } from '../errors.js';
import { config } from '../config.js';
import { parseJson, clientIp } from '../lib/http.js';
import { rateLimit } from '../lib/rate_limit.js';
import { recordAuthEvent } from '../lib/audit.js';
import { createSession, deleteSession } from '../lib/teacher_auth.js';
import { teacherAuth, type TeacherVariables } from '../middleware/teacher_auth.js';
import { getProvider, providers } from '../auth/registry.js';
import { resolveTeacher } from '../auth/identity.js';
import { clearSessionCookie, setFlowCookie, setSessionCookie, takeFlowCookie } from '../auth/cookies.js';
import type { LoginProvider, ProvisioningPolicy, VerifiedIdentity } from '../auth/types.js';

export const teacherAuthRoutes = new Hono<{ Variables: TeacherVariables }>();

const requestSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(255),
  // Only picks the language of the mail. Optional; anything but 'de' or 'en' is a VALIDATION error.
  locale: z.enum(['de', 'en']).optional(),
});
const verifySchema = z.object({ token: z.string().min(10).max(200) });

function entryOf<K extends LoginProvider['kind']>(
  id: string,
  kind: K
): { provider: Extract<LoginProvider, { kind: K }>; policy: ProvisioningPolicy } {
  const entry = getProvider(id);
  // Same answer for "unknown" and "wrong kind": no reason to describe what is enabled.
  if (!entry || entry.provider.kind !== kind) throw new AppError(404, 'NOT_FOUND', 'No such sign-in method.');
  return entry as never;
}

const providerId = (c: Context) => c.req.param('provider') ?? '';

// Turns a proven identity into a teacher + session cookie. Shared by every provider kind.
async function signIn(c: Context, identity: VerifiedIdentity, id: string) {
  const entry = getProvider(id)!;
  const db = getDb();
  const ip = clientIp(c);
  const teacher = await resolveTeacher(db, identity, entry.policy, ip);
  const session = await createSession(db, teacher.id);
  await recordAuthEvent(db, 'login_success', teacher.id, ip);
  setSessionCookie(c, session.token, session.expiresAt);
  return { session, teacher };
}

async function requestLink(c: Context, id: string) {
  const { provider } = entryOf(id, 'email-link');
  const { email, locale } = await parseJson(c, requestSchema);
  await provider.request(getDb(), email, { ip: clientIp(c), locale });
  return c.json({ ok: true }, 202);
}

async function verifyLink(c: Context, id: string) {
  const { provider } = entryOf(id, 'email-link');
  const { token } = await parseJson(c, verifySchema);
  const identity = await provider.verify(getDb(), token, { ip: clientIp(c) });
  const { session, teacher } = await signIn(c, identity, id);
  return c.json({
    expiresAt: session.expiresAt.toISOString(),
    teacher,
    // Only for a teacher app on another site than the API (cookie not usable there).
    ...(config().authBearerFallback ? { token: session.token } : {}),
  });
}

teacherAuthRoutes.get('/auth/providers', (c) =>
  c.json([...providers().values()].map(({ provider: p }) => ({ id: p.id, kind: p.kind, label: p.label })))
);

teacherAuthRoutes.post('/auth/:provider/request', (c) => requestLink(c, providerId(c)));
teacherAuthRoutes.post('/auth/:provider/verify', rateLimit('verify', 30, 60_000), (c) =>
  verifyLink(c, providerId(c))
);
// Aliases from before providers existed.
teacherAuthRoutes.post('/auth/request-link', (c) => requestLink(c, 'email'));
teacherAuthRoutes.post('/auth/verify', rateLimit('verify', 30, 60_000), (c) => verifyLink(c, 'email'));

const redirectUri = (id: string) =>
  `${new URL(config().publicTeacherUrl).origin}/api/teacher/auth/${encodeURIComponent(id)}/callback`;

teacherAuthRoutes.get('/auth/:provider/start', rateLimit('auth-start', 30, 60_000), async (c) => {
  const id = providerId(c);
  const { provider } = entryOf(id, 'redirect');
  // Binds this browser to the flow: the callback must come back with the same value.
  const state = randomBytes(24).toString('base64url');
  const { url, stash } = await provider.start(c, { state, redirectUri: redirectUri(id) });
  setFlowCookie(c, id, { state, stash: stash ?? null });
  return c.redirect(url, 302);
});

teacherAuthRoutes.get('/auth/:provider/callback', rateLimit('verify', 30, 60_000), async (c) => {
  const id = providerId(c);
  const { provider } = entryOf(id, 'redirect');
  // A browser navigation, so failures go back to the login page instead of showing JSON.
  const fail = (code: string) => c.redirect(`${config().publicTeacherUrl}/login?error=${encodeURIComponent(code)}`, 302);
  try {
    const flow = takeFlowCookie(c, id);
    const given = c.req.query('state') ?? '';
    if (!flow || !safeEqual(flow.state, given)) {
      await recordAuthEvent(getDb(), 'login_failed', null, clientIp(c));
      return fail('LOGIN_FAILED');
    }
    const identity = await provider.callback(c, { redirectUri: redirectUri(id), stash: flow.stash });
    await signIn(c, identity, id);
    return c.redirect(`${config().publicTeacherUrl}/classes`, 302);
  } catch (err) {
    if (err instanceof AppError) return fail(err.code);
    console.error('sign-in callback failed', id, err instanceof Error ? err.message : err);
    await recordAuthEvent(getDb(), 'login_failed', null, clientIp(c));
    return fail('LOGIN_FAILED');
  }
});

function safeEqual(a: string, b: string): boolean {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

teacherAuthRoutes.post('/auth/logout', teacherAuth, async (c) => {
  await deleteSession(getDb(), c.get('sessionToken'));
  await recordAuthEvent(getDb(), 'logout', c.get('teacher').id, clientIp(c));
  clearSessionCookie(c);
  return c.json({ ok: true });
});

teacherAuthRoutes.get('/me', teacherAuth, (c) => c.json({ teacher: c.get('teacher') }));
