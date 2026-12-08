// Takes the screenshots of the manual against a LOCAL stack with invented sample data.
//
// Setup (use an empty database, the script creates classes and exams):
//   docker compose up -d
//   cd backend && export DATABASE_URL=mysql://parsonxam:parsonxam@localhost:3306/parsonxam_manual
//     (create that database first, see manual/selbst-hosten.md "Screenshots neu aufnehmen")
//   npm run teacher:add -- lehrkraft@schule.example "Maria Beispiel"
//   npm run teacher:add -- kollege@schule.example "Jonas Kollege"
//   npm run dev > /tmp/px-backend.log 2>&1        (SMTP_HOST empty: sign-in mails go to this log)
//   cd teacher && npm run dev; cd student && npm run dev
// Usage: cd manual && node scripts/screenshots.mjs /tmp/px-backend.log
import { chromium } from 'playwright';
import { readFileSync, mkdirSync, writeFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const [logFile] = process.argv.slice(2);
if (!logFile) throw new Error('Usage: node scripts/screenshots.mjs <backend.log>');
const TEACHER = 'http://localhost:5174';
const STUDENT = 'http://localhost:5173';
const API = 'http://localhost:3000/api';
const out = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'public', 'images');
mkdirSync(out, { recursive: true });

// ---------- helpers ----------
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function api(p, { method = 'GET', body, token } = {}) {
  const r = await fetch(`${API}${p}`, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: body === undefined ? undefined : JSON.stringify(body)
  });
  const data = r.status === 204 ? {} : await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`${method} ${p} -> ${r.status} ${JSON.stringify(data)}`);
  return data;
}
async function latestLink(email) {
  for (let i = 0; i < 20; i++) {
    const log = readFileSync(logFile, 'utf8');
    const at = log.lastIndexOf(email);
    const m = at >= 0 && log.slice(at).match(/\/auth\/verify\?token=([A-Za-z0-9_-]+)/);
    if (m) return m[1];
    await sleep(250);
  }
  throw new Error(`no sign-in link for ${email} in ${logFile}`);
}
async function teacherToken(email) {
  await api('/teacher/auth/request-link', { method: 'POST', body: { email } });
  const { token } = await api('/teacher/auth/verify', { method: 'POST', body: { token: await latestLink(email) } });
  return token;
}
const local = (d) => {
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
};
const iso = (d) => d.toISOString();
const now = new Date();
const opens = new Date(now.getTime() - 60 * 60 * 1000);
opens.setMinutes(0, 0, 0);
const closes = new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000);
closes.setHours(12, 0, 0, 0);

// ---------- sample content ----------
const sumProgram = 'n = int(input())\ntotal = 0\nfor i in range(1, n + 1):\n    total += i\nprint(total)';
const maxPuzzle = {
  kind: 'lines',
  title: 'Größte Zahl einer Liste',
  description: 'Gib die größte Zahl der Liste aus, ohne max() zu verwenden.',
  solution: [
    { code: 'numbers = [3, 8, 1, 9, 4]', indent: 0 },
    { code: 'largest = numbers[0]', indent: 0 },
    { code: 'for n in numbers:', indent: 0 },
    { code: 'if n > largest:', indent: 1 },
    { code: 'largest = n', indent: 2 },
    { code: 'print(largest)', indent: 0 }
  ],
  redHerrings: [{ code: 'if n < largest:', indent: 1 }]
};
const jpaTemplate =
  '{{~@Entity}} {{@Table(name = "orders")}}\npublic class Order {\n    {{~@Id}} {{@GeneratedValue(strategy = GenerationType.IDENTITY)}}\n    private Long id;\n\n    {{@Column(nullable = false)}}\n    private String customer;\n\n    {{}}\n    private String note;\n\n    {{@OneToMany(mappedBy = "order")}}\n    private List<Item> items;\n}';
