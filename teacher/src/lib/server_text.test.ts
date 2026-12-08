import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { setLocale } from './i18n.svelte.js';
import { examProblem, templateProblem } from './server_text.js';
import { buildPool, parseTemplate } from './template.js';

beforeEach(() => setLocale('de'));
afterEach(() => setLocale('en'));

describe('examProblem', () => {
	it('translates the sentences the server sends', () => {
		expect(examProblem('Set a time limit.')).toBe('Legen Sie ein Zeitlimit fest.');
		expect(examProblem('Each student should get 3 puzzles, but the exam has only 2.')).toBe(
			'Jede Person soll 3 Puzzles bekommen, aber die Prüfung hat nur 2.'
		);
		expect(examProblem('Puzzle “Loops: “for”” needs at least two solution lines.')).toBe(
			'Das Puzzle „Loops: “for”“ braucht mindestens zwei Lösungszeilen.'
		);
	});

	it('leaves unknown text alone', () => {
		expect(examProblem('Something new.')).toBe('Something new.');
	});
});

describe('templateProblem', () => {
	const messages = (source: string, herrings: string[] = [], reusable: string[] = []) => {
		const parsed = parseTemplate(source);
		return [...parsed.errors.map((e) => e.message), ...buildPool(parsed, herrings, reusable).errors];
	};

	it('translates every message the parser and pool builder produce', () => {
		const cases = [
			messages('{{open'),
			messages('{{}} {{a}}'),
			messages('{{a}} {{~b}}'),
			messages('{{~}}'),
			messages('{{ }}'),
			messages('{{' + 'x'.repeat(200) + '}}'),
			messages('{{a}}', ['', 'x'.repeat(200)], ['nowhere']),
			messages('{{a}}\n'.repeat(81)),
			messages('{{a}} '.repeat(10).split(' ').join(', ')),
			messages('{{a}}', Array.from({ length: 30 }, (_, i) => `h${i}`))
		].flat();
		expect(cases.length).toBeGreaterThan(8);
		for (const text of cases) {
			const out = templateProblem(text);
			expect(out, text).not.toBe(text);
			expect(out, text).not.toMatch(/\{\w+\}/);
		}
	});

	it('switches language', () => {
		const [msg] = messages('{{open');
		expect(templateProblem(msg!)).toBe('Die Markierung „{{“ wird nie mit „}}“ geschlossen.');
		setLocale('en');
		expect(templateProblem(msg!)).toBe(msg);
	});
});
