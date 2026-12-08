import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { setLocale } from './i18n.svelte.js';
import { formatClock, formatDateTime, formatDuration, fromLocalInput, toLocalInput } from './time.js';

// The tests assert the English wording; German has its own block below.
beforeEach(() => setLocale('en'));
afterEach(() => setLocale('en'));

describe('school time conversion', () => {
	it('reads Vienna summer time (UTC+2)', () => {
		expect(fromLocalInput('2026-10-17T12:00')).toBe('2026-10-17T10:00:00.000Z');
		expect(toLocalInput('2026-10-17T10:00:00.000Z')).toBe('2026-10-17T12:00');
	});

	it('reads Vienna winter time (UTC+1)', () => {
		expect(fromLocalInput('2026-12-01T09:30')).toBe('2026-12-01T08:30:00.000Z');
		expect(toLocalInput('2026-12-01T08:30:00.000Z')).toBe('2026-12-01T09:30');
	});

	it('round-trips on both sides of the daylight-saving switches', () => {
		for (const v of ['2026-03-29T01:59', '2026-03-29T03:00', '2026-10-25T01:59', '2026-10-25T03:00', '2026-12-31T23:59']) {
			expect(toLocalInput(fromLocalInput(v))).toBe(v);
		}
	});

	it('does not depend on the machine time zone', () => {
		// The expected values above are fixed instants; the test run itself may be in any zone.
		expect(fromLocalInput('2026-07-01T00:00')).toBe('2026-06-30T22:00:00.000Z');
	});

	it('handles empty and invalid input', () => {
		expect(fromLocalInput('')).toBeNull();
		expect(fromLocalInput('tomorrow')).toBeNull();
		expect(toLocalInput(null)).toBe('');
	});

	it('is not affected by the interface language', () => {
		setLocale('de');
		expect(fromLocalInput('2026-10-17T12:00')).toBe('2026-10-17T10:00:00.000Z');
		expect(toLocalInput('2026-10-17T10:00:00.000Z')).toBe('2026-10-17T12:00');
	});
});

describe('display formats (English)', () => {
	it('formats date and time', () => {
		expect(formatDateTime('2026-10-17T10:00:00.000Z')).toBe('Sat 17 Oct, 12:00');
		expect(formatDateTime(null)).toBe('Not set');
		expect(formatClock('2026-10-17T10:00:00.000Z')).toBe('12:00');
		expect(formatClock(null)).toBe('–');
	});

	it('formats durations', () => {
		expect(formatDuration('2026-10-17T09:38:00Z', '2026-10-17T09:46:12Z')).toBe('8 min 12 s');
		expect(formatDuration('2026-10-17T09:38:00Z', '2026-10-17T09:38:45Z')).toBe('45 s');
		expect(formatDuration(null, '2026-10-17T09:38:45Z')).toBe('–');
	});
});

describe('display formats (German)', () => {
	beforeEach(() => setLocale('de'));

	it('formats date and time with the de-AT locale', () => {
		expect(formatDateTime('2026-10-17T10:00:00.000Z')).toBe('Sa. 17. Okt., 12:00');
		expect(formatDateTime('2026-10-17T10:00:00.000Z', undefined, 'en')).toBe('Sat 17 Oct, 12:00');
		expect(formatDateTime(null)).toBe('Nicht festgelegt');
		expect(formatClock('2026-10-17T10:00:00.000Z')).toBe('12:00');
	});

	it('formats durations', () => {
		expect(formatDuration('2026-10-17T09:38:00Z', '2026-10-17T09:46:12Z')).toBe('8 min 12 s');
	});
});