const jpaGaps = [['@Entity', '@Table(name = "orders")'], ['@Id', '@GeneratedValue(strategy = GenerationType.IDENTITY)'], ['@Column(nullable = false)'], [], ['@OneToMany(mappedBy = "order")']];
const sqlPuzzle = {
  kind: 'template',
  title: 'Mitarbeiter:innen über dem Abteilungsschnitt',
  description: 'Ergänze die Abfrage: Name und Gehalt aller Mitarbeiter:innen, die mehr verdienen als der Durchschnitt ihrer Abteilung.',
  template:
    '{{SELECT}} {{e.name}}, {{e.salary}}\n{{FROM}} {{employees e}}\n{{WHERE}} {{e.salary > (}}\n    {{SELECT}} {{AVG(x.salary)}}\n    {{FROM}} {{employees x}}\n    {{WHERE}} {{x.dept_id = e.dept_id}}\n{{)}}',
  redHerrings: ['GROUP BY', 'HAVING'],
  reusable: ['SELECT', 'FROM', 'WHERE']
};
const loopPuzzle = {
  kind: 'lines',
  title: 'Countdown',
  description: 'Zähle von 10 bis 1 herunter und gib danach „Start!“ aus.',
  solution: [
    { code: 'i = 10', indent: 0 },
    { code: 'while i > 0:', indent: 0 },
    { code: 'print(i)', indent: 1 },
    { code: 'i -= 1', indent: 1 },
    { code: 'print("Start!")', indent: 0 }
  ],
  redHerrings: [{ code: 'while i >= 0:', indent: 0 }]
};

// ---------- browser ----------
const browser = await chromium.launch({ args: ['--lang=de-AT'] });
const newPage = async () => {
  const ctx = await browser.newContext({
    viewport: { width: 1280, height: 800 },
    deviceScaleFactor: 1,
    locale: 'de-AT',
    timezoneId: 'Europe/Vienna',
    colorScheme: 'light',
    permissions: ['clipboard-read', 'clipboard-write']
  });
  return ctx.newPage();
};
const shot = (page, name, opts = {}) => page.screenshot({ path: path.join(out, `${name}.png`), ...opts });
const settle = (page, ms = 400) => page.waitForTimeout(ms);
async function paste(page, locator, text) {
  await locator.focus();
  await locator.evaluate((el, t) => {
    const dt = new DataTransfer();
    dt.setData('text/plain', t);
    el.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true }));
  }, text);
}

// A colleague's class that is shared with Maria (shows the "Shared" badge).
const jonas = await teacherToken('kollege@schule.example');
const shared = await api('/teacher/classes', { method: 'POST', token: jonas, body: { name: '2BHIF · Programmieren', term: 'Wintersemester 2026/27' } });
await api(`/teacher/classes/${shared.class.id}/members`, { method: 'POST', token: jonas, body: { email: 'lehrkraft@schule.example' } });

// ---------- teacher: sign in ----------
const t = await newPage();
await t.goto(`${TEACHER}/login`);
await t.getByLabel('Email address').fill('lehrkraft@schule.example');
await shot(t, 'anmelden');
await t.getByRole('button', { name: 'Send sign-in link' }).click();
await t.waitForURL(/login\/sent/);
await settle(t, 600);
await shot(t, 'link-gesendet');
await t.goto(`${TEACHER}/auth/verify?token=${await latestLink('lehrkraft@schule.example')}`);
await t.waitForURL(`${TEACHER}/classes`);
const maria = await t.evaluate(() => JSON.parse(localStorage.getItem('parsonxam.teacher.session')).token);

// ---------- classes ----------
await t.getByRole('button', { name: '+ New class' }).click();
await t.getByLabel('Class name').fill('3AHIF · Programmieren');
await t.getByLabel('Term (optional)').fill('Wintersemester 2026/27');
await settle(t);
await shot(t, 'klasse-anlegen');
await t.getByRole('button', { name: 'Create class' }).click();
await t.waitForURL(/classes\/\d+/);
const classId = Number(t.url().match(/classes\/(\d+)/)[1]);

await t.getByRole('button', { name: /Teachers/ }).click();
await t.getByLabel('Add a teacher by email').fill('kollege@schule.example');
await t.getByRole('button', { name: 'Add teacher' }).click();
await t.getByText('kollege@schule.example').waitFor();
await settle(t);
await shot(t, 'lehrkraefte');
await t.getByRole('button', { name: 'Done' }).click();

// ---------- exam ----------
await t.getByRole('button', { name: '+ New exam' }).click();
await t.getByLabel('Title').fill('Wiederholung: Schleifen');
await settle(t);
await shot(t, 'pruefung-anlegen');
await t.getByRole('button', { name: 'Create exam' }).click();
await t.waitForURL(/exams\/\d+$/);
const examId = Number(t.url().match(/exams\/(\d+)/)[1]);

await t.getByLabel('Instructions for students').fill('Ordne die Codezeilen in die richtige Reihenfolge. Nicht jede Zeile gehört dazu.');
await t.getByLabel('Time limit (minutes)').fill('15');
await t.getByLabel('Exam opens').fill(local(opens));
await t.getByLabel('Exam over (results visible)').fill(local(closes));
await t.getByRole('button', { name: 'Save', exact: true }).click();
await settle(t, 800);
await t.getByRole('button', { name: 'Publish exam' }).click();
await t.getByText('can’t be published yet').waitFor();
await settle(t);
await shot(t, 'nicht-bereit');

