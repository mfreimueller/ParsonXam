// Read lazily so tests can change process.env between files.
export function config() {
  const env = process.env;
  return {
    port: Number(env.PORT ?? 3000),
    databaseUrl: env.DATABASE_URL ?? 'mysql://parsonxam:parsonxam@localhost:3306/parsonxam',
    testAdminUrl: env.TEST_DATABASE_ADMIN_URL ?? 'mysql://root:rootpassword@localhost:3306/mysql',
    allowedOrigins: (env.ALLOWED_ORIGINS ?? '')
      .split(',')
      .map((o) => o.trim())
      .filter(Boolean),
    // Number of trusted reverse proxies in front of Node (Uberspace: 1). See clientIp().
    trustedProxyHops: Math.max(0, Math.floor(Number(env.TRUSTED_PROXY_HOPS ?? 1)) || 0),
    maxBodyBytes: Number(env.MAX_BODY_BYTES) > 0 ? Number(env.MAX_BODY_BYTES) : 2 * 1024 * 1024,
    authLogRetentionDays: Number(env.AUTH_LOG_RETENTION_DAYS) > 0 ? Number(env.AUTH_LOG_RETENTION_DAYS) : 180,
    // Language of the sign-in email when the request does not name one: 'de' (default) or 'en'.
    defaultLocale: (env.DEFAULT_LOCALE ?? 'de').trim().toLowerCase() === 'en' ? ('en' as const) : ('de' as const),
    publicTeacherUrl: env.PUBLIC_TEACHER_URL ?? 'http://localhost:5174',
    // Enabled sign-in providers, by id (see src/auth/registry.ts).
    authProviders: (env.AUTH_PROVIDERS ?? 'email')
      .split(',')
      .map((p) => p.trim().toLowerCase())
      .filter(Boolean),
    // Cookies need Secure over HTTPS; only plain-http local development turns this off.
    sessionCookieSecure: (env.SESSION_COOKIE_SECURE ?? 'true').toLowerCase() !== 'false',
    // Accept `Authorization: Bearer` for teachers; for a teacher app on a different site than the API.
    authBearerFallback: (env.AUTH_BEARER_FALLBACK ?? 'false').toLowerCase() === 'true',
    smtp: {
      host: env.SMTP_HOST ?? '',
      port: Number(env.SMTP_PORT ?? 587),
      user: env.SMTP_USER ?? '',
      pass: env.SMTP_PASS ?? '',
      from: env.SMTP_FROM ?? 'noreply@localhost',
    },
  };
}

// Per-provider provisioning: AUTH_<ID>_POLICY (existing-only | auto-create) and
// AUTH_<ID>_ALLOWED_EMAIL_DOMAINS (comma list, needed for auto-create). <ID> is upper-case, `-` becomes `_`.
export function providerSettings(id: string): { policy: string; allowedEmailDomains: string[] } {
  const key = `AUTH_${id.toUpperCase().replace(/[^A-Z0-9]/g, '_')}`;
  return {
    policy: (process.env[`${key}_POLICY`] ?? 'existing-only').trim().toLowerCase(),
    allowedEmailDomains: (process.env[`${key}_ALLOWED_EMAIL_DOMAINS`] ?? '')
      .split(',')
      .map((d) => d.trim().toLowerCase().replace(/^@/, ''))
      .filter(Boolean),
  };
}

// Origins whose browser requests may change teacher data: the allow-list plus the teacher app itself.
export function trustedOrigins(): string[] {
  const own = (() => {
    try {
      return new URL(config().publicTeacherUrl).origin;
    } catch {
      return null;
    }
  })();
  return [...config().allowedOrigins, ...(own ? [own] : [])];
}
