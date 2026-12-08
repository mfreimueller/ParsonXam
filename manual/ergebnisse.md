# Ergebnisse und Export

Sobald eine Prüfung veröffentlicht ist, führt „Results“ auf der Seite der Prüfung zu den Ergebnissen. Auf der Seite der Klasse geht es auch über die Zahl unter „Submissions“.

## Übersicht

![Ergebnisse einer Prüfung mit sechs Schüler:innen](/images/ergebnisse.png)

Oben stehen vier Zahlen: wie viele abgegeben haben, der Durchschnitt, das beste und das schlechteste Ergebnis.

Die Tabelle zeigt pro Person:

- **Submitted**: die Uhrzeit der Abgabe. „In progress“ heißt, die Person arbeitet noch. „Not started“ heißt, sie ist beigetreten, hat aber noch nicht gestartet. „Time ran out“ heißt, die Zeit ist abgelaufen und die letzte Anordnung wurde automatisch abgegeben.
- **Puzzles**: die Prozent pro Puzzle. Ein Strich steht für ein Puzzle, das die Person bei zufälliger Auswahl nicht bekommen hat.
- **Total score**: das Gesamtergebnis, der Durchschnitt der Puzzles.

Die Seite zeigt den Stand beim Laden. Laden Sie sie neu, um während der Prüfung neue Abgaben zu sehen.

## Eine Abgabe im Detail

„View“ öffnet die Abgabe einer Person. Oben wechseln Sie zwischen den Puzzles, mit „← Previous“ und „Next →“ zwischen den Schüler:innen.

Bei einem **Zeilen-Puzzle** sehen Sie links die Anordnung der Person, rechts die Lösung. Richtige Zeilen sind grün, falsche rot. Darüber fasst ein Satz zusammen, welche Ablenkung verwendet wurde und welche Zeilen fehlen.

![Abgabe eines Zeilen-Puzzles neben der Lösung](/images/abgabe.png)

Bei einer **Code-Vorlage** steht in jeder Lücke, was gelegt wurde. Ist es falsch, steht daneben, was erwartet war.

![Abgabe einer Code-Vorlage mit falschen Teilen und den erwarteten Teilen](/images/abgabe-vorlage.png)

Arbeitet die Person noch, sehen Sie die zuletzt gespeicherte Anordnung.

## Versuch löschen {#versuch-loschen}

Ganz unten in der Abgabe gibt es **„Delete attempt“** (zweimal klicken). Das löscht die Abgabe. Die Person kann dann mit demselben Namen neu beitreten und neu beginnen.

Das brauchen Sie, wenn

- sich jemand beim Namen vertippt hat,
- jemand auf einem anderen Gerät weitermachen muss, etwa weil der Akku leer ist (auf einem neuen Gerät ist der Name sonst „schon vergeben“),
- jemand die Prüfung aus einem anderen Grund wiederholen darf.

## Export {#export}

„Export JSON“ oben rechts lädt eine Datei mit der Prüfung (Puzzles, Lösungen, Zeiten) und allen Ergebnissen herunter, mit jeder einzelnen Zeile und ob sie richtig war. Die Datei eignet sich zum Archivieren und zum Weiterverarbeiten, etwa in einer Tabellenkalkulation oder einem Skript.

::: tip Datenschutz
Der Export enthält die Namen der Schüler:innen. Speichern Sie ihn dort, wo Sie auch andere Noten und Leistungsdaten aufbewahren.
:::