// line puzzle, typed in by pasting a whole program
await t.getByRole('link', { name: '+ Add puzzle' }).click();
await t.waitForURL(/puzzles\/new/);
await t.getByLabel('Puzzle title').fill('Summe von 1 bis n');
await t.getByLabel('Task description').fill('Lies n ein und gib die Summe 1 + 2 + … + n aus.');
await paste(t, t.getByLabel('Line 1', { exact: true }), sumProgram);
await settle(t);
await t.getByRole('button', { name: '+ Add red herring' }).click();
await t.getByLabel('Red herring 1', { exact: true }).fill('for i in range(n):');
await settle(t);
await shot(t, 'puzzle-zeilen', { fullPage: true });
await t.getByRole('button', { name: 'Save puzzle' }).click();
await t.waitForURL(/exams\/\d+$/);

// second line puzzle through the API (same as typing it)
await api(`/teacher/exams/${examId}/puzzles`, { method: 'POST', token: maria, body: maxPuzzle });

// template puzzle
await t.reload();
await t.getByRole('link', { name: '+ Add puzzle' }).click();
await t.waitForURL(/puzzles\/new/);
await t.getByRole('radio', { name: 'Code template' }).click();
await t.getByLabel('Puzzle title').fill('JPA-Entity Order');
await t.getByLabel('Task description').fill('Ergänze das Mapping: Order ist eine Entity in der Tabelle orders, mit generierter id, Pflichtfeld customer und einer Liste von Items. note ist ein normales Feld.');
await t.getByLabel('Code template').fill(jpaTemplate);
await t.getByLabel('Red herrings').fill('@Embedded\n@ManyToOne\n@Transient');
await settle(t, 600);
await shot(t, 'puzzle-vorlage', { fullPage: true });
// the "Mark as piece" button: select a word in a fresh line and mark it
await t.getByLabel('Code template').evaluate((el) => {
  el.focus();
  const at = el.value.indexOf('private String note;');
  el.setSelectionRange(at, at + 'private'.length);
  el.dispatchEvent(new KeyboardEvent('keyup', { bubbles: true }));
});
await settle(t);
await t.getByRole('button', { name: 'Mark as piece' }).scrollIntoViewIfNeeded();
await t.locator('section', { has: t.getByRole('button', { name: 'Mark as piece' }) }).first().screenshot({ path: path.join(out, 'puzzle-vorlage-markieren.png') });
await t.getByLabel('Code template').fill(jpaTemplate);
await t.getByRole('button', { name: 'Save puzzle' }).click();
await t.waitForURL(/exams\/\d+$/);

// import from JSON
const tmp = mkdtempSync(path.join(tmpdir(), 'px-manual-'));
const importFile = path.join(tmp, 'sql-uebung.json');
writeFileSync(importFile, JSON.stringify({ puzzles: [sqlPuzzle] }, null, 2));
await t.locator('input[type=file]').setInputFiles(importFile);
await t.getByText(/Imported 1 puzzle/).waitFor();
await settle(t);
await shot(t, 'import', { fullPage: true });

await t.getByRole('button', { name: 'Publish exam' }).click();
await t.getByRole('button', { name: 'Unpublish' }).waitFor();
await settle(t);
await shot(t, 'pruefung', { fullPage: true });
const exam = (await api(`/teacher/exams/${examId}`, { token: maria })).exam;
const code = exam.accessCode;

