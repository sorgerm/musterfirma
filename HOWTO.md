# HOWTO — wie diese Website funktioniert

Diese Datei erklärt das Projekt in normaler Sprache, ohne technisches
Vorwissen. Die knappe technische Fassung steht in `CLAUDE.md`.

---

## Was das hier ist

Eine Landingpage. Sie besteht nur aus fertigen HTML-Dateien, die auf unserem
Server liegen — es läuft kein Programm im Hintergrund, keine Datenbank, nichts
was abstürzen könnte. Das macht sie sehr schnell und praktisch wartungsfrei.

Gebaut ist sie mit **Astro**. Astro nimmt beim „Bauen" alle Bausteine und
erzeugt daraus fertige HTML-Seiten. Der Besucher — und genauso Google —
bekommt also sofort die vollständige Seite geliefert und muss nicht warten,
bis JavaScript den Inhalt nachlädt. Genau das ist für die Google-Platzierung
entscheidend.

---

## Wie die Seite aufgebaut ist

```
src/
├── pages/           Jede Datei hier wird zu einer Seite
│   ├── index.astro     -> die Startseite  (domain.at/)
│   └── 404.astro       -> Fehlerseite, wenn ein Link nicht stimmt
├── layouts/
│   └── BaseLayout.astro  Der Rahmen um jede Seite: Kopfzeile, Fußzeile
│                         und alle Google-relevanten Angaben
├── components/
│   └── Kontaktformular.astro   Das Formular
└── styles/
    └── global.css    Schriften und Grundgestaltung

public/              Dateien, die unverändert ausgeliefert werden
├── robots.txt          sagt Google, was es lesen darf
└── favicon.svg         das kleine Symbol im Browser-Tab
```

**Eine neue Seite anlegen:** eine neue Datei in `src/pages/` — aus
`leistungen.astro` wird automatisch `domain.at/leistungen`. Mehr ist nicht
nötig, die Seite landet auch automatisch in der Sitemap für Google.

---

## Wie das Kontaktformular funktioniert

Wenn jemand das Formular absendet, geht die Nachricht **nicht** an unseren
Server, sondern direkt an einen Dienst namens **Web3Forms**. Der verschickt
daraus eine E-Mail an die hinterlegte Adresse.

Das hat einen praktischen Grund: Wir müssen uns damit weder um einen
Mail-Server noch um Spam-Einstellungen kümmern, und es kann auch nichts
kaputtgehen, wenn unser Server mal neu startet.

**Wo die Nachrichten ankommen:** per E-Mail an die Adresse, die im
Web3Forms-Dashboard hinterlegt ist. Zusätzlich sind alle Einsendungen dort
30 Tage lang einsehbar — praktisch, falls eine E-Mail mal im Spam landet.

**Der „Access Key":** eine Zeichenfolge in der Datei `.env`. Sie ist kein
Passwort, sondern eher eine Adressnummer — sie sagt Web3Forms, an welche
E-Mail-Adresse die Nachricht gehen soll. Deshalb ist es unproblematisch, dass
sie im Quelltext der Seite sichtbar ist.

