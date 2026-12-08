# Zeilen-Puzzles

Bei einem **Zeilen-Puzzle** (Line puzzle) bringen die Schüler:innen ganze Codezeilen in die richtige Reihenfolge. Das passt gut für Algorithmen: Schleifen, Verzweigungen, Funktionen, in jeder Programmiersprache.

## Puzzle anlegen

1. Klicken Sie auf der Seite der Prüfung auf „+ Add puzzle“.
2. Unter „Kind of puzzle“ ist „Line puzzle“ schon gewählt.
3. Geben Sie unter „Task“ einen **Titel** und eine **Aufgabenstellung** ein. Die Aufgabenstellung sagt, was das Programm tun soll, zum Beispiel: „Lies n ein und gib die Summe 1 + 2 + … + n aus.“
4. Tragen Sie unter „Solution (correct order)“ die Lösung ein, Zeile für Zeile, **in der richtigen Reihenfolge**.
5. Tragen Sie unter „Red herrings“ falsche Zeilen ein (optional).
6. Klicken Sie auf „Save puzzle“.

![Editor für ein Zeilen-Puzzle mit fünf Lösungszeilen, einer Ablenkung und der Vorschau](/images/puzzle-zeilen.png)

## Die Lösung eingeben

Am schnellsten **fügen Sie ein ganzes Programm ein**: Kopieren Sie es aus Ihrer Entwicklungsumgebung und fügen Sie es in die erste Zeile ein. ParsonXam teilt es in Zeilen und übernimmt die Einrückung.

Sonst tippen Sie Zeile für Zeile:

| Taste | Wirkung |
|---|---|
| Enter | neue Zeile darunter |
| Tab / Umschalt+Tab | Zeile ein- oder ausrücken |
| Rücktaste in einer leeren Zeile | Zeile löschen |

Neben jeder Zeile gibt es Knöpfe:

- **↑ ↓** verschieben die Zeile.
- **⇤ ⇥** ändern die Einrückung (0 bis 6 Stufen).
- **→ Herring** macht aus der Zeile eine Ablenkung, **→ Solution** wieder eine Lösungszeile.
- **×** löscht die Zeile.

Eine Lösung hat höchstens 30 Zeilen, eine Zeile höchstens 200 Zeichen. Zum Veröffentlichen braucht ein Puzzle mindestens zwei Lösungszeilen.

## Ablenkungen

**Ablenkungen** (Red herrings) sind Zeilen, die richtig aussehen, aber nicht dazugehören. Die Schüler:innen sehen sie gemischt mit den echten Zeilen und sollen sie weglassen. Gute Ablenkungen sind typische Fehler:

- ein Grenzfehler: `for i in range(n):` statt `for i in range(1, n + 1):`
- ein falscher Vergleich: `if n < largest:` statt `if n > largest:`
- eine falsche Bedingung: `while i >= 0:` statt `while i > 0:`

Ein Puzzle hat höchstens 10 Ablenkungen. Eine bis drei sind meistens genug.

## Die Vorschau

Rechts unter „Student preview“ sehen Sie die Teile so, wie die Schüler:innen sie bekommen: gemischt, Ablenkungen sehen genauso aus wie echte Zeilen. „Shuffle again“ mischt neu. Jede Person bekommt eine eigene Mischung, die beim Neuladen gleich bleibt.

## Tipps für gute Puzzles

- **Ein Thema pro Puzzle**, 4 bis 10 Lösungszeilen.
- **Die Reihenfolge muss eindeutig sein.** Eine Zeile zählt nur an genau ihrer Stelle. Wenn zwei Zeilen vertauscht werden können, ohne dass sich etwas ändert (etwa zwei unabhängige Zuweisungen), wird eine richtige Lösung falsch bewertet. Schreiben Sie den Code dann so um, dass nur eine Reihenfolge passt.
- **Die Ablenkung darf an keiner Stelle richtig sein.**
- Ob die Einrückung zählt, stellen Sie für die ganze Prüfung ein, siehe [Puzzle-Optionen](/pruefungen#puzzle-optionen). Geben Sie die Einrückung trotzdem immer richtig ein.

## Bearbeiten

Auf der Seite der Prüfung führt „Edit“ zurück in den Editor. Haben Schüler:innen die Prüfung schon gestartet, lässt sich das Puzzle nicht mehr ändern.