// ---------- student in the browser ----------
const s = await newPage();
await s.goto(`${STUDENT}/`);
await s.getByLabel('Exam code').fill(code);
await settle(s);
await shot(s, 'schueler-code');
await s.getByRole('button', { name: 'Continue' }).click();
await s.waitForURL(/name/);
await s.getByLabel('Your full name').fill('Anna Huber');
await shot(s, 'schueler-name');
await s.getByRole('button', { name: 'Continue' }).click();
await s.waitForURL(/ready/);
await s.getByRole('button', { name: 'Take exam' }).waitFor();
await settle(s);
await shot(s, 'schueler-start');
await s.getByRole('button', { name: 'Take exam' }).click();
await s.waitForURL(/exam/);
await s.getByTestId('pool').waitFor();
// place the first three lines of the sum puzzle by tapping them
for (const line of ['n = int(input())', 'total = 0', 'for i in range(1, n + 1):']) {
  await s.getByTestId('pool').locator('.piece', { hasText: line }).first().click();
  await settle(s, 350);
}
await settle(s, 800);
await shot(s, 'schueler-zeilen');
for (const line of ['total += i', 'print(total)']) {
  await s.getByTestId('pool').locator('.piece', { hasText: line }).first().click();
  await settle(s, 350);
}
// puzzle 2 stays partly done, puzzle 3 is the template
await s.getByRole('button', { name: 'Puzzle 2 →' }).click();
for (const line of ['numbers = [3, 8, 1, 9, 4]', 'largest = numbers[0]', 'for n in numbers:', 'if n < largest:']) {
  await s.getByTestId('pool').locator('.piece', { hasText: line }).first().click();
  await settle(s, 300);
}
await s.getByRole('button', { name: 'Puzzle 3 →' }).click();
await s.getByTestId('gap-0').waitFor();
const placeChip = async (gap, text) => {
  await s.getByTestId(`gap-${gap}`).click({ position: { x: 3, y: 3 } });
  await s.locator('.pool-box').getByText(text, { exact: true }).first().click();
  await settle(s, 300);
};
await placeChip(0, '@Entity');
await placeChip(0, '@Table(name = "orders")');
await placeChip(1, '@Id');
await placeChip(2, '@Column(nullable = false)');
await s.getByTestId('gap-4').click({ position: { x: 3, y: 3 } });
await settle(s, 800);
await shot(s, 'schueler-vorlage', { fullPage: true });
await s.getByRole('button', { name: 'Submit exam' }).click();
await s.getByRole('dialog').waitFor();
await settle(s);
await shot(s, 'schueler-abgeben');
await s.getByRole('button', { name: 'Yes, submit' }).click();
await s.waitForURL(/done/);
await s.getByText(/You got/).waitFor();
await settle(s, 800);
await shot(s, 'schueler-abgegeben');

// ---------- simulated students via the API ----------
function arrange(puzzle, plan) {
  if (puzzle.kind === 'template') {
    const used = new Set();
    const gaps = {};
    plan.forEach((texts, g) => {
      gaps[g] = texts.map((txt) => {
        const piece = puzzle.pieces.find((p) => p.text === txt && (p.reusable || !used.has(p.pieceId)));
        used.add(piece.pieceId);
        return piece.pieceId;
      });
    });
    return { gaps };
  }
  const used = new Set();
  return {
    placed: plan.map((txt) => {
      const piece = puzzle.pieces.find((p) => p.code === txt && !used.has(p.pieceId));
      used.add(piece.pieceId);
      return { pieceId: piece.pieceId, indent: piece.indent ?? 0 };
    })
  };
}
const sqlGaps = [['SELECT', 'e.name'], ['e.salary'], ['FROM', 'employees e'], ['WHERE', 'e.salary > ('], ['SELECT', 'AVG(x.salary)'], ['FROM', 'employees x'], ['WHERE', 'x.dept_id = e.dept_id'], [')']];
const sumLines = sumProgram.split('\n').map((l) => l.trim());
const maxLines = maxPuzzle.solution.map((l) => l.code);
const classmates = [
  { name: 'Ben Bauer', plans: [sumLines, maxLines, jpaGaps, sqlGaps] },
  { name: 'Clara Novak', plans: [sumLines, [...maxLines.slice(0, 3), 'if n < largest:', 'largest = n', 'print(largest)'], [jpaGaps[0], jpaGaps[1], [], [], jpaGaps[4]], sqlGaps.map((g, i) => (i === 6 ? ['HAVING', g[1]] : g))] },
  { name: 'David Gruber', plans: [[sumLines[1], sumLines[0], ...sumLines.slice(2)], maxLines.slice(0, 4), [jpaGaps[0], ['@GeneratedValue(strategy = GenerationType.IDENTITY)', '@Id'], ['@Transient'], [], ['@ManyToOne']], sqlGaps.slice(0, 4)] },
  { name: 'Emma Steiner', plans: [sumLines, maxLines, jpaGaps, sqlGaps] },
  { name: 'Felix Wagner', plans: [sumLines.slice(0, 3)], keepWorking: true }
];
for (const c of classmates) {
  const { token } = await api('/student/join', { method: 'POST', body: { code, name: c.name } });
  const view = await api('/student/start', { method: 'POST', token, body: {} });
  for (const [i, plan] of c.plans.entries()) {
    const puzzle = view.puzzles[i];
    await api(`/student/puzzles/${puzzle.id}/state`, { method: 'PUT', token, body: arrange(puzzle, plan) });
  }
  if (!c.keepWorking) await api('/student/submit', { method: 'POST', token, body: {} });
}