**Spam-Schutz:** Im Formular steckt ein unsichtbares Feld („Honeypot"). Ein
Mensch sieht es nicht und füllt es nie aus. Automatische Spam-Programme füllen
stumpf jedes Feld aus — und genau daran werden sie erkannt und aussortiert.

**Wenn keine E-Mails ankommen:**
1. Stimmt der Access Key in der `.env`?
2. Im Web3Forms-Dashboard nachsehen — steht die Einsendung dort? Dann ist das
   Formular in Ordnung und es ist ein E-Mail-Problem (meist der Spam-Ordner).
3. Steht sie auch dort nicht, im Browser mit F12 die Konsole öffnen und beim
   Absenden auf rote Fehlermeldungen achten.

---

## Impressum, Datenschutz und die Leiste ganz unten

**Impressum und Datenschutz** sind fertige Seiten und in Österreich Pflicht.
Ein fehlendes Impressum kann eine Verwaltungsstrafe kosten. In beiden Seiten
stehen `[PLATZHALTER]` in eckigen Klammern — die werden mit den Daten des
Kunden befüllt. Zeilen, die auf den Kunden nicht zutreffen (etwa eine
Firmenbuchnummer bei einem nicht eingetragenen Einzelunternehmen), werden
gelöscht statt leer gelassen.

Der Datenschutztext beschreibt genau das, was die Seite tatsächlich tut: sie
wird auf unserem Server gehostet, Caddy schreibt Zugriffs-Protokolle, das
Kontaktformular läuft über Web3Forms — und es gibt **keine Cookies und kein
Tracking**.

> Wird später etwas eingebaut, das Daten an Dritte sendet — Google Analytics,
> Schriften vom Google-Server, eine eingebettete Karte oder ein YouTube-Video —
> **muss der Datenschutztext ergänzt werden.** Sonst stimmt er nicht mehr, und
> ein falscher Text ist schlechter als gar keiner.

**Die schwarze Leiste ganz unten** enthält das Logo von AddYourService und
verlinkt auf deren Website. Sie steht im Layout und erscheint dadurch auf
jeder Seite, auch auf der Fehlerseite. Sie gehört fest dazu und wird nicht
entfernt.

**Die 404-Fehlerseite** erscheint, wenn jemand eine Adresse aufruft, die es
nicht gibt — etwa durch einen Tippfehler oder einen veralteten Link. Sie ist
im Design des Kunden gehalten, zeigt dessen Firmennamen und bietet einen Weg
zurück zur Startseite. Nur die Agentur-Leiste ganz unten ist auch dort zu
sehen.

---

## Wie ein Deployment abläuft

„Deployment" heißt: die Änderungen live schalten. Das passiert automatisch,
sobald du auf `main` pushst. Schritt für Schritt:

1. Du pushst deine Änderung zu GitHub.
2. GitHub startet automatisch den Ablauf aus `.github/workflows/deploy.yml`.
3. Auf einem GitHub-Rechner wird die Seite gebaut (`npm run build`).
   **Schlägt der Build fehl, stoppt alles hier** — die alte Version bleibt
   online. Ein Fehler kann die Live-Seite also nicht zerstören.
4. Es wird geprüft, ob das Kontaktformular im Ergebnis enthalten und der
   Access Key gesetzt ist. Fehlt er, bricht der Ablauf ebenfalls ab.
5. Die fertigen Dateien werden auf unseren Server kopiert, nach
   `/var/www/<projektname>/`.
6. Caddy — das Programm, das die Seite ins Internet ausliefert — nimmt die
   neuen Dateien sofort. Kein Neustart nötig, keine Ausfallzeit.

Dauer: ungefähr ein bis zwei Minuten. Den Fortschritt siehst du auf GitHub im
Reiter **Actions**. Grüner Haken = live, rotes Kreuz = etwas ist schiefgelaufen
(draufklicken, dort steht die Ursache im Klartext).

---

## Lokal arbeiten und testen

```bash
npm install     # nur beim allerersten Mal nötig
npm run dev     # startet die Vorschau
```

Dann `http://localhost:4321` im Browser öffnen. Änderungen an Dateien sind
sofort sichtbar, ohne Neuladen.

**Vor dem Livegang immer einmal richtig bauen:**

```bash
npm run build   # baut wie auf dem Server und prüft auf Fehler
npm run preview # zeigt exakt das Ergebnis an, das live gehen würde
```

Der Unterschied ist wichtig: `npm run dev` ist nachsichtig, `npm run build`
findet Fehler, die sonst erst in der GitHub-Action auffallen.

---

## Prüfen, ob Google die Seite sieht

Das ist der wichtigste Test überhaupt. Google liest kein JavaScript
zuverlässig — der Text muss also schon im gelieferten Quelltext stehen:

```bash
npm run build
npx http-server dist -p 4321 &
curl -s http://localhost:4321/ | grep "Ein Satz von der Startseite"
```

Kommt der Satz zurück, ist alles gut. Kommt nichts, wird der Inhalt erst im
Browser erzeugt — dann muss das korrigiert werden, sonst findet Google die
Seite nicht richtig.

---

## Woran man erkennt, dass etwas nicht stimmt

| Symptom | Wahrscheinliche Ursache | Erster Schritt |
| --- | --- | --- |
| Rotes Kreuz bei GitHub Actions | Build-Fehler oder Server nicht erreichbar | Auf den Lauf klicken, Log lesen |
| Seite zeigt noch die alte Version | Deployment lief noch nicht durch | Actions-Reiter prüfen, dann Browser-Cache leeren (Strg+F5) |
| Seite gar nicht erreichbar | DNS oder Caddy | `dig +short <domain>` — zeigt die richtige IP? |
| Zertifikatsfehler im Browser | DNS zeigte beim Einrichten noch nicht auf uns | Auf dem Server: `sudo journalctl -u caddy \| grep -i acme` |
| Formular sendet nicht | Access Key fehlt oder ist falsch | `.env` prüfen, Browser-Konsole (F12) ansehen |
| Bilder fehlen | Datei liegt nicht in `public/` oder Pfad falsch | Konsole (F12), Reiter „Netzwerk", nach 404 suchen |

Alles Weitere steht in `firma-infra/docs/deployment.md`, Abschnitt 6.

---

## Wer was macht

* **GitHub** speichert den Code und startet das Deployment.
* **Der VPS** ist unser eigener Server, auf dem alle Kundenseiten liegen.
* **Caddy** liefert die Seiten aus und kümmert sich automatisch um das
  HTTPS-Zertifikat.
* **Web3Forms** nimmt Formular-Einsendungen entgegen und verschickt die E-Mails.
