# Einrichten und betreiben

Dieses Kapitel ist für die Person, die ParsonXam für die Schule betreibt. Es gibt einen Überblick. Die genauen Befehle stehen in [docs/deployment.md](https://github.com/mfreimueller/ParsonXam/blob/main/docs/deployment.md) und werden hier nicht wiederholt.

## Was Sie brauchen

| Teil | Technik | Wo es läuft |
|---|---|---|
| Server (`backend/`) | Node.js 22 mit Hono | ein Webhosting mit Node, beschrieben für Uberspace, unter `https://<domain>/api` |
| Datenbank | MySQL oder MariaDB | beim Server |
| Lehrer-Web (`teacher/`) | statische Webseite (SvelteKit) | auf derselben Domain, `https://<domain>` |
| Schüler-App (`student/`) | statische Webseite (SvelteKit) | GitHub Pages, `https://<owner>.github.io/<repository>/` |
| Handbuch (`manual/`) | VitePress | GitHub Pages, `https://<owner>.github.io/<repository>/handbuch/` |
| E-Mail (SMTP) | ein Postfach | verschickt die Anmelde-Links an Lehrkräfte |

Domain, Absenderadresse und Server sind Einstellungen und nirgends fest eingetragen.

## Schritte im Überblick

1. **Server einrichten.** Node-Version, Domain, Datenbank, Postfach und die Datei `.env` mit den Einstellungen anlegen, dann den Dienst registrieren. Ohne SMTP-Einstellungen schreibt der Server die Anmelde-Links nur in sein Protokoll. Das ist nur zum Entwickeln gedacht. Siehe [docs/deployment.md, „One-time server setup“](https://github.com/mfreimueller/ParsonXam/blob/main/docs/deployment.md#one-time-server-setup).
2. **Server und Lehrer-Web hochladen** mit `scripts/deploy-backend.sh` und `scripts/deploy-teacher.sh`. Die Skripte prüfen und testen vorher. Die SSH-Adresse des Servers steht in der Datei `.deploy.env`, nie im Repository.
3. **Schüler-App und Handbuch auf GitHub Pages.** Einmalig im Repository unter „Settings“ → „Pages“ die Quelle „GitHub Actions“ wählen und unter „Settings“ → „Secrets and variables“ → „Actions“ → „Variables“ die Variable `API_URL` = `https://<domain>/api` anlegen. Danach veröffentlicht der Arbeitsablauf `.github/workflows/deploy-student.yml` beides bei jeder Änderung auf `main`.
4. **Lehrkräfte-Konten anlegen**, siehe unten.
5. **Prüfen**, ob alles läuft: [docs/deployment.md, „Verifying a deployment“](https://github.com/mfreimueller/ParsonXam/blob/main/docs/deployment.md#verifying-a-deployment).

::: warning CORS
Damit die Schüler-App den Server erreicht, muss `ALLOWED_ORIGINS` in der `.env` des Servers genau `https://<owner>.github.io` enthalten, ohne Pfad und ohne Schrägstrich am Ende.
:::

## Lehrkräfte-Konten anlegen

Es gibt keine Registrierung. Konten legen Sie auf dem Server an:

```bash
ssh <user>@<host>
cd ~/parsonxam-backend
node --env-file=.env dist/scripts/add_teacher.js kollegin@schule.example "Vorname Nachname"
```

Der Name erscheint im Lehrer-Web und bei geteilten Klassen. Danach kann sich die Person mit dieser Adresse [anmelden](/anmelden). Geben Sie ihr die Adressen von Lehrer-Web, Schüler-App und diesem Handbuch.

## Daten und Datenschutz

- Von Schüler:innen speichert ParsonXam nur den eingegebenen Namen, die Anordnungen und die Zeiten. Es gibt keine Konten, keine E-Mail-Adressen und keine Cookies.
- Von Lehrkräften speichert es E-Mail-Adresse und Namen.
- Daten werden nicht automatisch gelöscht. Lehrkräfte löschen Prüfungen und Klassen selbst.
- Die Schüler-App liegt auf GitHub Pages, also bei GitHub. Die Daten selbst liegen nur auf Ihrem Server.

## Lokal ausprobieren

Zum Ausprobieren auf dem eigenen Rechner gibt es eine Datenbank in Docker. Siehe „Local development“ in der [README](https://github.com/mfreimueller/ParsonXam#local-development). Danach legen Sie mit `npm run teacher:add -- sie@schule.example "Ihr Name"` (im Ordner `backend/`) ein Konto an und starten Lehrer-Web und Schüler-App mit `npm run dev` in ihren Ordnern.

## Dieses Handbuch

Das Handbuch liegt im Ordner `manual/` und ist mit VitePress gebaut. Lokal sehen Sie es mit:

```bash
cd manual
npm install
npm run dev
```

Der Arbeitsablauf `deploy-student.yml` baut es zusammen mit der Schüler-App und legt es unter `/handbuch/` in dieselbe GitHub-Pages-Seite. Ein eigenes Repository ist nicht nötig.

### Screenshots neu aufnehmen

Die Bilder entstehen mit einem Skript, das Lehrer-Web und Schüler-App mit erfundenen Daten bedient. Es braucht eine **leere** Datenbank, damit keine echten Daten auf die Bilder kommen:

```bash
docker compose up -d
docker compose exec mariadb mariadb -uroot -prootpassword -e \
  "DROP DATABASE IF EXISTS parsonxam_manual; CREATE DATABASE parsonxam_manual; GRANT ALL ON parsonxam_manual.* TO 'parsonxam'@'%';"
cd backend
export DATABASE_URL=mysql://parsonxam:parsonxam@localhost:3306/parsonxam_manual
npm run teacher:add -- lehrkraft@schule.example "Maria Beispiel"
npm run teacher:add -- kollege@schule.example "Jonas Kollege"
npm run dev > /tmp/px-backend.log 2>&1 &
(cd ../teacher && npm run dev &) ; (cd ../student && npm run dev &)
cd ../manual && npm run screenshots -- /tmp/px-backend.log
```

Das Skript liegt in `manual/scripts/screenshots.mjs` und schreibt nach `manual/public/images/`.

Das Repository ist öffentlich. Tragen Sie darum nie echte Serveradressen, Zugangsdaten oder Schülerdaten in Dateien, Issues oder Pull Requests ein.
