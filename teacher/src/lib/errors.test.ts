import { beforeEach, describe, expect, it, vi } from 'vitest';
import { de } from './i18n/de.js';
import { en } from './i18n/en.js';

// Same shape as ApiError in api.ts, without pulling in SvelteKit's navigation.
class FakeApiError extends Error {
	constructor(
		public status: number,
		public code: string,
		message: string
	) {
		super(message);
	}
}

async function load(language: string) {
	vi.resetModules();
	vi.stubGlobal('navigator', { language });
	vi.stubGlobal('localStorage', { getItem: () => null, setItem: () => {} });
	vi.stubGlobal('document', { documentElement: { lang: '' } });
	return import('./errors.js');
}

beforeEach(() => vi.unstubAllGlobals());

const CODES = [
	'CROSS_SITE_REQUEST',
	'UNAUTHORIZED',
	'NOT_REGISTERED',
	'ACCOUNT_DISABLED',
	'LINK_EXPIRED',
	'LINK_INVALID',
	'RATE_LIMITED',
	'PAYLOAD_TOO_LARGE',
	'VALIDATION',
	'NOT_FOUND',
	'INTERNAL',
	'EXAM_LOCKED',
	'EXAM_NOT_READY',
	'OWNER_ONLY',
	'OWNER_CANNOT_LEAVE',
	'CLASS_NOT_EMPTY',
	'TEACHER_NOT_FOUND',
	'ALREADY_MEMBER'
] as const;

describe('errorMessage', () => {
	it('maps every known code to the German text, ignoring the server message', async () => {
		const { errorMessage } = await load('de-AT');
		for (const code of CODES) {
			expect(errorMessage(new FakeApiError(400, code, 'English server text'))).toBe(de[`error.${code}`]);
		}
	});

	it('maps every known code to the English text in English', async () => {
		const { errorMessage } = await load('en-GB');
		for (const code of CODES) {
			expect(errorMessage(new FakeApiError(400, code, 'x'))).toBe(en[`error.${code}`]);
		}
	});

	it('follows a language switch', async () => {
		const { errorMessage } = await load('en-GB');
		const err = new FakeApiError(429, 'RATE_LIMITED', 'Too many requests.');
		expect(errorMessage(err)).toBe(en['error.RATE_LIMITED']);
		(await import('./i18n.svelte.js')).setLocale('de');
		expect(errorMessage(err)).toBe(de['error.RATE_LIMITED']);
	});

	it('falls back to the server message for an unknown code', async () => {
		const { errorMessage } = await load('de-AT');
		expect(errorMessage(new FakeApiError(418, 'TEAPOT', 'I am a teapot.'))).toBe('I am a teapot.');
	});

	it('uses a localised message for network failures and the default code', async () => {
		const { errorMessage } = await load('de-AT');
		expect(errorMessage(new FakeApiError(0, 'NETWORK', 'No connection.'))).toBe(de['error.network']);
		expect(errorMessage(new FakeApiError(500, 'ERROR', 'Something went wrong.'))).toBe(de['error.generic']);
	});

	it('uses the generic message for anything that is not an API error', async () => {
		const { errorMessage } = await load('de-AT');
		expect(errorMessage(new TypeError('x is undefined'))).toBe(de['error.generic']);
		expect(errorMessage('boom')).toBe(de['error.generic']);
		expect(errorMessage(null)).toBe(de['error.generic']);
		expect(errorMessage(undefined)).toBe(de['error.generic']);
	});

	it('does not treat inherited object keys as codes', async () => {
		const { errorMessage } = await load('en-GB');
		expect(errorMessage(new FakeApiError(400, 'constructor', 'odd'))).toBe('odd');
	});
});

describe('validationDetail', () => {
	it('strips the field path from a VALIDATION message and ignores other codes', async () => {
		const { validationDetail } = await load('en-GB');
		expect(validationDetail(new FakeApiError(400, 'VALIDATION', 'title: Required'))).toBe('Required');
		expect(validationDetail(new FakeApiError(400, 'VALIDATION', 'solution[0].code: Too long'))).toBe('Too long');
		expect(validationDetail(new FakeApiError(409, 'EXAM_LOCKED', 'x: y'))).toBeNull();
		expect(validationDetail(null)).toBeNull();
	});
});