// ---------- teacher: results ----------
await t.goto(`${TEACHER}/exams/${examId}/results`);
await t.getByText('Anna Huber').waitFor();
await settle(t);
await shot(t, 'ergebnisse');
await t.getByRole('row', { name: /David Gruber/ }).getByRole('link', { name: 'View' }).click();
await t.waitForURL(/attempts\/\d+/);
await t.getByRole('tab').first().waitFor();
await settle(t);
await shot(t, 'abgabe', { fullPage: true });
await t.getByRole('tab').nth(2).click();
await settle(t);
await shot(t, 'abgabe-vorlage', { fullPage: true });

await t.goto(`${TEACHER}/classes/${classId}`);
await t.getByText('Wiederholung: Schleifen').waitFor();

// a second, ungraded practice check with "show solutions right after submitting"
const quiz = await api(`/teacher/classes/${classId}/exams`, { method: 'POST', token: maria, body: { title: 'Wissenscheck: SQL' } });
await api(`/teacher/exams/${quiz.exam.id}`, {
  method: 'PATCH',
  token: maria,
  body: { title: 'Wissenscheck: SQL', instructions: '', timeLimitSeconds: 600, opensAt: iso(opens), closesAt: iso(closes), puzzlesPerStudent: null, reviewAfterSubmit: true }
});
await api(`/teacher/exams/${quiz.exam.id}/puzzles`, { method: 'POST', token: maria, body: sqlPuzzle });
await api(`/teacher/exams/${quiz.exam.id}/puzzles`, { method: 'POST', token: maria, body: loopPuzzle });
await api(`/teacher/exams/${quiz.exam.id}/publish`, { method: 'POST', token: maria, body: {} });
const draft = await api(`/teacher/classes/${classId}/exams`, { method: 'POST', token: maria, body: { title: 'Schularbeit-Vorbereitung: Funktionen' } });
void draft;

await t.reload();
await t.getByText('Wissenscheck: SQL').waitFor();
await settle(t);
await shot(t, 'klasse');
await t.goto(`${TEACHER}/classes`);
await t.getByText('2BHIF · Programmieren').waitFor();
await settle(t);
await shot(t, 'klassen');

// exam settings with the review-after-submit option
await t.goto(`${TEACHER}/exams/${quiz.exam.id}`);
await t.getByText('Show solutions right after submitting').waitFor();
await t.getByText('Timing').scrollIntoViewIfNeeded();
await settle(t);
await shot(t, 'pruefung-zeit');

// student review right after submitting
const r = await newPage();
const quizCode = (await api(`/teacher/exams/${quiz.exam.id}`, { token: maria })).exam.accessCode;
const { token: rt } = await api('/student/join', { method: 'POST', body: { code: quizCode, name: 'Anna Huber' } });
const rv = await api('/student/start', { method: 'POST', token: rt, body: {} });
const plans = { template: [['SELECT', 'e.name'], ['e.salary'], ['FROM', 'employees e'], ['WHERE', 'e.salary > ('], ['SELECT', 'AVG(x.salary)'], ['FROM', 'employees x'], ['HAVING', 'x.dept_id = e.dept_id'], [')']], lines: ['i = 10', 'while i >= 0:', 'print(i)', 'i -= 1', 'print("Start!")'] };
for (const p of rv.puzzles) await api(`/student/puzzles/${p.id}/state`, { method: 'PUT', token: rt, body: arrange(p, plans[p.kind]) });
await api('/student/submit', { method: 'POST', token: rt, body: {} });
await r.goto(`${STUDENT}/`);
await r.evaluate(([k, v]) => localStorage.setItem(k, JSON.stringify(v)), ['parsonxam.student.token', rt]);
await r.goto(`${STUDENT}/done`);
await r.getByRole('tab').first().waitFor();
const linesTab = r.getByRole('tab', { name: /Puzzle 2/ });
await linesTab.click();
await settle(r, 600);
await shot(r, 'schueler-auswertung', { fullPage: true });
await r.getByRole('tab', { name: /Puzzle 1/ }).click();
await settle(r, 600);
await shot(r, 'schueler-auswertung-vorlage', { fullPage: true });

await browser.close();
console.log(`done: exam code ${code}, screenshots in ${out}`);
