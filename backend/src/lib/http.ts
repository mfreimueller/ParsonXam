import type { Context } from 'hono';
import type { ZodType, ZodTypeDef } from 'zod';
import { getConnInfo } from '@hono/node-server/conninfo';
import { AppError } from '../errors.js';
import { config } from '../config.js';

export async function parseJson<T>(c: Context, schema: ZodType<T, ZodTypeDef, unknown>): Promise<T> {
  let raw: unknown;
  try {
    raw = await c.req.json();
  } catch {
    throw new AppError(400, 'VALIDATION', 'Request body must be valid JSON.');
  }
  const result = schema.safeParse(raw);
  if (!result.success) {
    const first = result.error.issues[0];
    const where = first?.path.join('.') || 'body';
    throw new AppError(400, 'VALIDATION', `${where}: ${first?.message ?? 'invalid'}`);
  }
  return result.data;
}

// The client controls the left side of X-Forwarded-For; only entries appended by our own proxies
// (the right side) can be trusted. With N trusted hops the address we want is the Nth from the right.
// Without enough entries the header cannot be trusted at all, so fall back to the socket peer.
export function clientIp(c: Context): string {
  const hops = config().trustedProxyHops;
  if (hops > 0) {
    const entries = (c.req.header('x-forwarded-for') ?? '')
      .split(',')
      .map((e) => e.trim())
      .filter(Boolean);
    const entry = entries[entries.length - hops];
    if (entry && entries.length >= hops) return entry;
  }
  try {
    return getConnInfo(c).remote.address || 'unknown';
  } catch {
    return 'unknown'; // no socket, e.g. app.request() in tests
  }
}
