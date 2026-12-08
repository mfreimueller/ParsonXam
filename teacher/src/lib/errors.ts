import { t, type MessageKey } from './i18n.svelte.js';

// Every code the teacher routes can return (backend: grep AppError( in src/: middleware/teacher_auth.ts,
// auth/identity.ts, auth/providers/email_link.ts, lib/membership.ts, lib/http.ts, lib/rate_limit.ts,
// lib/attempts.ts, routes/classes.ts, routes/exams.ts, routes/puzzles.ts, app.ts), plus the client's own.
const MESSAGES: Record<string, MessageKey> = {
	CROSS_SITE_REQUEST: 'error.CROSS_SITE_REQUEST',
	UNAUTHORIZED: 'error.UNAUTHORIZED',
	NOT_REGISTERED: 'error.NOT_REGISTERED',
	ACCOUNT_DISABLED: 'error.ACCOUNT_DISABLED',
	LINK_EXPIRED: 'error.LINK_EXPIRED',
	LINK_INVALID: 'error.LINK_INVALID',
	RATE_LIMITED: 'error.RATE_LIMITED',
	PAYLOAD_TOO_LARGE: 'error.PAYLOAD_TOO_LARGE',
	VALIDATION: 'error.VALIDATION',
	NOT_FOUND: 'error.NOT_FOUND',
	INTERNAL: 'error.INTERNAL',
	EXAM_LOCKED: 'error.EXAM_LOCKED',
	EXAM_NOT_READY: 'error.EXAM_NOT_READY',
	OWNER_ONLY: 'error.OWNER_ONLY',
	OWNER_CANNOT_LEAVE: 'error.OWNER_CANNOT_LEAVE',
	CLASS_NOT_EMPTY: 'error.CLASS_NOT_EMPTY',
	TEACHER_NOT_FOUND: 'error.TEACHER_NOT_FOUND',
	ALREADY_MEMBER: 'error.ALREADY_MEMBER',
	NETWORK: 'error.network',
	ERROR: 'error.generic'
};

/**
 * The text to show for a failed request, in the current language: a known `code` maps to a
 * localised message, an unknown code keeps the server's own (English) message, and anything that
 * is not an API error at all gets the generic message.
 */
export function errorMessage(err: unknown): string {
	const e = err as { code?: unknown; status?: unknown; message?: unknown } | null;
	const code = typeof e?.code === 'string' ? e.code : undefined;
	if (code && Object.hasOwn(MESSAGES, code)) return t(MESSAGES[code]!);
	if (code && typeof e?.status === 'number' && typeof e.message === 'string' && e.message) return e.message;
	return t('error.generic');
}

/** The server's own detail for a VALIDATION error ("title: Required" -> "Required"), or null for any other error. */
export function validationDetail(err: unknown): string | null {
	const e = err as { code?: unknown; message?: unknown } | null;
	if (e?.code !== 'VALIDATION' || typeof e.message !== 'string') return null;
	return e.message.replace(/^[a-zA-Z.[\]0-9]+: /, '');
}
