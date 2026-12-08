import type { Messages } from './en.js';

// Typed off the English dictionary: a key missing here is a compile error.
// Informal "du", Austrian school vocabulary. Teacher content is never translated.
export const de: Messages = {
	'app.name': 'ParsonXam',

	// Language switch
	'lang.switch': 'Sprache',
	'lang.de': 'Deutsch',
	'lang.en': 'English',

	// Shared
	'common.back': 'Zurück',
	'common.loading': 'Lädt …',
	'common.puzzle': 'Puzzle {n}',

	// Errors from the server or the network
	'error.generic': 'Da ist etwas schiefgelaufen. Bitte versuch es noch einmal.',
	'error.network': 'Keine Verbindung. Prüf dein WLAN und versuch es noch einmal.',
	'error.RATE_LIMITED': 'Zu viele Versuche. Bitte warte einen Moment und versuch es dann noch einmal.',
	'error.PAYLOAD_TOO_LARGE': 'Das waren zu viele Daten auf einmal. Bitte versuch es noch einmal.',
	'error.VALIDATION': 'Deine Eingabe wurde nicht akzeptiert. Bitte prüf sie und versuch es noch einmal.',
	'error.NAME_TAKEN': 'Jemand mit diesem Namen ist schon beigetreten. Frag deine Lehrkraft, ob du das warst.',
	'error.UNAUTHORIZED': 'Bitte tritt der Prüfung noch einmal bei.',
	'error.INTERNAL': 'Bei uns ist etwas schiefgelaufen. Bitte versuch es gleich noch einmal.',
	'error.CODE_NOT_FOUND': 'Zu diesem Code haben wir keine Prüfung gefunden.',
	'error.EXAM_NOT_OPEN': 'Diese Prüfung hat noch nicht begonnen.',
	'error.EXAM_CLOSED': 'Diese Prüfung ist vorbei.',
	'error.NOT_STARTED': 'Starte zuerst die Prüfung.',
	'error.ATTEMPT_SUBMITTED': 'Deine Antworten wurden schon abgegeben.',
	'error.NOT_FOUND': 'Das haben wir nicht gefunden. Geh bitte zurück und versuch es noch einmal.',

	// Time and duration wording
	'time.notSet': 'Nicht festgelegt',
	'time.minutes': '{m} Min.',
	'time.hoursMinutes': '{h} Std. {m} Min.',
	'time.minutesSeconds': '{m} Min. {s} Sek.',
	'time.seconds': '{s} Sek.',

	// Join (code) screen
	'join.title': 'Beitreten',
	'join.heading': 'Zur Wiederholung beitreten',
	'join.intro': 'Gib den Code ein, den du von deiner Lehrkraft bekommen hast.',
	'join.looking': 'Wir suchen deine Prüfung …',
	'join.codeLabel': 'Prüfungscode',
	'join.codePlaceholder': 'ABC-123',
	'join.tooShort': 'Ein Code hat 6 Zeichen, zum Beispiel ABC-123.',
	'join.notFound': 'Zu diesem Code haben wir keine Prüfung gefunden.',
	'join.continue': 'Weiter',
	'join.checkTitle': 'Das kannst du prüfen',
	'join.check1': 'Der Code hat 6 Zeichen, zum Beispiel ABC-123.',
	'join.check2': 'Der Buchstabe O und die Ziffer 0 sehen sich ähnlich.',
	'join.check3': 'Klappt es immer noch nicht? Frag deine Lehrkraft nach dem Code.',
	'join.hint': 'Codes sehen so aus: ABC-123. Groß- und Kleinschreibung ist egal.',

	// Name screen
	'name.title': 'Dein Name',
	'name.heading': 'Wer bist du?',
	'name.intro': 'Deine Lehrkraft sieht deinen Namen neben deinen Ergebnissen.',
	'name.label': 'Dein vollständiger Name',
	'name.empty': 'Bitte gib deinen Namen ein.',
	'name.invalid': 'Bitte gib deinen Namen ein (höchstens 60 Zeichen).',
	'name.continue': 'Weiter',
	'name.otherCode': 'Anderen Code verwenden',

	// Ready screen
	'ready.title': 'Bereit?',
	'ready.hi': 'Hallo {name} 👋',
	'ready.puzzles': 'Puzzles',
	'ready.timeLimit': 'Zeitlimit',
	'ready.examOver': 'Ende der Prüfung',
	'ready.rule.drag': 'Zieh die Codeteile in die richtige Reihenfolge.',
	'ready.rule.redHerrings': 'Manche Teile gehören nicht dazu – die lässt du weg.',
	'ready.rule.indent': 'Mit den Tasten ⇤ ⇥ rückst du jede Zeile ein.',
	'ready.rule.timer': 'Die Zeit läuft, sobald du auf „Prüfung starten“ tippst.',
	'ready.rule.auto': 'Wenn die Zeit abgelaufen ist, wird dein aktueller Stand automatisch abgegeben.',
	'ready.start': 'Prüfung starten',
	'ready.notMe': 'Nicht {name}? Neu beginnen',

	// Exam is not open yet / already over
	'notOpen.title': 'Diese Prüfung hat noch nicht begonnen',
	'notOpen.body': '„{exam}“ beginnt am {when}. Komm dann mit demselben Code wieder.',
	'closed.title': 'Diese Prüfung ist vorbei',
	'closed.body': '„{exam}“ ist am {when} zu Ende gegangen. Sie kann nicht mehr gestartet werden.',
	'notice.otherCode': 'Anderen Code eingeben',

	// Exam screen
	'exam.title': 'Puzzle {n}',
	'exam.progress': 'Puzzle {n} von {total}',
	'exam.saved': 'Gespeichert ✓',
	'exam.saving': 'Speichern …',
	'exam.offline': 'Offline – neuer Versuch …',
	'exam.timeLeft': 'Restzeit',
	'exam.submit': 'Prüfung abgeben',
	'exam.lowTime': 'Weniger als eine Minute übrig – deine Antworten werden automatisch abgegeben, wenn die Zeit abgelaufen ist.',
	'exam.heading': 'Puzzle {n}: {title}',
	'exam.indentTip': 'Mit den Tasten ⇤ ⇥ rückst du jede Zeile ein.',
	'exam.prev': '← Puzzle {n}',
	'exam.next': 'Puzzle {n} →',
	'exam.review': 'Prüfen und abgeben',
	'exam.loading': 'Deine Prüfung wird geladen …',
	'exam.confirm.title': 'Prüfung abgeben?',
	'exam.confirm.allFilled': 'Du hast bei allen {total} Puzzles Teile platziert.',
	'exam.confirm.oneEmpty': 'Puzzle {n} ist noch leer.',
	'exam.confirm.manyEmpty': '{n} Puzzles sind noch leer.',
	'exam.confirm.final': 'Nach dem Abgeben kannst du deine Antworten nicht mehr ändern.',
	'exam.confirm.timeLeft': 'Restzeit',
	'exam.confirm.keep': 'Weiterarbeiten',
	'exam.confirm.yes': 'Ja, abgeben',

	// Results screen
	'done.titleResults': 'Deine Ergebnisse',
	'done.titleSubmitted': 'Abgegeben',
	'done.timeout': '⏱ Die Zeit ist abgelaufen – automatisch abgegeben',
	'done.submitted': '✓ Abgegeben',
	'done.score': 'Du hast {percent} % erreicht',
	'done.waiting': 'Bitte warte noch – andere arbeiten gerade noch. Die Lösungen siehst du, sobald die Prüfung zu Ende ist.',
	'done.unlockIn': 'Lösungen in',
	'done.joinOther': 'Anderer Prüfung beitreten',
	'done.joinOtherNote': 'Deine Antworten sind gespeichert. Dein Name wird dabei von diesem Gerät entfernt.',
	'done.examOver': 'Die Prüfung ist vorbei. ',
	'done.compare': 'Vergleiche deine Antworten mit den Lösungen.',
	'done.yourScore': 'Dein Ergebnis',
	'done.puzzleCount': '{n} Puzzles',
	'done.tabs': 'Puzzles',
	'done.tab': 'Puzzle {n} · {percent} %',
	'done.yourAnswer': 'Deine Antwort',
	'done.yourSubmission': 'Deine Abgabe',
	'done.correctCount': '{n} von {total} richtig',
	'done.nonePlacedHere': 'Hier hast du keine Teile platziert.',
	'done.correct': 'richtig',
	'done.wrong': 'falsch',
	'done.solution': 'Lösung',
	'done.correctAnswer': 'Richtige Antwort',
	'done.redHerrings': 'Ablenkungen (gehören nicht zur Lösung)',
	'done.close': 'Fertig – schließen',
	'done.closeNote': 'Dabei wird auch dein Name von diesem Gerät entfernt.',

	// Score ring
	'ring.label': 'Ergebnis: {percent} Prozent',
	'ring.caption': 'erstes Ergebnis',

	// Lines puzzle
	'puzzle.help':
		'Zieh ein Teil am Griff oder tippe es an, um es zwischen den Listen zu verschieben. Mit der Tastatur: Fokussiere einen Griff, nimm das Teil mit der Leertaste auf, bewege es mit den Pfeiltasten und lass es mit der Leertaste wieder los. Mit der Eingabetaste verschiebst du es in die andere Liste.',
	'puzzle.grip': '{code}, Griff zum Ziehen',
	'puzzle.gripPos': '{code}, Position {n}, Griff zum Ziehen',
	'puzzle.indentLess': 'Weniger einrücken',
	'puzzle.indentMore': 'Mehr einrücken',
	'puzzle.pieces': 'Teile',
	'puzzle.left': '{n} übrig',
	'puzzle.solution': 'Deine Lösung',
	'puzzle.placed': '{n} platziert',

	// Template (gap) puzzle
	'template.help':
		'Tippe eine Lücke an, um sie auszuwählen, und tippe dann ein Teil an, um es dort einzusetzen. Tippe ein eingesetztes Teil an, um es zurückzunehmen. Du kannst Teile auch in die Lücken ziehen. Mit der Tastatur: Fokussiere eine Lücke oder ein Teil, setze es mit der Eingabetaste ein oder nimm es zurück, nimm es mit der Leertaste auf und bewege es mit den Pfeiltasten. Mit Alt und Pfeil nach links oder rechts änderst du die Reihenfolge der Teile in einer Lücke.',
	'template.code': 'Code mit Lücken',
	'template.gap': 'Lücke {n}',
	'template.takeBack': '{text}, antippen zum Zurücknehmen',
	'template.reusable': '{text}, mehrfach verwendbar',
	'template.pieces': 'Teile',
	'template.reusableNote': '∞ mehrfach verwendbar',

	// Template review
	'review.code': 'Deine Antwort mit der Lösung',
	'review.correct': 'richtig',
	'review.wrong': 'falsch',
	'review.nothing': 'nichts',
	'review.expected': 'erwartet',
	'review.expectedAnyOrder': 'erwartet (beliebige Reihenfolge)',
	'review.leaveEmpty': 'leer lassen',
	'review.redHerrings': 'Ablenkungen (gehören nicht zur Lösung): '
};
