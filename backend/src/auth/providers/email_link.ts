import { AppError } from '../../errors.js';
import { config } from '../../config.js';
import { generateToken } from '../../lib/token.js';
import { hashToken } from '../../lib/hash.js';
import { sendMail } from '../../lib/mailer.js';
import { hit } from '../../lib/rate_limit.js';
import { recordAuthEvent } from '../../lib/audit.js';
import { signInMail } from '../../lib/mail_templates.js';
import type { Teacher } from '../../lib/teachers.js';
import type { EmailLinkProvider } from '../types.js';

export const LOGIN_LINK_MS = 15 * 60 * 1000;
const LINK_WINDOW_MS = 15 * 60 * 1000;

const invalid = () => new AppError(400, 'LINK_INVALID', 'This sign-in link is not valid or was already used.');

export const emailLinkProvider: EmailLinkProvider = {
  id: 'email',
  kind: 'email-link',
  label: 'Email link',

  // Mails a link to a known, enabled teacher; does nothing for anyone else. The caller answers 202
  // in both cases and mail goes out in the background, so timing does not reveal the address.
  async request(db, email, ctx) {
    // Limits apply whether or not the address exists, so they reveal nothing.
    if (!hit(`link-ip:${ctx.ip}`, 20, LINK_WINDOW_MS) || !hit(`link-email:${email}`, 5, LINK_WINDOW_MS)) {
      throw new AppError(429, 'RATE_LIMITED', 'Too many sign-in requests. Please try again in a few minutes.');
    }
    const rows = await db<Teacher[]>`
      SELECT id, email, display_name AS displayName FROM teachers WHERE email = ${email} AND disabled_at IS NULL
    `;
    const teacher = rows[0];
    if (!teacher) return;

    const token = generateToken();
    const now = new Date();
    await db`
      INSERT INTO login_tokens (teacher_id, token_hash, expires_at, created_at)
      VALUES (${teacher.id}, ${hashToken(token)}, ${new Date(now.getTime() + LOGIN_LINK_MS)}, ${now})
    `;
    await recordAuthEvent(db, 'link_requested', teacher.id, ctx.ip);

    // In the fragment, so the token never reaches server logs or Referer headers.
    const link = `${config().publicTeacherUrl}/auth/verify#token=${token}`;
    // The language only picks the wording; it plays no part in who gets a link or what it grants.
    void sendMail({
      to: teacher.email,
      ...signInMail(ctx.locale ?? config().defaultLocale, teacher.displayName, link),
    }).catch((err) => console.error('sign-in mail failed', err));
  },

  async verify(db, token, ctx) {
    const hash = hashToken(token);
    const now = new Date();

    // Claim the link atomically so two concurrent requests cannot both succeed.
    const claim = await db`
      UPDATE login_tokens SET used_at = ${now}
      WHERE token_hash = ${hash} AND used_at IS NULL AND expires_at > ${now}
    `;
    if (claim.affectedRows !== 1) {
      const rows = await db<{ expiresAt: Date; usedAt: Date | null; teacherId: number }[]>`
        SELECT expires_at AS expiresAt, used_at AS usedAt, teacher_id AS teacherId
        FROM login_tokens WHERE token_hash = ${hash}
      `;
      const row = rows[0];
      await recordAuthEvent(db, 'login_failed', row?.teacherId ?? null, ctx.ip);
      if (row && !row.usedAt && row.expiresAt <= now) {
        throw new AppError(410, 'LINK_EXPIRED', 'This sign-in link has expired.');
      }
      throw invalid();
    }

    const rows = await db<(Teacher & { disabledAt: Date | null })[]>`
      SELECT t.id, t.email, t.display_name AS displayName, t.disabled_at AS disabledAt
      FROM login_tokens l JOIN teachers t ON t.id = l.teacher_id
      WHERE l.token_hash = ${hash}
    `;
    const teacher = rows[0]!;
    if (teacher.disabledAt) {
      await recordAuthEvent(db, 'login_failed', teacher.id, ctx.ip);
      throw invalid(); // same answer as for a used link
    }
    // The mailbox was proven by receiving the link, so the address counts as verified.
    return {
      provider: 'email',
      subject: teacher.email,
      email: teacher.email,
      emailVerified: true,
      displayName: teacher.displayName,
    };
  },
};
