import { getLocale, t, type Locale } from './i18n.svelte.js';

export type Tone = 'good' | 'ok' | 'bad';

/** Colour band for a percentage: green from 70, amber from 50, red below. */
export function scoreTone(percent: number): Tone {
	return percent >= 70 ? 'good' : percent >= 50 ? 'ok' : 'bad';
}

const INTL_LOCALE: Record<Locale, string> = { en: 'en-GB', de: 'de-AT' };

/** 92 -> "92%" / "92 %", 66.67 -> "66.7%" / "66,7 %", null -> "–" */
export function formatPercent(percent: number | null): string {
	if (percent === null) return t('time.dash');
	const rounded = Math.round(percent * 10) / 10;
	const percentText = new Intl.NumberFormat(INTL_LOCALE[getLocale()], { maximumFractionDigits: 1 }).format(rounded);
	return t('score.percent', { percent: percentText });
}
