import type { Context } from 'hono';
import type { SQLInstance } from '../db/sql.js';

// What a provider proves about the person. Everything else (teacher row, session) is the core's job.
export interface VerifiedIdentity {
  provider: string;
  /** Stable id inside the provider (OIDC `sub`, SAML NameID, normalised email for the email link). */
  subject: string;
  email: string | null;
  /** Only true when the provider itself vouched for the address. Gates account linking. */
  emailVerified: boolean;
  displayName: string | null;
}

export interface ProviderBase {
  id: string;
  label: string;
}

/** Sign-in by mailing a one-time link (or code) the person pastes back. */
export interface EmailLinkProvider extends ProviderBase {
  kind: 'email-link';
  /** Must not reveal whether the address is known; the route answers 202 either way. */
  request(
    db: SQLInstance,
    email: string,
    /** `locale` only chooses the language of the mail; the default is config().defaultLocale. */
    ctx: { ip: string | null; locale?: 'de' | 'en' }
  ): Promise<void>;
  verify(db: SQLInstance, token: string, ctx: { ip: string | null }): Promise<VerifiedIdentity>;
}

/** Sign-in at an external identity provider (OIDC, SAML). */
export interface RedirectProvider extends ProviderBase {
  kind: 'redirect';
  /**
   * Returns the URL to send the browser to. It must carry `ctx.state` (OIDC `state`, SAML RelayState).
   * `stash` is kept server-side-bound in a short-lived httpOnly cookie and handed back to callback()
   * (e.g. the OIDC nonce and PKCE verifier).
   */
  start(c: Context, ctx: { state: string; redirectUri: string }): Promise<{ url: string; stash?: string }>;
  /** The `state` check already passed. Validate the response fully and return who signed in. */
  callback(c: Context, ctx: { redirectUri: string; stash: string | null }): Promise<VerifiedIdentity>;
}

export type LoginProvider = EmailLinkProvider | RedirectProvider;

/** Who may get a teacher account on first sign-in. Existing teachers can always link by verified email. */
export type ProvisioningPolicy =
  | { provisioning: 'existing-only' }
  | { provisioning: 'auto-create'; allowedEmailDomains: string[] };
