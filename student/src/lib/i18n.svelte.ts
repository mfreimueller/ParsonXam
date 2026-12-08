// A small hand-rolled i18n: one reactive locale, a t() that reads it, nothing else.
// Switching is purely client-side state, so it never touches the autosaver, the exam timer or the
// attempt: components just re-render their text.
import { de } from './i18n/de.js';
import { en, type MessageKey } from './i18n/en.js';

export type Locale = 'de' | 'en';
export type { MessageKey };

export const LOCALE_KEY = 'parsonxam.student.locale';
export const LOCALES: readonly Locale[] = ['de', 'en'];

const dictionaries: Record<Locale, Record<string, string>> = { de, en };

const isLocale = (v: unknown): v is Locale => v === 'de' || v === 'en';

/** The saved choice, else the browser language ('de…' -> German), else English. */
export function detectLocale(): Locale {
	try {
		const saved = localStorage.getItem(LOCALE_KEY);
		if (isLocale(saved)) return saved;
	} catch {
		// Storage blocked (private mode): fall through to the browser language.
	}
	const lang = typeof navigator === 'undefined' ? '' : (navigator.language ?? '');
	return lang.toLowerCase().startsWith('de') ? 'de' : 'en';
}

function applyToDocument(locale: Locale) {
	if (typeof document !== 'undefined') document.documentElement.lang = locale;
}

class I18n {
	locale = $state<Locale>(detectLocale());

	constructor() {
		applyToDocument(this.locale);
	}

	set(locale: Locale) {
		this.locale = locale;
		applyToDocument(locale);
		try {
			localStorage.setItem(LOCALE_KEY, locale);
		} catch {
			// Not remembered after a reload, but the switch itself still works.
		}
	}
}

export const i18n = new I18n();

export const getLocale = (): Locale => i18n.locale;
export const setLocale = (locale: Locale) => i18n.set(locale);

/** Translate a key; `{name}` placeholders are filled from params. Falls back to English, then to the key. */
export function t(key: MessageKey, params?: Record<string, string | number>): string {
	const text = dictionaries[i18n.locale][key] ?? dictionaries.en[key] ?? key;
	if (!params) return text;
	return text.replace(/\{(\w+)\}/g, (whole, name: string) => (name in params ? String(params[name]) : whole));
}
