import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { setLocale } from './i18n.svelte.js';
import { formatPercent, scoreTone } from './score.js';

beforeEach(() => setLocale('en'));
afterEach(() => setLocale('en'));

describe('scores', () => {
	it('picks the colour band at its boundaries', () => {
		expect([100, 70, 69.99, 50, 49.99, 0].map(scoreTone)).toEqual(['good', 'good', 'ok', 'ok', 'bad', 'bad']);
	});

	it('formats percentages in English', () => {
		expect([92, 66.67, 83.33, 0, null].map(formatPercent)).toEqual(['92%', '66.7%', '83.3%', '0%', '–']);
	});

	it('formats percentages in German with a space and a decimal comma', () => {
		setLocale('de');
		expect([92, 66.67, 83.33, 0, 100, null].map(formatPercent)).toEqual(['92 %', '66,7 %', '83,3 %', '0 %', '100 %', '–']);
	});
});
