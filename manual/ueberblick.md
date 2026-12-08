# Überblick

ParsonXam ist ein Werkzeug für **Wiederholungen und Wissenschecks** im Programmierunterricht. Die Aufgaben sind **Parsons-Puzzles**: Die Schüler:innen bekommen die Zeilen eines Programms durcheinander und bringen sie in die richtige Reihenfolge. Einige Zeilen gehören gar nicht dazu, das sind die **Ablenkungen** (im Programm „red herrings“).

So prüfen Sie, ob jemand Code lesen und verstehen kann, ohne dass Tippfehler oder Syntax im Weg stehen.

## Die Teile

| Teil | Wer benutzt es? | Wofür? |
|---|---|---|
| **Lehrer-Web** | Lehrkräfte | Klassen, Prüfungen und Puzzles anlegen, Ergebnisse ansehen und exportieren |
| **Schüler-App** | Schüler:innen | Code eingeben, Puzzles lösen, abgeben, Lösungen ansehen |
| **Server** | niemand direkt | Speichert alles und bewertet die Abgaben |

Beide Apps laufen im Browser, es muss nichts installiert werden. Die Schüler-App funktioniert auf Laptops, Tablets und Handys, mit Maus, Finger oder Tastatur.

Den Server betreibt in der Regel eine Person für die ganze Schule. Wenn das bei Ihnen schon erledigt ist, brauchen Sie nur zwei Adressen: die des Lehrer-Webs und die der Schüler-App. Sonst lesen Sie [Einrichten und betreiben](/einrichten).

## Begriffe

- **Klasse** (Class): eine Gruppe, für die Sie Prüfungen anlegen, zum Beispiel „3AHIF · Programmieren“. Sie können eine Klasse mit Kolleg:innen teilen.
- **Prüfung** (Exam): eine Wiederholung mit einem oder mehreren Puzzles, einem Zeitlimit und einem **Zugangscode** (Access code) wie `QJY-RUP`.
- **Puzzle**: eine Aufgabe. Es gibt zwei Arten:
  - **Zeilen-Puzzle** (Line puzzle): ganze Zeilen in die richtige Reihenfolge bringen. Siehe [Zeilen-Puzzles](/zeilen-puzzles).
  - **Code-Vorlage** (Code template): fester Code mit Lücken, in die kleine Teile gezogen werden. Siehe [Code-Vorlagen](/code-vorlagen).
- **Versuch** (Attempt): die Abgabe einer Schülerin oder eines Schülers in einer Prüfung.

## Ablauf einer Wiederholung

1. Sie legen eine Prüfung an, füllen sie mit Puzzles und stellen ein, **wann sie öffnet**, **wann sie vorbei ist** und **wie viele Minuten** jede Person hat.
2. Sie **veröffentlichen** die Prüfung und schreiben den Code an die Tafel.
3. Die Schüler:innen öffnen die Schüler-App, geben Code und Namen ein und starten. Ab dem Start läuft **ihre persönliche Uhr**.
4. Jede Bewegung wird sofort gespeichert. Läuft die Zeit ab, wird die aktuelle Anordnung automatisch abgegeben.
5. Nach dem Abgeben sehen die Schüler:innen ihre Prozent. Die **Lösungen** sehen sie erst, wenn die Prüfung vorbei ist. Für Wissenschecks ohne Note können Sie die Lösungen auch [gleich nach dem Abgeben](/pruefungen#zeit) zeigen.
6. Sie sehen die Ergebnisse live und können sie als JSON exportieren.

## Der Status einer Prüfung

Der Status ergibt sich aus den Zeiten, die Sie einstellen.

| Status | Bedeutung |
|---|---|
| **Draft** | Noch nicht veröffentlicht. Der Code funktioniert noch nicht. |
| **Scheduled** | Veröffentlicht, aber noch nicht geöffnet. Schüler:innen sehen „This exam hasn’t started yet“ und die Uhrzeit. |
| **Live** | Geöffnet. Schüler:innen können beitreten und starten. |
| **Results open** | „Exam over“ ist erreicht. Niemand kann mehr neu starten, alle sehen die Lösungen. Wer gerade noch arbeitet, darf fertig machen. |

## Bewertung

- **Zeilen-Puzzle:** Eine Zeile zählt nur, wenn sie genau an ihrer Stelle steht. Wenn die Schüler:innen auch einrücken müssen, muss auch die Einrückung stimmen. Das Puzzle ergibt „richtig platzierte Lösungszeilen ÷ alle Lösungszeilen“.
- **Code-Vorlage:** Jede Lücke wird für sich bewertet. Fehlende, überzählige und falsche Teile kosten Punkte. Mehr dazu unter [Code-Vorlagen](/code-vorlagen#bewertung).
- **Prüfung:** der Durchschnitt aller Puzzles. Ein leeres Puzzle zählt 0 %. Es gibt keine Minuspunkte.

## Was ParsonXam nicht ist

- Kein Prüfungssystem mit Aufsicht: Die Schüler-App sperrt den Rechner nicht. Für Wiederholungen im Unterricht und Wissenschecks reicht das, für Schularbeiten ist es nicht gedacht.
- Es wird kein Code ausgeführt. Bewertet wird nur die Anordnung.
- Schüler:innen haben kein Konto. Sie werden nur über den Namen erkannt, den sie eingeben.
