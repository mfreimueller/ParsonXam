# Prüfung anlegen und veröffentlichen

Eine **Prüfung** (Exam) ist eine Wiederholung: ein paar Puzzles, ein Zeitlimit und ein Zugangscode.

## Anlegen

1. Öffnen Sie die Klasse und klicken Sie auf „+ New exam“.
2. Geben Sie einen Titel ein, zum Beispiel „Wiederholung: Schleifen“, und klicken Sie auf „Create exam“.

![Dialog „New exam“](/images/pruefung-anlegen.png)

Sie landen auf der Seite der Prüfung. Sie ist zuerst ein Entwurf („Draft“). Änderungen speichern Sie oben rechts mit „Save“.

![Seite einer veröffentlichten Prüfung mit Zugangscode und vier Puzzles](/images/pruefung.png)

## Details

- **Title**: sehen auch die Schüler:innen.
- **Instructions for students**: ein kurzer Text, den die Schüler:innen vor dem Start lesen. Zum Beispiel: „Nicht jede Zeile gehört dazu.“

## Zeit {#zeit}

Alle Zeiten sind Wiener Zeit.

- **Time limit (minutes)**: wie lange jede Person ab ihrem Start Zeit hat (1 bis 240 Minuten). Die Uhr läuft für jede Person einzeln, ab „Take exam“.
- **Exam opens**: ab wann man beitreten und starten kann.
- **Exam over (results visible)**: ab wann niemand mehr neu starten kann. Ab dann sehen **alle** die Lösungen. Wer vorher gestartet hat, darf seine Zeit noch fertig nutzen.

Ist die Zeit einer Person um, wird ihre aktuelle Anordnung automatisch abgegeben, auch wenn der Browser geschlossen ist.

![Abschnitt „Timing“ mit der Option für Wissenschecks](/images/pruefung-zeit.png)

### Lösungen gleich nach dem Abgeben zeigen

Mit **„Show solutions right after submitting“** sieht jede Person ihre Fehler und die Lösungen, sobald sie abgegeben hat, auch wenn andere noch arbeiten. Das ist für **Wissenschecks ohne Note** gedacht. Ohne diese Option erscheinen die Lösungen erst für alle, wenn die Prüfung vorbei ist. So können sie nicht weitergegeben werden.

## Puzzle-Optionen

- **Students set the indentation themselves**: Ist das an, kommen die Zeilen ohne Einrückung, und die Schüler:innen rücken jede Zeile selbst ein (⇤ ⇥). Die Einrückung zählt dann mit. Das ist für Fortgeschrittene, etwa in Python. Ist es aus, ist die Einrückung schon vorgegeben, und es geht nur um die Reihenfolge. Diese Einstellung ist **nach dem Veröffentlichen gesperrt**. Für Code-Vorlagen spielt sie keine Rolle.
- **Give each student a random selection of the puzzles**: Jede Person bekommt eine eigene zufällige Auswahl, zum Beispiel 2 von 8 Puzzles. Das erschwert das Abschauen. Die Auswahl fällt beim Start. Die Note ist der Durchschnitt der Puzzles, die jemand bekommen hat. Ohne diese Option lösen alle alle Puzzles in der eingestellten Reihenfolge.

## Puzzles

Im Abschnitt „Puzzles“ legen Sie die Aufgaben an:

- **„+ Add puzzle“** öffnet den Editor für ein neues Puzzle. Wie das geht, steht unter [Zeilen-Puzzles](/zeilen-puzzles) und [Code-Vorlagen](/code-vorlagen).
- **„Import from JSON“** lädt mehrere Puzzles aus einer Datei. Siehe [Import aus JSON und mit KI](/import).
- Mit ▲ und ▼ ändern Sie die Reihenfolge, mit „Edit“ und „Delete“ bearbeiten oder löschen Sie ein Puzzle.

::: warning Ab dem ersten Start gesperrt
Sobald die erste Person die Prüfung **gestartet** hat, lassen sich die Puzzles nicht mehr ändern, hinzufügen oder löschen. Sonst würde sich die Aufgabe unter den Händen der Schüler:innen ändern. Titel, Anleitung und Zeiten können Sie weiter ändern.
:::

## Veröffentlichen

Klicken Sie auf **„Publish exam“**. ParsonXam prüft vorher, ob alles da ist. Fehlt etwas, sehen Sie eine Liste:

![Hinweis „This exam can’t be published yet“](/images/nicht-bereit.png)

Nötig sind:

- Öffnungszeit und Ende, und die Prüfung muss öffnen, bevor sie vorbei ist,
- ein Zeitlimit,
- mindestens ein Puzzle, jedes mit mindestens zwei Lösungszeilen beziehungsweise Lösungsteilen,
- bei zufälliger Auswahl mindestens so viele Puzzles, wie jede Person bekommen soll.

Nach dem Veröffentlichen steht oben „Results“ und „Unpublish“. „Unpublish“ geht nur, solange noch niemand gestartet hat.

## Zugangscode

Rechts sehen Sie den **Zugangscode**, zum Beispiel `QJY-RUP`. Schreiben Sie ihn an die Tafel oder kopieren Sie ihn mit „Copy code“, etwa in Moodle oder Teams.

- Codes haben 6 Zeichen. Die verwechselbaren Zeichen O, 0, I und 1 kommen nicht vor. Groß- und Kleinschreibung und der Bindestrich sind egal.
- „New code“ erzeugt einen neuen Code. Der alte funktioniert dann nicht mehr. Wer schon beigetreten ist, arbeitet einfach weiter.

## Prüfung löschen

„Delete exam“ rechts unten löscht die Prüfung mit allen Puzzles und Ergebnissen. Klicken Sie ein zweites Mal („Click again to delete“), um es zu bestätigen.
