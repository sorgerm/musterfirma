# Projekt: [KUNDENNAME] Website

Teil unserer Firmen-Infrastruktur — Gesamtkontext im Repo `firma-infra`.

> **Beim Anlegen eines neuen Projekts ausfüllen:** alle `[PLATZHALTER]` ersetzen
> und diesen Hinweisblock löschen.

## Eckdaten

| | |
| --- | --- |
| Domain | `[domain-des-kunden.at]` |
| Typ | Landingpage, statisch |
| Deploy-Ziel | `/var/www/[repo-name]/` auf dem zentralen VPS |
| Port | keiner — Caddy liefert die Dateien direkt aus |
| Datenbank | keine |

## Tech-Stack

Astro 7, Tailwind CSS 4, TypeScript, Node 22.

## Rendering — harte Regel

Astro rendert zur **Build-Zeit** statisches HTML (`output: 'static'`). Der
komplette Inhalt muss im ausgelieferten Quelltext stehen, ohne dass JavaScript
läuft. `client:*`-Direktiven nur für echte Interaktivität setzen, und dann
`client:visible` statt `client:load`, wenn das Element nicht sofort sichtbar ist.

Prüfung vor jeder Fertigmeldung:

```bash
npm run build && npx http-server dist -p 4321 &
curl -s http://localhost:4321/ | grep "<ein echter Satz von der Seite>"
```

Steht der Text nicht drin, ist die Seite nicht fertig.

## Deployment

Push auf `main` → GitHub Action baut → `rsync` nach `/var/www/[repo-name]/`.
Kein Container, kein Port. Workflow: `.github/workflows/deploy.yml`, in allen
Landingpage-Projekten identisch, im Normalfall nicht anpassen.

Secrets (`SSH_HOST`, `SSH_USER`, `SSH_PRIVATE_KEY`, `WEB3FORMS_ACCESS_KEY`)
werden einmalig per `scripts/set-repo-secrets.sh` aus `firma-infra` gesetzt
(Organization Secrets funktionieren auf unserem GitHub-Free-Plan nicht mit
privaten Repos) — danach im Repo nichts weiter anzufassen.

## Kontaktformular

Web3Forms, client-seitig, kein eigener Mail-Handler. Access Key steht in
`PUBLIC_WEB3FORMS_ACCESS_KEY`. Der Key darf öffentlich sein — er ist ein Alias
für die Ziel-E-Mail-Adresse.

Eingehende Nachrichten: E-Mail an `[ziel-adresse]`, zusätzlich 30 Tage im
Web3Forms-Dashboard einsehbar.

## Was pro Projekt angepasst werden muss

1. `astro.config.mjs` → `SITE` auf die echte Domain
2. `public/robots.txt` → Sitemap-URL
3. `src/layouts/BaseLayout.astro` → `FIRMENNAME`, Kontaktdaten, JSON-LD
4. `.env` → `PUBLIC_WEB3FORMS_ACCESS_KEY`
5. `src/pages/index.astro` → Platzhalter-Inhalte ersetzen, Abschnitt
   „Was jetzt zu tun ist" löschen
6. `public/og-bild.png` → echtes Vorschaubild 1200×630 px (der mitgelieferte
   ist eine einfarbige Platzhalterfläche)
7. `src/pages/impressum.astro` → alle `[PLATZHALTER]` mit den Daten des
   **Kunden** befüllen, nicht zutreffende Zeilen löschen
8. `src/pages/datenschutz.astro` → Verantwortlicher, Serverstandort,
   Log-Aufbewahrung, Stand-Datum

## Pflichtseiten und Agentur-Leiste

`impressum` und `datenschutz` sind **Pflicht** und dürfen nicht entfernt
werden — ein fehlendes Impressum ist in Österreich verwaltungsstrafbewehrt.

Die **Agentur-Leiste** (`src/components/AgenturLeiste.astro`) steht im Layout
und erscheint dadurch auf jeder Seite, auch auf der 404-Seite. Sie wird pro
Projekt nicht angepasst oder entfernt. Logo austauschen heißt:
`public/agentur-logo.png` überschreiben, sonst nichts.

Die **404-Seite** ist bewusst auf den Kunden gebrandet (Layout und Firmenname
des Kunden), nicht auf uns. Einzige Ausnahme ist die Agentur-Leiste ganz unten.
Damit Caddy sie ausliefert, muss der `handle_errors`-Block aus
`deploy/caddy-site.caddy.example` in der Domain-Konfiguration stehen.

## SEO-Pflichtprogramm

Eigenes `<title>` und `meta description` je Seite (nicht generisch), Open-Graph-
und Twitter-Tags, `sitemap.xml`, `robots.txt`, JSON-LD, genau **ein** `h1` pro
Seite, korrektes `lang`, kanonische URL, Bilder als WebP/AVIF mit
`loading="lazy"` (außer Hero) und gesetzten `width`/`height`.

## Vor dem Livegang

`qa-tester-a` und `qa-tester-b` unabhängig voneinander durchlaufen lassen
(Definitionen im `firma-infra`-Repo). Beide testen den kompletten Umfang und
protokollieren getrennt.

## Arbeitsweise

Die Nachfrage-Regeln aus `firma-infra/CLAUDE.md` gelten auch hier: vor neuen
Funktionen oder strukturellen Änderungen erst zusammenfassen und nachfragen,
bei mehreren sinnvollen Wegen Optionen nennen statt eigenmächtig zu wählen.
