import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { app } from '../src/app.js';
import { clientIp } from '../src/lib/http.js';
import { resetRateLimits } from '../src/lib/rate_limit.js';
import { useTestDb } from './helpers.js';
import type { Context } from 'hono';

useTestDb();

beforeEach(() => {
  resetRateLimits();
});
afterEach(() => {
  delete process.env.TRUSTED_PROXY_HOPS;
  delete process.env.MAX_BODY_BYTES;
});

const ctx = (xff?: string) => ({ req: { header: (n: string) => (n === 'x-forwarded-for' ? xff : undefined) } }) as unknown as Context;

describe('clientIp', () => {
  it('takes the entry our proxy appended, not the client-controlled first one', () => {
    expect(clientIp(ctx('6.6.6.6, 1.2.3.4'))).toBe('1.2.3.4');
    expect(clientIp(ctx('9.9.9.9, 6.6.6.6, 1.2.3.4'))).toBe('1.2.3.4');
  });

  it('honours TRUSTED_PROXY_HOPS', () => {
    process.env.TRUSTED_PROXY_HOPS = '2';
    expect(clientIp(ctx('6.6.6.6, 1.2.3.4, 10.0.0.1'))).toBe('1.2.3.4');
  });

  it('falls back to the socket (unknown without one) when the header is missing, too short or hops is 0', () => {
    expect(clientIp(ctx(undefined))).toBe('unknown');
    process.env.TRUSTED_PROXY_HOPS = '2';
    expect(clientIp(ctx('1.2.3.4'))).toBe('unknown');
    process.env.TRUSTED_PROXY_HOPS = '0';
    expect(clientIp(ctx('1.2.3.4'))).toBe('unknown');
  });

  it('cannot be escaped by varying the first X-Forwarded-For entry', async () => {
    const hitVerify = (first: string) =>
      app.request('/api/teacher/auth/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Forwarded-For': `${first}, 1.2.3.4` },
        body: JSON.stringify({ token: 'f'.repeat(64) }),
      });
    for (let i = 0; i < 30; i++) expect((await hitVerify(`10.0.0.${i}`)).status).toBe(400);
    const res = await hitVerify('10.9.9.9');
    expect(res.status).toBe(429);
  });
});

describe('body limit', () => {
  const post = (body: string) =>
    app.request('/api/teacher/auth/request-link', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body,
    });

  it('accepts a body under the limit', async () => {
    process.env.MAX_BODY_BYTES = '1000';
    expect((await post(JSON.stringify({ email: 'a@b.cd' }))).status).toBe(202);
  });

  it('rejects an oversized body with a 413 JSON error', async () => {
    process.env.MAX_BODY_BYTES = '1000';
    const res = await post(JSON.stringify({ email: 'a@b.cd', pad: 'x'.repeat(2000) }));
    expect(res.status).toBe(413);
    expect(await res.json()).toMatchObject({ error: 'PAYLOAD_TOO_LARGE' });
  });

  it('fits the largest legitimate import by default', async () => {
    // 50 template puzzles with 20000-char templates is 1 MB of payload.
    const big = JSON.stringify({ puzzles: Array.from({ length: 50 }, () => ({ template: 'x'.repeat(20000) })) });
    const res = await post(big);
    expect(res.status).not.toBe(413);
  });
});

describe('security headers', () => {
  it('sets the standard hardening headers and allows cross-origin reads', async () => {
    const res = await app.request('/api/health');
    expect(res.headers.get('x-content-type-options')).toBe('nosniff');
    expect(res.headers.get('x-frame-options')).toBeTruthy();
    expect(res.headers.get('referrer-policy')).toBeTruthy();
    expect(res.headers.get('strict-transport-security')).toBeTruthy();
    expect(res.headers.get('cross-origin-resource-policy')).toBe('cross-origin');
  });

  it('keeps CORS headers on the same response', async () => {
    process.env.ALLOWED_ORIGINS = 'https://example.github.io';
    const res = await app.request('/api/health', { headers: { Origin: 'https://example.github.io' } });
    expect(res.headers.get('access-control-allow-origin')).toBe('https://example.github.io');
    expect(res.headers.get('x-content-type-options')).toBe('nosniff');
  });
});
