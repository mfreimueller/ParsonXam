import { t, type MessageKey } from './i18n.svelte.js';

// Every code the student routes can return (backend: routes/student.ts, middleware/student_auth.ts,
// lib/save_state.ts, lib/attempts.ts, lib/http.ts, lib/rate_limit.ts, app.ts), plus the client's own.
const MESSAGES: Record<string, MessageKey> = {
	RATE_LIMITED: 'error.RATE_LIMITED',
	PAYLOAD_TOO_LARGE: 'error.PAYLOAD_TOO_LARGE',
	VALIDATION: 'error.VALIDATION',
	NAME_TAKEN: 'error.NAME_TAKEN',
	UNAUTHORIZED: 'error.UNAUTHORIZED',
	INTERNAL: 'error.INTERNAL',
	CODE_NOT_FOUND: 'error.CODE_NOT_FOUND',
	EXAM_NOT_OPEN: 'error.EXAM_NOT_OPEN',
	EXAM_CLOSED: 'error.EXAM_CLOSED',
	NOT_STARTED: 'error.NOT_STARTED',
	ATTEMPT_SUBMITTED: 'error.ATTEMPT_SUBMITTED',
	NOT_FOUND: 'error.NOT_FOUND',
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
