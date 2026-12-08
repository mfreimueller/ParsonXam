import type { Context, Next } from 'hono';
import { getDb } from '../db/connection.js';
import { AppError } from '../errors.js';
import { config, trustedOrigins } from '../config.js';
import { hashToken } from '../lib/hash.js';
import type { Teacher } from '../lib/teachers.js';
import { readSessionCookie } from '../auth/cookies.js';

export interface TeacherVariables {
  teacher: Teacher;
  sessionToken: string;
}

// Also used by student auth, which stays Bearer-only.
export function bearerToken(c: Context): string | null {
  const header = c.req.header('Authorization');
  if (!header?.startsWith('Bearer ')) return null;
  return header.slice(7) || null;
}

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

// A browser attaches the cookie to any request to us, including forged ones from other sites,
// so a state-changing request must come from a page we trust. Browsers always send Origin on
// these requests; a missing one is refused. Bearer requests need no check: a foreign page cannot set the header.
function requireTrustedOrigin(c: Context): void {
  if (SAFE_METHODS.has(c.req.method)) return;
  const origin = c.req.header('Origin');
  if (!origin || !trustedOrigins().includes(origin)) {
    throw new AppError(403, 'CROSS_SITE_REQUEST', 'This request came from an untrusted origin.');
  }
}

export async function teacherAuth(c: Context, next: Next) {
  const cookie = readSessionCookie(c);
  const bearer = config().authBearerFallback ? bearerToken(c) : null;
  const token = cookie ?? bearer;
  if (!token) throw new AppError(401, 'UNAUTHORIZED', 'Please sign in.');
  if (cookie) requireTrustedOrigin(c);

  const rows = await getDb()<Teacher[]>`
    SELECT t.id, t.email, t.display_name AS displayName
    FROM teacher_sessions s JOIN teachers t ON t.id = s.teacher_id
    WHERE s.token_hash = ${hashToken(token)} AND s.expires_at > ${new Date()}
      AND t.disabled_at IS NULL
  `;
  const teacher = rows[0];
  if (!teacher) throw new AppError(401, 'UNAUTHORIZED', 'Your session has expired. Please sign in again.');

  c.set('teacher', teacher);
  c.set('sessionToken', token);
  await next();
}
