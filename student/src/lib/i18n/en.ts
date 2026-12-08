// English is the source dictionary: de.ts is typed off it, so a missing German key is a type error.
// Teacher content (exam titles, puzzle text, code) is never put through t().
export const en = {
	'app.name': 'ParsonXam',

	// Language switch
	'lang.switch': 'Language',
	'lang.de': 'Deutsch',
	'lang.en': 'English',

	// Shared
	'common.back': 'Back',
	'common.loading': 'Loading…',
	'common.puzzle': 'Puzzle {n}',

	// Errors from the server or the network
	'error.generic': 'Something went wrong. Please try again.',
	'error.network': 'No connection. Check your Wi-Fi and try again.',
	'error.RATE_LIMITED': 'Too many attempts. Please wait a moment and try again.',
	'error.PAYLOAD_TOO_LARGE': 'That was too much data to send. Please try again.',
	'error.VALIDATION': 'Something in your input wasn’t accepted. Please check it and try again.',
	'error.NAME_TAKEN': 'Someone with this name has already joined. Ask your teacher if that was you.',
	'error.UNAUTHORIZED': 'Please join the exam again.',
	'error.INTERNAL': 'Something went wrong on our side. Please try again in a moment.',
	'error.CODE_NOT_FOUND': 'We couldn’t find an exam with this code.',
	'error.EXAM_NOT_OPEN': 'This exam has not started yet.',
	'error.EXAM_CLOSED': 'This exam is over.',
	'error.NOT_STARTED': 'Start the exam first.',
	'error.ATTEMPT_SUBMITTED': 'Your answers were already submitted.',
	'error.NOT_FOUND': 'We couldn’t find that. Please go back and try again.',

	// Time and duration wording
	'time.notSet': 'Not set',
	'time.minutes': '{m} min',
	'time.hoursMinutes': '{h} h {m} min',
	'time.minutesSeconds': '{m} min {s} s',
	'time.seconds': '{s} s',

	// Join (code) screen
	'join.title': 'Join',
	'join.heading': 'Join your revision',
	'join.intro': 'Enter the code your teacher gave you.',
	'join.looking': 'Looking for your exam…',
	'join.codeLabel': 'Exam code',
	'join.codePlaceholder': 'ABC-123',
	'join.tooShort': 'Codes have 6 characters, like ABC-123.',
	'join.notFound': 'We couldn’t find an exam with this code.',
	'join.continue': 'Continue',
	'join.checkTitle': 'Things to check',
	'join.check1': 'The code has 6 characters, like ABC-123.',
	'join.check2': 'The letter O and the digit 0 look alike.',
	'join.check3': 'Still stuck? Ask your teacher for the code.',
	'join.hint': 'Codes look like ABC-123 and are not case-sensitive.',

	// Name screen
	'name.title': 'Your name',
	'name.heading': 'Who are you?',
	'name.intro': 'Your teacher sees your name next to your results.',
	'name.label': 'Your full name',
	'name.empty': 'Please enter your name.',
	'name.invalid': 'Please enter your name (up to 60 characters).',
	'name.continue': 'Continue',
	'name.otherCode': 'Use a different code',

	// Ready screen
	'ready.title': 'Ready?',
	'ready.hi': 'Hi {name} 👋',
	'ready.puzzles': 'Puzzles',
	'ready.timeLimit': 'Time limit',
	'ready.examOver': 'Exam over',
	'ready.rule.drag': 'Drag the code pieces into the right order.',
	'ready.rule.redHerrings': 'Some pieces do not belong – leave those out.',
	'ready.rule.indent': 'Use the ⇤ ⇥ buttons to indent each line.',
	'ready.rule.timer': 'The timer starts as soon as you click “Take exam”.',
	'ready.rule.auto': 'When time runs out, your current answer is submitted automatically.',
	'ready.start': 'Take exam',
	'ready.notMe': 'Not {name}? Start over',

	// Exam is not open yet / already over
	'notOpen.title': 'This exam hasn’t started yet',
	'notOpen.body': '{exam} opens on {when}. Come back then with the same code.',
	'closed.title': 'This exam is over',
	'closed.body': '{exam} ended on {when}. It can no longer be started.',
	'notice.otherCode': 'Enter a different code',

	// Exam screen
	'exam.title': 'Puzzle {n}',
	'exam.progress': 'Puzzle {n} of {total}',
	'exam.saved': 'Saved ✓',
	'exam.saving': 'Saving…',
	'exam.offline': 'Offline – retrying…',
	'exam.timeLeft': 'Time left',
	'exam.submit': 'Submit exam',
	'exam.lowTime': 'Less than a minute left – your answers are submitted automatically when time is up.',
	'exam.heading': 'Puzzle {n}: {title}',
	'exam.indentTip': 'Use the ⇤ ⇥ buttons to indent each line.',
	'exam.prev': '← Puzzle {n}',
	'exam.next': 'Puzzle {n} →',
	'exam.review': 'Review and submit',
	'exam.loading': 'Loading your exam…',
	'exam.confirm.title': 'Submit your exam?',
	'exam.confirm.allFilled': 'You have placed pieces in all {total} puzzles.',
	'exam.confirm.oneEmpty': 'Puzzle {n} is still empty.',
	'exam.confirm.manyEmpty': '{n} puzzles are still empty.',
	'exam.confirm.final': 'Once you submit you can’t change your answers.',
	'exam.confirm.timeLeft': 'Time left',
	'exam.confirm.keep': 'Keep working',
	'exam.confirm.yes': 'Yes, submit',

	// Results screen
	'done.titleResults': 'Your results',
	'done.titleSubmitted': 'Submitted',
	'done.timeout': '⏱ Time ran out – submitted automatically',
	'done.submitted': '✓ Submitted',
	'done.score': 'You got {percent}%',
	'done.waiting': 'Please wait – other students are still working. The solutions will appear once the exam is over.',
	'done.unlockIn': 'Solutions unlock in',
	'done.joinOther': 'Join a different exam',
	'done.joinOtherNote': 'Your answers are saved. This removes your name from this device.',
	'done.examOver': 'The exam is over. ',
	'done.compare': 'Compare your answers with the solutions.',
	'done.yourScore': 'Your score',
	'done.puzzleCount': '{n} puzzles',
	'done.tabs': 'Puzzles',
	'done.tab': 'Puzzle {n} · {percent}%',
	'done.yourAnswer': 'Your answer',
	'done.yourSubmission': 'Your submission',
	'done.correctCount': '{n} of {total} correct',
	'done.nonePlacedHere': 'You didn’t place any pieces here.',
	'done.correct': 'correct',
	'done.wrong': 'wrong',
	'done.solution': 'Solution',
	'done.correctAnswer': 'Correct answer',
	'done.redHerrings': 'Red herrings (not part of the solution)',
	'done.close': 'I’m done – close this',
	'done.closeNote': 'This also removes your name from this device.',

	// Score ring
	'ring.label': 'Score: {percent} percent',
	'ring.caption': 'first result',

	// Lines puzzle
	'puzzle.help':
		'Drag a piece by its handle, or tap it to move it between the lists. With a keyboard: focus a handle, press Space to pick a piece up, use the arrow keys to move it, Space to drop it, or Enter to move it to the other list.',
	'puzzle.grip': '{code}, drag handle',
	'puzzle.gripPos': '{code}, position {n}, drag handle',
	'puzzle.indentLess': 'Indent less',
	'puzzle.indentMore': 'Indent more',
	'puzzle.pieces': 'Pieces',
	'puzzle.left': '{n} left',
	'puzzle.solution': 'Your solution',
	'puzzle.placed': '{n} placed',

	// Template (gap) puzzle
	'template.help':
		'Tap a gap to select it, then tap a piece to put it there. Tap a placed piece to take it back. Or drag pieces into the gaps. With a keyboard: focus a gap or piece, press Enter to place or return a piece, Space to pick it up and the arrow keys to move it, and Alt with the left or right arrow to reorder pieces inside a gap.',
	'template.code': 'Code with gaps',
	'template.gap': 'Gap {n}',
	'template.takeBack': '{text}, tap to take back',
	'template.reusable': '{text}, reusable',
	'template.pieces': 'Pieces',
	'template.reusableNote': '∞ can be used more than once',

	// Template review
	'review.code': 'Your answer with the solution',
	'review.correct': 'correct',
	'review.wrong': 'wrong',
	'review.nothing': 'nothing',
	'review.expected': 'expected',
	'review.expectedAnyOrder': 'expected (any order)',
	'review.leaveEmpty': 'leave empty',
	'review.redHerrings': 'Red herrings (not part of the solution): '
};

export type MessageKey = keyof typeof en;
export type Messages = Record<MessageKey, string>;
