# Sign-in providers

Teachers sign in through providers. The core never knows how someone proved who they are; it only receives a `VerifiedIdentity` and decides whether that identity belongs to a teacher. Today only the email link ships. OIDC (Entra, Google, Keycloak) or SAML (university single sign-on) is one new file plus configuration.

## How it works

```
provider (proves identity)  ->  resolveTeacher (who is this? may they in?)  ->  session cookie
src/auth/providers/*.ts         src/auth/identity.ts                            src/auth/cookies.ts
```

- `src/auth/types.ts` defines `VerifiedIdentity { provider, subject, email, emailVerified, displayName }` and two provider kinds:
  - `EmailLinkProvider` (`request`, `verify`): the person gets a one-time token by mail.
  - `RedirectProvider` (`start`, `callback`): the browser goes to an external identity provider and comes back.
- `src/auth/registry.ts` lists the available providers and enables those named in `AUTH_PROVIDERS`. An unknown id or a bad policy stops the server at startup.
- `src/auth/identity.ts` (`resolveTeacher`) looks up `teacher_identities` by `(provider, subject)`:
  1. Found: that teacher signs in (disabled teachers are refused with 403 `ACCOUNT_DISABLED`).
  2. Not found, `emailVerified` and a teacher with that email exists: the identity is linked to them.
  3. Otherwise the provisioning policy decides: `existing-only` (default) answers 403 `NOT_REGISTERED`; `auto-create` creates the teacher if the email's domain is in the allow-list.
- `src/routes/teacher_auth.ts` exposes `/auth/providers`, `/auth/:provider/{request,verify}` for email-link providers and `/auth/:provider/{start,callback}` for redirect providers. The old `/auth/request-link` and `/auth/verify` still work as aliases for `email`.
- After a successful sign-in the core creates the session and sets the httpOnly cookie. Providers never touch sessions.

For redirect providers the route generates a random `state`, stores it (plus whatever the provider returns as `stash`) in a 10 minute httpOnly cookie, and only calls `callback()` when the `state` query parameter matches that cookie. The cookie is `SameSite=Lax` because the identity provider sends the browser back with a cross-site navigation. A SAML POST binding is a cross-site POST, which Lax does not send; for that case the flow cookie needs `SameSite=None; Secure` (change `setFlowCookie`) or use the redirect binding.

## Adding an OIDC provider

1. Create `src/auth/providers/oidc_<name>.ts` exporting a `RedirectProvider`, for example `id: 'entra'`, `label: 'University login'`.
   - `start(c, { state, redirectUri })`: generate `nonce` and a PKCE verifier, build the authorization URL (`response_type=code`, `scope=openid email profile`, `state`, `nonce`, `code_challenge`, `redirect_uri`) and return `{ url, stash: JSON.stringify({ nonce, verifier }) }`.
   - `callback(c, { redirectUri, stash })`: exchange `code` at the token endpoint (with the PKCE verifier), validate the ID token, and return `{ provider: 'entra', subject: claims.sub, email: claims.email, emailVerified: claims.email_verified === true, displayName: claims.name }`.
2. Register it in `FACTORIES` in `src/auth/registry.ts`.
3. Configure the issuer, client id and secret through your own env vars read in the provider file (add them to `config.ts`, `.env.example` and `docs/deployment.md`).
4. Enable it: `AUTH_PROVIDERS=email,entra`.
5. Register the redirect URI at the identity provider: `<PUBLIC_TEACHER_URL origin>/api/teacher/auth/entra/callback`.
6. Choose the provisioning policy (see below).

Do not add a dependency lightly. A maintained OIDC library (for example `jose` for ID token verification) is usually safer than hand-rolled JWT checks; adding one needs approval (see SPEC Boundaries).

## Adding a SAML provider

Same shape: `start` builds the AuthnRequest and returns the IdP's SSO URL (`state` becomes RelayState), `callback` validates the signed response and returns the NameID as `subject` plus the email attribute. Verify the XML signature against the IdP certificate, the `Audience`, `Recipient`, `InResponseTo` and the validity window. Use a maintained SAML library; never parse and trust the assertion by hand.

## Provisioning policy

Set per provider through env vars, `<ID>` being the upper-case provider id:

| Variable | Default | Meaning |
|---|---|---|
| `AUTH_<ID>_POLICY` | `existing-only` | `existing-only`: only teachers an administrator added (`npm run teacher:add`) can sign in. `auto-create`: the first sign-in creates the teacher. |
| `AUTH_<ID>_ALLOWED_EMAIL_DOMAINS` | empty | Comma list, required for `auto-create`, for example `uni.example,staff.uni.example`. |

`auto-create` gives every person from those domains teacher access, including the ability to create classes. Use it only when the identity provider already restricts who can authenticate (staff only, not students). Linking to an existing teacher by verified email works under both policies.

## Security checklist for a new provider

- Bind the flow to the browser: `state` is checked by the core; also send and verify a `nonce` (OIDC) or `InResponseTo` (SAML), and use PKCE.
- Verify the token signature against the provider's published keys, and check `iss` (issuer), `aud` (your client id), `exp` and `nonce`. Reject `alg: none` and unexpected algorithms.
- Never trust an unverified email for account linking. Set `emailVerified` to true only when the provider says so (`email_verified === true`; for Entra the `email` claim is not guaranteed verified, so prefer the `sub`/`oid` plus `tid` and a tenant restriction). Otherwise someone who can register `victim@uni.example` at a lax provider takes over the account.
- Use a stable `subject` (`sub`, `oid`, NameID), never the email, so an address change does not change identity. If the provider has several tenants, include the issuer or tenant in the subject.
- Accept only the exact redirect URI registered at the provider; do not take it from the request.
- Do not log tokens, codes, assertions or ID tokens. Errors from `callback()` are logged without payload; throw `AppError` only for messages that are safe to show.
- Keep timeouts on calls to the provider and fail closed.
- Add a test like `tests/auth_providers.test.ts` with a fake provider covering state mismatch, an unverified email, a disabled teacher and an unregistered one.
