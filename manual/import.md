# Import aus JSON und mit KI

Statt jedes Puzzle im Editor einzutippen, können Sie mehrere Puzzles auf einmal aus einer **JSON-Datei** laden. Eine solche Datei kann auch eine KI (Claude, ChatGPT oder ähnlich) für Sie schreiben.

## Importieren

1. Öffnen Sie die Prüfung.
2. Klicken Sie im Abschnitt „Puzzles“ auf **„Import from JSON“** und wählen Sie die Datei.
3. Die Puzzles werden **hinten angehängt**. Eine Meldung sagt, wie viele importiert wurden.

![Prüfung nach dem Import: „Imported 1 puzzle from sql-uebung.json.“](/images/import.png)

Der Import ist **alles oder nichts**: Ist ein Puzzle fehlerhaft, wird nichts importiert, und die Meldung nennt das Problem. Danach können Sie die Puzzles wie gewohnt mit „Edit“ anpassen. Hat schon jemand die Prüfung gestartet, ist kein Import mehr möglich.

## Aufbau der Datei

Eine Datei enthält 1 bis 50 Puzzles. Zeilen-Puzzles und Code-Vorlagen dürfen gemischt sein.

```json
{
  "puzzles": [
    {
      "title": "Summe von 1 bis n",
      "description": "Lies n ein und gib die Summe 1 + 2 + … + n aus.",
      "solution": [
        { "code": "n = int(input())", "indent": 0 },
        { "code": "total = 0", "indent": 0 },
        { "code": "for i in range(1, n + 1):", "indent": 0 },
        { "code": "total += i", "indent": 1 },
        { "code": "print(total)", "indent": 0 }
      ],
      "redHerrings": [{ "code": "for i in range(n):", "indent": 0 }]
    },
    {
      "kind": "template",
      "title": "Mitarbeiter:innen über dem Abteilungsschnitt",
      "description": "Ergänze die Abfrage.",
      "template": "{{SELECT}} {{e.name}}, {{e.salary}}\n{{FROM}} {{employees e}}\n{{WHERE}} {{e.salary > (}}\n    {{SELECT}} {{AVG(x.salary)}}\n    {{FROM}} {{employees x}}\n    {{WHERE}} {{x.dept_id = e.dept_id}}\n{{)}}",
      "redHerrings": ["GROUP BY", "HAVING"],
      "reusable": ["SELECT", "FROM", "WHERE"]
    }
  ]
}
```

- **Zeilen-Puzzle**: `solution` sind die Zeilen in der richtigen Reihenfolge, `redHerrings` die Ablenkungen. `indent` ist die Einrückungsstufe (0 bis 6), nicht die Zahl der Leerzeichen. Im `code` selbst steht keine Einrückung.
- **Code-Vorlage**: `"kind": "template"`, der Code mit den Markierungen aus [Code-Vorlagen](/code-vorlagen#die-schreibweise) in `template` (Zeilenumbrüche als `\n`), Ablenkungen und mehrfach verwendbare Teile als einfache Texte.

Alle Regeln genau beschrieben stehen in [docs/puzzle-import.md](https://github.com/mfreimueller/ParsonXam/blob/main/docs/puzzle-import.md).

## Puzzles mit KI erstellen

Für die KI gibt es eine fertige Anleitung, einen sogenannten **Skill**. Er erklärt der KI das Dateiformat, gibt Tipps für gute Puzzles und enthält ein Prüfprogramm, das dieselben Regeln anwendet wie der Server.

[create-puzzle-json.zip herunterladen](./create-puzzle-json.zip){target="_self" download}

Die ZIP-Datei enthält den Ordner `create-puzzle-json` mit `SKILL.md` (Anleitung, englisch), `example.json` (Beispiel) und `validate.mjs` (Prüfprogramm).

### 1. Skill einrichten

- **Claude** (claude.ai): Unter „Einstellungen“ → „Fähigkeiten“ die Datei `create-puzzle-json.zip` als Skill hochladen. Die Codeausführung muss eingeschaltet sein, dann prüft Claude die Datei selbst.
- **Claude Code**: Den Ordner nach `.claude/skills/` in Ihrem Projekt oder Benutzerordner kopieren.
- **ChatGPT und andere**: `SKILL.md` und `example.json` aus der ZIP-Datei auspacken und zu Beginn des Chats anhängen.

### 2. Puzzles bestellen

Zum Beispiel:

> Mach mir 4 ParsonXam-Puzzles zu for-Schleifen in Python für den 1. Jahrgang, mit je einer Ablenkung. Aufgabenstellungen auf Deutsch.

> Ich brauche 3 Code-Vorlagen zu SQL-Joins auf der Tabelle employees/departments, mittelschwer, mit ein paar leeren Lücken.

> Hier ist mein Java-Programm aus der letzten Stunde. Mach daraus ein Zeilen-Puzzle mit zwei typischen Fehlern als Ablenkung.

Die KI liefert eine `.json`-Datei. Importieren Sie sie wie oben beschrieben.

::: warning Kontrollieren Sie das Ergebnis
Die KI kann sich irren, etwa bei einer Reihenfolge, die nicht eindeutig ist, oder bei einer Ablenkung, die doch richtig wäre. Sehen Sie sich jedes Puzzle nach dem Import im Editor an, bevor Sie die Prüfung veröffentlichen. Meldet der Import einen Fehler, geben Sie die Meldung an die KI weiter. Sie korrigiert die Datei.
:::
