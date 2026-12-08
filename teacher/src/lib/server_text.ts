import { t, type MessageKey } from './i18n.svelte.js';

// The server and the shared template parser speak English. These map their known sentences onto
// dictionary keys so the UI can show them in the current language; anything unknown (for example a
// detail from a newer server) is shown as it came.

type Rule = [RegExp, MessageKey, (m: RegExpExecArray) => Record<string, string>];
const none = () => ({});

function translate(text: string, rules: Rule[]): string {
	for (const [re, key, params] of rules) {
		const m = re.exec(text);
		if (m) return t(key, params(m));
	}
	return text;
}

const EXAM_RULES: Rule[] = [
	[/^Set when the exam opens and when it is over\.$/, 'exam.problem.setTimes', none],
	[/^The exam must open before it is over\.$/, 'exam.problem.openBeforeOver', none],
	[/^A published exam needs an opening and a closing time\.$/, 'exam.problem.needTimes', none],
	[/^Set a time limit\.$/, 'exam.problem.setLimit', none],
	[/^Add at least one puzzle\.$/, 'exam.problem.addPuzzle', none],
	[/^Each student should get (\d+) puzzles, but the exam has only (\d+)\.$/, 'exam.problem.tooFew', (m) => ({ n: m[1]!, have: m[2]! })],
	[/^Puzzle “(.*)” needs at least two solution pieces\.$/s, 'exam.problem.twoPieces', (m) => ({ title: m[1]! })],
	[/^Puzzle “(.*)” needs at least two solution lines\.$/s, 'exam.problem.twoLines', (m) => ({ title: m[1]! })]
];

/** A publish problem or validation detail about an exam, in the current language. */
export function examProblem(text: string): string {
	return translate(text, EXAM_RULES);
}

const OPEN = '{{';
const CLOSE = '}}';
const n = (m: RegExpExecArray) => ({ n: m[1]! });

const TEMPLATE_RULES: Rule[] = [
	[/^Marker “\{\{” is never closed with “\}\}”\.$/, 'tpl.err.unclosed', () => ({ open: OPEN, close: CLOSE })],
	[/^The template is longer than (\d+) characters\.$/, 'tpl.err.tooLong', n],
	[/^The template has more than (\d+) lines\.$/, 'tpl.err.tooManyLines', n],
	[/^The template has more than (\d+) gaps\.$/, 'tpl.err.tooManyGaps', n],
	[/^The template has more than (\d+) pieces\.$/, 'tpl.err.tooManyPieces', n],
	[/^An empty gap “\{\{\}\}” must stand alone, not next to other markers\.$/, 'tpl.err.emptyAlone', () => ({ empty: OPEN + CLOSE })],
	[/^Only the first marker of a gap may start with “~”\.$/, 'tpl.err.tildeFirst', none],
	[/^“\{\{~\}\}” is not valid: a piece needs text\.$/, 'tpl.err.tildeText', () => ({ tilde: `${OPEN}~${CLOSE}` })],
	[/^A marker must contain text \(or be exactly “\{\{\}\}”\)\.$/, 'tpl.err.markerText', () => ({ empty: OPEN + CLOSE })],
	[/^A piece is longer than (\d+) characters\.$/, 'tpl.err.pieceLong', n],
	[/^At most (\d+) red herrings are allowed\.$/, 'tpl.err.herringsMax', n],
	[/^A red herring must not be empty\.$/, 'tpl.err.herringEmpty', none],
	[/^A red herring is longer than (\d+) characters\.$/, 'tpl.err.herringLong', n],
	[/^Reusable “(.*)” occurs neither in the solution nor in the red herrings\.$/s, 'tpl.err.reusableUnknown', (m) => ({ text: m[1]! })]
];

/** An error message from the template parser (lib/template.ts), in the current language. */
export function templateProblem(text: string): string {
	return translate(text, TEMPLATE_RULES);
}
