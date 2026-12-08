import type { Context } from 'hono';
import { deleteCookie, getCookie, setCookie } from 'hono/cookie';
import { config } from '../config.js';
import { SESSION_MS } from '../lib/teacher_auth.js';

// __Host- makes browsers refuse the cookie unless it is Secure, Path=/ and has no Domain, so a
// sibling subdomain cannot plant one. It needs HTTPS, hence only when Secure is on.
export function sessionCookieName(): string {
  return config().sessionCookieSecure ? '__Host-parsonxam_session' : 'parsonxam_session';
}

export function setSessionCookie(c: Context, token: string, expiresAt: Date): void {
  setCookie(c, sessionCookieName(), token, {
    httpOnly: true,
    secure: config().sessionCookieSecure,
    sameSite: 'Strict',
    path: '/',
    maxAge: Math.max(0, Math.floor((expiresAt.getTime() - Date.now()) / 1000)) || SESSION_MS / 1000,
  });
}

export function clearSessionCookie(c: Context): void {
  deleteCookie(c, sessionCookieName(), { path: '/', secure: config().sessionCookieSecure });
}

export function readSessionCookie(c: Context): string | null {
  return getCookie(c, sessionCookieName()) || null;
}

// Short-lived, only for the redirect round trip. Lax, not Strict: the IdP sends the browser back
// with a cross-site navigation, and a Strict cookie would not be sent along.
const FLOW_COOKIE = (id: string) => `${config().sessionCookieSecure ? '__Host-' : ''}parsonxam_flow_${id}`;
const FLOW_MAX_AGE_S = 10 * 60;

export interface FlowState {
  state: string;
  stash: string | null;
}

export function setFlowCookie(c: Context, providerId: string, flow: FlowState): void {
  setCookie(c, FLOW_COOKIE(providerId), Buffer.from(JSON.stringify(flow)).toString('base64url'), {
    httpOnly: true,
    secure: config().sessionCookieSecure,
    sameSite: 'Lax',
    path: '/',
    maxAge: FLOW_MAX_AGE_S,
  });
}

// One use: reading clears it, so a replayed callback has nothing to match.
export function takeFlowCookie(c: Context, providerId: string): FlowState | null {
  const raw = getCookie(c, FLOW_COOKIE(providerId));
  deleteCookie(c, FLOW_COOKIE(providerId), { path: '/', secure: config().sessionCookieSecure });
  if (!raw) return null;
  try {
    const v = JSON.parse(Buffer.from(raw, 'base64url').toString()) as Partial<FlowState>;
    return typeof v.state === 'string' ? { state: v.state, stash: typeof v.stash === 'string' ? v.stash : null } : null;
  } catch {
    return null;
  }
}
