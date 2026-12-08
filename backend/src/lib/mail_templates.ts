// The sign-in email, per language. Pure text; the provider supplies the link and the display name.

export type MailLocale = 'de' | 'en';
export const MAIL_LOCALES: readonly MailLocale[] = ['de', 'en'];

export function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (ch) => `&#${ch.charCodeAt(0)};`);
}

export interface SignInMail {
  subject: string;
  text: string;
  html: string;
}

interface Copy {
  subject: string;
  greeting: (name: string) => string;
  /** Text-mail line that introduces the link. */
  intro: string;
  /** Anchor text of the link in the HTML mail. */
  action: string;
  /** Says the link works once, expires in 15 minutes, and can be ignored. */
  notice: string;
}

// Keep "15 minutes" in step with LOGIN_LINK_MS in auth/providers/email_link.ts.
const COPY: Record<MailLocale, Copy> = {
  de: {
    subject: 'Ihr Anmeldelink für ParsonXam',
    greeting: (name) => `Guten Tag ${name},`,
    intro: 'mit diesem Link melden Sie sich bei ParsonXam an:',
    action: 'Bei ParsonXam anmelden',
    notice:
      'Der Link funktioniert nur einmal und läuft in 15 Minuten ab. Wenn Sie ihn nicht angefordert haben, können Sie diese E-Mail ignorieren.',
  },
  en: {
    subject: 'Your ParsonXam sign-in link',
    greeting: (name) => `Hi ${name},`,
    intro: 'use this link to sign in to ParsonXam:',
    action: 'Sign in to ParsonXam',
    notice:
      'The link works once and expires in 15 minutes. If you did not ask for it, you can ignore this email.',
  },
};

/** Subject, plain text and HTML of the sign-in email. The display name is escaped in the HTML only. */
export function signInMail(locale: MailLocale, displayName: string, link: string): SignInMail {
  const c = COPY[locale];
  return {
    subject: c.subject,
    text: `${c.greeting(displayName)}\n\n${c.intro}\n${link}\n\n${c.notice}`,
    html: `<p>${c.greeting(escapeHtml(displayName))}</p><p><a href="${link}">${c.action}</a></p><p>${c.notice}</p>`,
  };
}
