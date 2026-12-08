import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { de } from './i18n/de.js';
import { en } from './i18n/en.js';

// The locale is read once when the module loads, so each test loads a fresh copy.
async function load(opts: { saved?: string | null; language?: string; storageThrows?: boolean } = {}) {
	vi.resetModules();
	const store = new Map<string, string>();
	if (opts.saved) store.set('parsonxam.teacher.locale', opts.saved);
	vi.stubGlobal('localStorage', {
		getItem: (k: string) => {
			if (opts.storageThrows) throw new Error('blocked');
			return store.get(k) ?? null;
		},
		setItem: (k: string, v: string) => {
			if (opts.storageThrows) throw new Error('blocked');
			store.set(k, v);
		}
	});
	vi.stubGlobal('navigator', { language: opts.language ?? 'en-US' });
	vi.stubGlobal('document', { documentElement: { lang: '' } });
	return { mod: await import('./i18n.svelte.js'), store };
}

beforeEach(() => vi.unstubAllGlobals());
afterEach(() => vi.unstubAllGlobals());

describe('locale detection', () => {
	it('uses German for German browsers (de, de-AT, de-DE)', async () => {
		for (const language of ['de', 'de-AT', 'de-DE', 'DE-at']) {
			expect((await load({ language })).mod.detectLocale()).toBe('de');
		}
	});

	it('uses English for everything else', async () => {
		for (const language of ['en-GB', 'fr-FR', 'sl', '']) {
			expect((await load({ language })).mod.detectLocale()).toBe('en');
		}
	});

	it('prefers the saved choice over the browser language', async () => {
		expect((await load({ saved: 'en', language: 'de-AT' })).mod.i18n.locale).toBe('en');
		expect((await load({ saved: 'de', language: 'en-US' })).mod.i18n.locale).toBe('de');
	});

	it('ignores a garbage saved value', async () => {
		expect((await load({ saved: 'klingon', language: 'de-AT' })).mod.i18n.locale).toBe('de');
	});

	it('survives blocked storage', async () => {
		const { mod } = await load({ storageThrows: true, language: 'de-AT' });
		expect(mod.i18n.locale).toBe('de');
		expect(() => mod.setLocale('en')).not.toThrow();
		expect(mod.i18n.locale).toBe('en');
	});

	it('saves the choice and keeps <html lang> in sync', async () => {
		const { mod, store } = await load({ language: 'de-AT' });
		expect(document.documentElement.lang).toBe('de');
		mod.setLocale('en');
		expect(store.get('parsonxam.teacher.locale')).toBe('en');
		expect(document.documentElement.lang).toBe('en');
	});
});

describe('t()', () => {
	it('translates into the current locale', async () => {
		const { mod } = await load({ language: 'en-GB' });
		expect(mod.t('common.done')).toBe(en['common.done']);
		mod.setLocale('de');
		expect(mod.t('common.done')).toBe(de['common.done']);
	});

	it('fills {name} placeholders, repeated ones too, and numbers', async () => {
		const { mod } = await load();
		expect(mod.t('time.minutesSeconds', { m: 8, s: 12 })).toBe('8 min 12 s');
		expect(mod.t('attempt.puzzleHeading', { n: 2, title: 'Loops' })).toBe('Puzzle 2: Loops');
		mod.setLocale('de');
		expect(mod.t('attempt.puzzleHeading', { n: 2, title: 'Loops' })).toBe('Puzzle 2: Loops');
	});

	it('leaves a placeholder alone when its param is missing', async () => {
		const { mod } = await load();
		expect(mod.t('time.minutesSeconds', { m: 2 })).toBe('2 min {s} s');
		expect(mod.t('time.minutesSeconds')).toBe('{m} min {s} s');
	});

	it('does not interpret $ patterns in params', async () => {
		const { mod } = await load();
		expect(mod.t('attempt.puzzleHeading', { n: 1, title: '$&' })).toBe('Puzzle 1: $&');
	});

	it('falls back to English for a key the German dictionary lacks, then to the key itself', async () => {
		const { mod } = await load({ saved: 'de' });
		const key = 'common.done';
		// The module under test has its own copy of the dictionary (resetModules), so edit that one.
		const live = (await import('./i18n/de.js')).de as Record<string, string>;
		const saved = live[key]!;
		delete live[key];
		try {
			expect(mod.t(key)).toBe(en[key]);
		} finally {
			live[key] = saved;
		}
		expect(mod.t('no.such.key' as never)).toBe('no.such.key');
	});
});

describe('dictionaries', () => {
	it('have identical key sets', () => {
		expect(Object.keys(de).sort()).toEqual(Object.keys(en).sort());
	});

	it('use the same placeholders in every language', () => {
		const names = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
		for (const key of Object.keys(en) as (keyof typeof en)[]) {
			expect(names(de[key]), key).toEqual(names(en[key]));
		}
	});

	it('use the formal Sie, never the informal du, in German', () => {
		for (const [k, v] of Object.entries(de)) expect(v, k).not.toMatch(/\b(du|dein|deine|deinen|dir|dich)\b/i);
	});

	it('have no empty entries', () => {
		for (const dict of [de, en]) for (const [k, v] of Object.entries(dict)) expect(v.trim(), k).not.toBe('');
	});
});
