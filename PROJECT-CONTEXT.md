# PROJECT-CONTEXT.md — Tazkiyah

Stand: 18.10.2026. Dieses Dokument dient als vollständiger Kontext für neue Claude-Code-Sessions und neue Claude-Chats, um sofort produktiv weiterzumachen. **Einstieg: „Neuer Stand 18.10.2026“, danach Abschnitt 0.**

---

## Wochenbericht automatisch aus Notion (03.12.2026, Branch `notion-import`)

**Entscheidung 03.12.2026 („Notion A“): Amaal gibt jede Ausgabe selbst frei. Ohne ihren Haken erscheint nichts.** Ablauf:
1. **Samstag 6:54 (Berlin):** Die geplante Claude-Aufgabe „Wochenbericht Entwurf“ schreibt den Bericht, prüft ihn gegen die
   Quellen und legt ihn unter „Wochenbericht – Ausarbeitung (Checkliste)“ in Notion ab: oben grüner Kasten „Geprüft …“,
   darunter das **nicht angehakte** Kästchen „Freigabe“, dann Prüfprotokoll und Bericht. Bei dünner Datenlage gelber Kasten
   „Nicht geprüft“, kein Kästchen.
2. **Bis Montag 12 Uhr:** Amaal liest den Bericht und hakt „Freigabe“ an. Ohne Haken erscheint die Ausgabe nicht.
3. **Montag 12 Uhr:** Der Cron `api/publish-weekly-report.js` liest zuerst Notion (`src/weekly/notionImport.js`,
   Tests `notionImport.test.js`): geprüft + „Freigabe“ angehakt → Text mit `parseDraft()` aufteilen, anlegen bzw. aktualisieren,
   Checkliste setzen (Schlüssel `automatisch` vermerkt die Herkunft) und freigeben; die Datenbankregeln gelten unverändert.
   Haken entfernt → über Notion freigegebene Ausgabe zurück auf Entwurf; von Hand auf der Prüfseite freigegebene bleiben.
   Veröffentlichte/zurückgezogene Ausgaben werden nicht angefasst. Probleme → Mail an die Redaktion.
- **Sperre:** Das frühere Kästchen „Veröffentlichen“ (von der Claude-Aufgabe selbst angehakt) gilt im Code nicht als Freigabe.
- **Einrichtung (einmalig):** Notion-Integration „Tazkiyah Website“ (nur Lesen) anlegen, Seite „Wochenbericht – Ausarbeitung
  (Checkliste)“ mit ihr teilen, Schlüssel bei Vercel als `NOTION_TOKEN` eintragen (Production), neu deployen. Ohne
  `NOTION_TOKEN` läuft alles wie vorher (Freigabe von Hand). Optional `NOTION_WOCHENBERICHT_PAGE_ID`.
- **Test:** `/api/publish-weekly-report?dryRun=1` mit `CRON_SECRET` zeigt unter `notionImport`, was übernommen würde.
- KW 47 und KW 48 sind geprüft und warten auf „Freigabe“. KW 43–46 sind ungeprüft und werden nicht übernommen.
- Die Prüfseite (Redaktion) bleibt für Korrekturen, Zurückziehen und Freigabe von Hand.

---

## Web-Richtlinie (03.12.2026, Branch `richtlinie-umsetzung`, am 03.12.2026 auf `main` gemergt, Merge-Commit `06b7cb7`)

Umsetzung der Web-Richtlinie (Vorlesung BIS3051 Web Applications), Commit 0987f01:
- Sprunglink „Zum Inhalt springen“ (erster Tab-Stopp, `.skip-link`); Seiteninhalt steckt in `<div id="inhalt" tabIndex={-1}>`.
  Nach Seitenwechsel per Tastatur springt der Fokus dorthin (nur wenn vorher etwas außerhalb des Inhalts fokussiert war).
- Schriften selbst gehostet über `@fontsource/*` (Import in `src/main.jsx`, nur Lateinisch, nur benutzte Schnitte);
  der Google-Fonts-Import in `App.jsx` ist entfernt (erledigt Punkt 4 der Branch-Reihenfolge).
- Unbekannte `#/`-Adressen → `{ name: "notFound" }` → `NotFoundPage.jsx` (vorher still Startseite).
- Seitentitel je Seite (`PAGE_TITLES`/`pageTitle` in `App.jsx`), Meta-Beschreibung und Open Graph in `index.html`.
- Links mit `target="_blank"`: sichtbares ↗ und „(öffnet in neuem Tab)“ für Screenreader.
- Globale Regel für `prefers-reduced-motion`.
- Geprüft (03.12.2026): alle Tests (lib, screening, scripts, calendar) grün, Build ok, oxlint ohne neue Fehler
  (die 2 bestehenden Fehler gab es schon auf main). Im Testbrowser: Sprunglink ist erster Tab-Stopp, Seitentitel stimmen,
  `#/gibt-es-nicht` zeigt die neue Seite, Schriften laden lokal, 375 px ohne seitliches Scrollen.
- Farben: Kontrast aller Textfarben auf Papier/Fläche mind. 5,1 : 1, keine Änderung nötig. Gold `#B08A3E` bleibt nur für Linien (2,8 : 1).

**Stand:** gepusht und am 03.12.2026 auf `main` gemergt (`06b7cb7`), damit auf Vercel live.

**Offen**
- Impressum und Datenschutzerklärung (Kanzlei). In der Datenschutzerklärung: keine Schriften mehr von Google Fonts.
- Ladezeit: JS-Bundle ca. 1,2 MB → Code-Splitting, z. B. `src/data/stocks.js` erst bei Bedarf laden. Eigener Branch.
- Inhaltliche Punkte der Richtlinie (Personas, Ziele mit Zahlen, Hex-Werte in die Farbtabelle) ergänzt Amaal im Dokument
  „Tazkiyah – Web-Richtlinie“: https://claude.ai/artifact/Dyr9sWZ5hdhRad9RBoUb8Q

---

## Neuer Stand 18.10.2026 (geht allem Älteren vor)

### Ausrichtung
- Tazkiyah gibt zum Launch KEINE eigene Sharia-Einschätzung zu einzelnen Aktien ab.
- "Die Tazkiyah 30" sind ARCHIVIERT, nicht gelöscht: Code bleibt, ausgeblendet über
  Feature-Flag VITE_FEATURE_TAZKIYAH30 (Standard false); Daten bleiben in Supabase,
  öffentlicher Zugriff wird entzogen (supabase_archiv_tazkiyah30.sql mit Rückgängig-Abschnitt);
  Prüfunterlagen (review-work, manual_reviews) bleiben. Nach dem Launch ggf. wieder einschalten.
- Tiingo wird vorerst NICHT gebucht (nur für die Tazkiyah 30 nötig).
- Aktiensuche (#/aktien) und Detailseiten (#/aktie/TICKER) bleiben für ALLE Aktien des
  Universums (ca. 500 US-Titel mit deutschem Handelsplatz): Kurs (TradingView), Profil,
  Termine, SEC-Berichte. Ohne Halal-Status, ohne Badge "geprüft"/"Tazkiyah 30",
  ohne Knopf "Prüfung wünschen". Öffentlich erscheint nirgends "konform", "nicht konform"
  oder "nicht geprüft".
- Stattdessen "Hilfe zur Selbstprüfung" in der Akademie: Prüfanleitung nach AAOIFI SS 21
  (Kriterien, wo stehen die Zahlen im 10-K/10-Q, Verweis auf Standard-Nummern, keine langen
  Zitate aus dem Standard), Prüf-Rechner (Nutzer tragen Zahlen selbst ein, Ergebnis nur
  "unter/über Grenze"), Beispiele mit erfundener "Muster AG", kein Urteil über echte Firmen.
  Optional Link "Einschätzung bei Zoya ansehen" (nur Link, keine übernommenen Daten).
- Kein Übernehmen von Zoya-/Musaffa-Status (Nutzungsbedingungen/Lizenz).
- Hinweistext statt "Sharia-Prüfung nur für die Tazkiyah 30":
  "Tazkiyah gibt keine Sharia-Einschätzung zu einzelnen Aktien ab. Wie man selbst nach dem
  AAOIFI-Standard prüfen kann, erklären wir in der Akademie."

### Navigation
- Seitenleiste statt Menülinks oben (Desktop fest, einklappbar, Zustand im localStorage
  mit try/catch; Handy als ausklappbares Menü von links). Bereiche: Start · Aktiensuche ·
  Berichte (Wochenbericht, Blog) · Kalender · Akademie · Methodik · Kontakt; angemeldet
  zusätzlich Watchlist · Konto. "Die Tazkiyah 30" nur bei Feature-Flag true.
  Unfertige Bereiche sichtbar mit "folgt bald". Oben schmale Kopfleiste: Logo, Suchfeld,
  Anmelden/Konto. Design B2.

### Design
- Designrichtung B2 "Das Muster, hell": Papierton, Dunkelgrün, Gold; Cormorant Garamond
  (Überschriften) + Source Sans 3 (Text); Spitzbogen, Rosettenmuster, Fries,
  Manuskript-Rahmen, achtzackiger Stern; keine runden Karten, keine Schatten.
- Schriften selbst hosten (nicht von Google Fonts laden).

### Branch-Reihenfolge
1. archiv-tazkiyah30 (von main; main enthält tazkiyah-30 vollständig) → Vorschau → Merge.
   Auf main erscheint der Status derzeit nur für die 30; die Aktiensuche zeigt keinen Status.
   Mit dem Archiv-Branch verschwindet er auch bei den 30.
2. seitenleiste (von archiv-tazkiyah30) → Vorschau → Merge
3. akademie-lernpfad (von seitenleiste) → Vorschau → Merge
4. Schriften selbst hosten (Cormorant Garamond, Source Sans 3, Source Serif 4, ggf. IBM Plex Mono;
   kommen derzeit noch von Google Fonts) – eigener kleiner Branch
Design B2 ist seit 16.10. auf allen Seiten auf main (8050ffe), kein eigener Schritt mehr.

### Akademie
- Aufbau nach dem freigegebenen Entwurf „Akademie – Entwurf“ (Claude Design, 18.10.2026), Branch
  `akademie-lernpfad` (von `seitenleiste`), gepusht, nicht gemergt. Planung der Inhalte in Notion „Akademie – Lernpfad“.
- Drei Stufen, 25 Lektionen (`src/data/lernpfad.js`, Titel und Sätze wörtlich): 1 Grundlagen (1.1–1.7),
  2 Einsteigen (2.1–2.10), 3 Fortgeschritten (3.1–3.8); 11 Lektionen mit „Islamischem Blick“.
- **Alle Lektionen sind kostenlos.** Bezahlte Inhalte (Phase 2, einmalige Kurse) kommen später getrennt davon.
- **Launch: 15 Lektionen** = Stufe 1 (1.1–1.7), 2.1–2.3, 2.7, 3.1–3.4. Die übrigen stehen als „folgt“.
- **Texte:** je Lektion `content/lernen/<slug>.md` (Lektion 1.3 → `1-3.md`), Vorlage `content/lernen/_vorlage.md`.
  Eine Lektion ist online, sobald die Datei im Repository ist (nach Commit und Deployment). Kopfangaben:
  `aktualisiert` (Pflicht), `lesezeit`, `inhalt` („Auf dieser Seite“ auch bei kurzen Lektionen, sonst ab ca. 1.200
  Wörtern), `abschluss` (nur letzte Lektion einer Stufe). Feste Abschnitte `## Kurz erklärt`, `## Erklärung`,
  `## Islamischer Blick`, `## Häufige Fehler`, `## Merke`, `## Quiz`, `## Quellen`; im Text `### `
  Zwischenüberschrift, `:::beispiel … :::` mit Rechentabelle (Ergebniszeile: erste Zelle **fett**),
  `[[Begriff]]` bzw. `[[Begriff|Text]]` für das Glossar. Quiz: `### Frage: …`, `- [ ]`/`- [x]` (genau eine
  richtig), `> Erklärung: …`. Test `src/lib/lessons.test.js` prüft jede Datei (Pflichtabschnitte Kurz erklärt,
  Erklärung, Merke, gültiges Quiz) und warnt bei unbekannten Glossar-Begriffen. Kein HTML, Links nur
  https/mailto/intern.
- **Seiten:** Übersicht `#/lernen` (Weiter, wo du warst · Wo stehst du? · Stufen · Weitere Fragen, Reiter
  „Broker-Vergleich“ ausgeblendet, Code bleibt), Sprung `#/lernen?stufe=n`, Glossar `#/lernen?glossar=Begriff`,
  Lektion `#/lernen/<slug>` (nicht online → Übersicht). Glossar-Daten in `src/data/glossar.js` (ein Datensatz
  für Reiter und Lektionstext). „… erklären wir in der Akademie“ (Aktienseite, Aktiensuche, Methodik) führt
  über `AKADEMIE_PRUEFEN_LINK` auf 3.3, sobald `3-3.md` existiert, sonst auf `#/lernen`.
- **Entwurfsmodus:** `VITE_AKADEMIE_ENTWURF = true` (nur lokal oder in der Vorschau, nie in Production): alle 25
  Lektionen öffnebar, fehlende Abschnitte als graue Platzhalter, Beispiel-Quiz. Online sind weiter nur echte Dateien.
- **Fortschritt nur im Browser:** localStorage `tazkiyah-akademie-gelesen` (Liste gelesener Lektionen) und
  `tazkiyah-akademie-zuletzt` (zuletzt geöffnete). „Gelesen“, sobald der Abschluss-Kasten sichtbar wird. Nichts
  geht an Supabase. Ohne Speicher (privates Fenster) einfach ohne Fortschritt.
  **Für die Datenschutzerklärung vormerken:** lokale Speicherung des Lesefortschritts (und der eingeklappten
  Seitenleiste) im Browser, keine Übermittlung, löschbar über die Browserdaten.
- Geprüft (lokal, 18.10.2026, mit Entwurfsmodus und zwei vorübergehenden Testdateien 1-3/1-7, danach gelöscht):
  1280/768/375 px ohne seitliches Scrollen; Glossar mit Tastatur und Esc; Quiz; gelesen und „Weiter, wo du warst“
  nach Neuladen; „Stufe 1 abgeschlossen“ → 2.1; privates Fenster (Speicher gesperrt) ohne Fehler; Kontrast der
  verwendeten Farbpaare mind. 5,1 : 1. Ohne Entwurfsmodus: nicht vorhandene Lektionen leiten auf `#/lernen`.
- **Offen:** Einleitung der Übersicht ([Platzhalter]); Lektionstexte; Zielgruppe der Kurse (Phase 2);
  Broker-Vergleich neu oder entfernen; Blogbeiträge verweisen mit `lektion: 1.3` auf eine Lektion.

### Wochenbericht
- Entwurf entsteht samstags 6:54 Uhr per geplanter Claude-Aufgabe in Notion
  (unter "Wochenbericht – Ausarbeitung (Checkliste)"); keine KI-API, keine API-Kosten.
- Format: "Das Wichtigste in drei Sätzen", Fließtext mit Zwischenüberschriften (ca. 1.600–
  2.000 Wörter), kurzer Kasten "Einordnung für muslimische Anleger", Quellen, Hinweis.
  Nur Rückblick, kein Ausblick. Kein Halal-Status für Unternehmen. Islamisches
  Finanzwesen nur, wenn belegt und relevant.
- Amaal prüft Sa/So, gibt frei; Veröffentlichung montags 12 Uhr.
- Gebaut und auf main (96df55d): interne Prüfseite (Admin), Freigabe, Veröffentlichung
  montags 12:00. Adresse je Ausgabe: #/berichte/wochenbericht/2026-kw43.
  Korrekturen werden sichtbar markiert: Nach einer Änderung an einer veröffentlichten Ausgabe
  setzt die Datenbank korrigiert_am, die Ausgabe zeigt „Korrigiert am …“ (geprüft 18.10.2026).
  Alter Wochenbericht-Generator ist entfernt.
- Mail/Newsletter erst nach dem Launch (braucht eigene Domain + Double-Opt-in).
- Blog: Bereich unter "Berichte" neben dem Wochenbericht.

### Launch in zwei Phasen
- Phase 1 (Ziel Ende November 2026): ohne Gewerbe, keine Einnahmen (keine Werbung,
  Affiliate-Links, Spenden, Bezahlinhalte). Voraussetzungen: Impressum (Name von Amaal,
  Anschrift über Impressum-Adressdienst/c/o mit Zustellungsvollmacht, E-Mail-Adresse,
  Verantwortliche nach § 18 Abs. 2 MStV), Datenschutzerklärung (Konten, Kontaktformular,
  Akademie-Fragen, Resend, Supabase, Vercel, TradingView Zwei-Klick, ggf. cookielose
  Statistik, USA-Übermittlung), Nutzungsbedingungen für Konten, Funktion "Konto löschen",
  Haftungshinweis, AVV mit Supabase/Vercel/Resend, eigene Domain + Postfach, Auth-Mails
  über eigenen SMTP (Resend), Sicherheitsblock (2FA, Backups mit Wiederherstellungstest,
  RLS-Prüfung, Test-/Live-Datenbank trennen, Uptime-Monitor, Dependabot, Repo privat),
  anwaltliche Kurzprüfung (MAR, Impressum, Kursangaben/MSCI-Lizenz).
  Rechtstexte über IT-Recht Kanzlei (Paket "Datenschutz").
- Phase 2: Gewerbe oder freiberuflich (Finanzamt), Monetarisierung (eher einmalig bezahlte
  Kurse), AGB, Widerrufsbelehrung, Kündigungsbutton bei Abos, Stripe, Rechnungen.
  Erst dann Code für Bezahlung.

---

## 0. Aktueller Stand und nächster Schritt (15.10.2026)

### Navigation / Seitenleiste (17.10.2026, überarbeitet 18.10.2026)

Erste Fassung 17.10.2026 (Branch `seitenleiste`, mit `akademie-lernpfad` in `main` gemergt, `de0187a`). **Überarbeitet am 18.10.2026** nach dem freigegebenen Entwurf „Seitenleiste A überarbeitet“ (Claude Design), weiter im Branch `seitenleiste` (vorher auf den Stand von `main` gebracht), über `ruhiger` **am 06.11.2026 auf `main` gemergt (Merge-Commit `a5097b9`)**. **Auf dem Desktop gibt es keine Kopfleiste mehr; Suche und Konto stehen in der Leiste.**

- **Desktop (ab 1024 px):** feste Leiste links (`src/components/Sidebar.jsx`, `SidebarDesktop`), 272 px, volle Höhe, Fläche `--green-deep` mit Rosettenmuster in Hellgold (Deckkraft 0,07 seit 18.10.2026, vorher 0,14; `RosetteOverlay` mit neuer Option `color`). Eckig, ohne Schatten. Von oben: StarMark in Hellgold und „Tazkiyah“ (Cormorant Garamond 34 px, Link zur Startseite) · Suchfeld (44 px, „Aktie suchen, z. B. Apple“, springt zu `#/aktien?suche=…`, `<label>` für Screenreader) · goldener Fries (`Frieze` mit `color="var(--gold-line)"`) · Menüpunkte in Gruppen · Kontobereich · Fußzeile der Leiste („Einklappen“ links, „Keine Anlageberatung“ rechts).
- **Gruppen** (Kicker 12 px, Versalien, Hellgold): „Entdecken“: Start · Aktiensuche · Berichte (aufklappbar: Wochenbericht, Blog) · Kalender (· Die Tazkiyah 30, nur mit `VITE_FEATURE_TAZKIYAH30 = true`). „Verstehen“: Akademie · Methodik · Kontakt. Punkte 17 px, mind. 46 px hoch, Text `--on-green-soft`, beim Darüberfahren heller.
- **Aktiv:** Fläche `--paper`, Text `--green-deep`, halbfett, kleiner gefüllter Goldstern links, `aria-current="page"`. Bei aufgeklappten Berichten trägt der Unterpunkt die volle Markierung, „Berichte“ ist nur halbfett. Die Gruppe klappt auf, sobald man in Berichten ist.
- **„folgt bald“:** Blog und Kalender sind sichtbar, aber nicht klickbar (`SOON_KEYS` in `Sidebar.jsx`; zum Freischalten den Schlüssel entfernen); rechts kleine Hellgold-Versalien. Über die Adresse, den Umschalter „Wochenbericht | Blog“ auf der Seite Berichte und die Startseite sind beide weiter erreichbar.
- **Kontobereich (unten):** Abgemeldet ein Kasten mit doppeltem Rahmen („Dein Konto“, Satz zur Watchlist, Knopf „Anmelden“, Link „Neu hier? Konto erstellen“). Beide öffnen den bestehenden Dialog, „Konto erstellen“ gleich im Modus Registrierung (`AuthPanel` mit neuer Option `initialMode`). Angemeldet „Für dich“: Watchlist mit Anzahl (Hellgold-Marke), für Admins Redaktion; darunter „Mein Konto“ mit Initiale im hellgoldenen Quadrat und gekürzter E-Mail-Adresse. Der Klick öffnet nach oben das bisherige Kontomenü (Profil, Einstellungen, Sicherheit, Datenschutz, bei Admins Redaktion, Abmelden; schließt mit Esc und Klick daneben). Der frühere Punkt „Konto“ entfällt.
- **Eingeklappt (72 px):** Rosette bleibt; nur StarMark, Zeichen der Punkte (Hellgold, aktiver Punkt auf Papierfläche), Lupe (klappt die Leiste aus und setzt den Fokus ins Suchfeld), Personen-Zeichen bzw. Initiale, Ausklapp-Pfeil. Die Bezeichnungen stehen als Tooltip am Zeichen und bleiben für Screenreader lesbar. Der Zustand steht weiter im localStorage unter `tazkiyah-seitenleiste-eingeklappt` („1“/„0“). Lesen und Schreiben laufen in try/catch; ohne Speicher startet die Leiste ausgeklappt.
- **Handy/Tablet (unter 1024 px):** schmale Leiste oben (`SiteHeader.jsx`, nur noch unter 1024 px): 56 px, `--paper`, Linie `--border`. Darin Menüknopf, StarMark + „Tazkiyah“ und rechts das Personen-Zeichen (abgemeldet → Anmelde-Dialog, angemeldet → Kontomenü nach unten). Das Menü von links (`NavDrawer`, `role="dialog"`) sieht aus wie die Desktop-Leiste: Grün, Rosette, Suche oben, Gruppen, Kontobereich unten, Knopf „Menü schließen“ oben rechts. Das Verhalten ist unverändert: Fokusfalle, Esc, Klick auf den Hintergrund oder einen Link, Seitenwechsel; der Fokus springt auf den Menüknopf zurück, die Seite dahinter scrollt nicht mit.
- **Barrierefreiheit:** Texte auf Grün mind. 4,5 : 1: Hellgold `#E7CF95` 10,1 : 1 und `--on-green-soft` 10,4 : 1 auf `#14352A`, Platzhalter `--on-green-placeholder` ca. 6,4 : 1 auf der Suchfläche. Der Fokusrahmen ist auf Grün Hellgold (Klasse `on-green`). Neue Tokens in `:root`: `--green-darker`, `--on-green-placeholder`, `--gold-light-55`, `--gold-light-35`, `--paper-8`, `--paper-7`.
- **Unverändert:** Fußzeile der Seite, Seiten und Adressen, Einträge des Kontomenüs.
- **Geprüft (lokal, 18.10.2026):**
  - Desktop 1280 px aus- und eingeklappt (272/72 px), Zustand im Speicher, Lupe klappt aus und setzt den Fokus.
  - Suche „micro“ → 5 Treffer.
  - „Anmelden“ und „Konto erstellen“ öffnen den Dialog im richtigen Modus.
  - Tastatur durch die ganze Leiste, Fokusrahmen Hellgold.
  - Handy 375 px und Tablet 768 px ohne seitliches Scrollen; Menü schließt mit Esc, Link, Suche und Seitenwechsel.
  - Angemeldete Ansicht (Watchlist 4, Redaktion, Initiale, „Mein Konto“) mit Test-Sitzung gerendert, das Kontomenü nach oben nur im Code geprüft.
- **Offen:** Blog und Kalender freischalten, sobald fertig (`SOON_KEYS`). **Beim Freischalten des Kalenders (Entscheidung 18.10.2026):** eigene Adresse `#/kalender` anlegen (`hashRoute.js`: Route und `routes.kalender()`, mit Test) und in der Seitenleiste sowie im zweiten Link „Kalender“ unter „Dranbleiben“ (`StartPage.jsx`) statt `page: "calendar"` verwenden. Klären, ob der Umschalter auf der Seite Berichte den Blog bis dahin auch als „folgt bald“ zeigen soll. Bei niedrigen Fenstern (unter ca. 760 px Höhe) scrollen die Menüpunkte, der Kontobereich bleibt unten stehen.

### Grün nur in der Leiste und in kleinen Kästen (18.10.2026)

Branch `ruhiger` (von `seitenleiste`, enthält dessen Überarbeitung), **am 06.11.2026 auf `main` gemergt (Merge-Commit `a5097b9`)**. Entwurf „Startseite ruhiger“ (Claude Design, 18.10.2026): weniger Dunkelgrün auf einmal. Nur die Darstellung ist geändert.
- **Regel:** Große dunkelgrüne Flächen mit Rosette gibt es im Inhalt nicht mehr über die volle Breite. Grün bleiben die Seitenleiste, das Handy-Menü und kleine Kästen (z. B. „Wo stehst du?“, Glossar-Erklärung, „Stufe abgeschlossen“, Einordnung im Wochenbericht, Abo-Kasten). Einziger großer grüner Blickfang ist der Bogen „Wochenbericht“ im Aufmacher der Startseite.
- **Seitenleiste und Handy-Menü:** Rosette mit Deckkraft 0,07 statt 0,14, nur noch als leichte Struktur zu sehen.
- **Startseite, „Drei Wege durch Tazkiyah“:**
  - Fläche hell (`--surface`, ohne Muster); oben eine feine Linie `--border` und der goldene Fries, unten nur die Linie.
  - Überschrift und Titel in `--green-deep`, unter der Überschrift `StarRule`.
  - Nummern im achtzackigen Stern (`OctaStarNumber`, Linie `--gold`, Ziffer `--gold-soft`), Texte in `--text-soft`.
  - Je Weg ein Hauptlink und darunter höchstens ein zweiter, kleinerer Link (`--text-soft`, 15 px, ohne Pfeil): Lernen nur „Zur Akademie →“ (`#/lernen`). Selbst prüfen „So prüfst du selbst →“ (`AKADEMIE_PRUEFEN_LINK`, solange 3.3 nicht online ist `#/lernen`), darunter „Aktie nachschlagen“ (`#/aktien`). Dranbleiben „Zum Wochenbericht →“, darunter „Kalender“, aber erst, wenn `kalender` nicht mehr in `SOON_KEYS` steht (jetzt exportiert aus `Sidebar.jsx`); bis dahin ohne zweiten Link. Methodik entfällt im Band; sie steht in der Seitenleiste und wird aus Lektion 3.3 verlinkt.
- **Durchgesehen, keine weitere große Fläche über die volle Breite mit Rosette:**
  - Fußzeile: grün über die volle Breite, aber ohne Rosette, unverändert.
  - Redaktion: schmale grüne Leiste „Redaktion · intern“, ohne Rosette, nur intern.
  - Blog: Bildfläche des neuesten Beitrags mit Rosette, halb so breit im Rahmen; der Blog ist noch leer.
  - Wochenbericht: Abo-Kasten.
  - Anmelde-Dialog: linke Hälfte mit Bogen, eigener Vollbild-Dialog.
  - Alle übrigen grünen Stellen sind kleine Kästen oder Knöpfe.
- **Kontrast auf `--surface`:** `--green-deep` 12,6 : 1, `--text-soft` 9,0 : 1, `--primary` 7,6 : 1, `--gold-soft` 5,9 : 1. Geprüft bei 1280 px und 375 px ohne seitliches Scrollen.

### Archiv Tazkiyah 30 (17.10.2026)

**Entscheidung 17.10.2026:** Die Tazkiyah 30 werden zum Launch **archiviert, nicht gelöscht**. Tazkiyah gibt zum Launch **keine eigene Sharia-Einschätzung zu einzelnen Aktien** ab. Aktiensuche und Aktienseiten für alle Aktien des Universums bleiben öffentlich, ohne Halal-Status. Branch `archiv-tazkiyah30` (von `main`, das `tazkiyah-30` vollständig enthält), gepusht, **nicht gemergt**.

**Schalter:** `VITE_FEATURE_TAZKIYAH30` (`src/lib/features.js`). Standard: aus. Nur der Wert `true` schaltet ein. Wirkt nach dem nächsten Deployment, gilt für Website und `api/fundamentals.js`.

**Bei ausgeschaltetem Schalter ausgeblendet:**
- Seite „Tazkiyah 30“: `#/tazkiyah-30` und `#/screener` leiten auf `#/aktien` um. Menüpunkt in Kopfleiste und Handy-Menü entfernt, ebenso der Kasten „Die Tazkiyah 30“ und der Link auf der Startseite (Weg „Selbst prüfen“ ohne „30 Beispiele“).
- Halal-Status überall: Aktienseiten zeigen für alle Titel (auch die 30) nur die Seite ohne Status (`StockInfoPage`). Ergebnis, Prüfungen und Verlauf werden nicht geladen. Die Detailseite mit Status (`ScreeningDetailWithStatus` in `ScreeningDetail.jsx`) bleibt im Code. Keine Markierung „Tazkiyah 30“ in Aktiensuche, Kalender und Watchlist; Filter „Nur Tazkiyah 30“ im Kalender ausgeblendet; Sektor-Übersicht nicht erreichbar.
- Knopf „Prüfung wünschen“ und Link „Zu den Tazkiyah 30“ auf der Aktienseite. Der Hinweis lautet jetzt: „Tazkiyah gibt keine Sharia-Einschätzung zu einzelnen Aktien ab. Wie man selbst nach dem AAOIFI-Standard prüfen kann, erklären wir in der Akademie.“ (Link „Akademie“ → `#/lernen`; gleicher Satz in der Aktiensuche und auf der Methodik-Seite).
- Abfragen: Die Website fragt `screening_current`, `tazkiyah30` und `screening_status_changes` nicht mehr ab (`src/lib/screeningData.js`). Liste und Aktienseiten kommen aus `securities` und `company_calendar`. Im Browser geprüft: Es werden nur `securities`, `company_calendar` und `weekly_reports` abgefragt.
- Alter Endpunkt `api/fundamentals.js` (öffentlich, lieferte „KONFORM“/„NICHT KONFORM“ für jedes Symbol, von der Website nicht genutzt): antwortet mit 404.

**Bereinigte Texte (Fundstellen der Prüfung vom 17.10.2026; bei eingeschaltetem Schalter erscheinen die bisherigen Fassungen):**
- Methodik `#/methodik`: Einleitung ohne „Tazkiyah prüft die Tazkiyah 30“, Kasten „Wir prüfen nur die Tazkiyah 30“ durch den Hinweis ersetzt, Statuslegende entfernt. Den Absatz „Das Ergebnis ist einer von drei Status …“ und den Watchlist-Hinweis ersetzt ein neutraler Absatz. Bei Grenzwerten, ETFs, Produkten und „Daten und ihre Grenzen“ steht „erfüllt die Kriterien nicht“ bzw. „bleibt offen“ statt „nicht konform“/„nicht geprüft“.
- Methodik- und Erklärseiten-Texte aus der Prüflogik (`parameters.js`, `explanations.js`, `industryRules.js`, 17 Sätze, u. a. A2, B3, G1–G4, Leasing, Segmente): Die Prüflogik bleibt unverändert. Die Anzeige ersetzt die Sätze wortgenau über `src/lib/neutralWording.js`. Test `neutralWording.test.js` prüft alle Texte und schlägt bei neuen Status-Wörtern an.
- Akademie `#/lernen`: Glossar ohne „Konform“, „Nicht konform“, „Nicht geprüft“. „Halal“, „Portfolio“, „Verschuldungsquote“, „Anleihe“, „Blue Chip“ und „Sukuk“ neutral formuliert. Häufige Fragen (Tech-Aktien, „bisher konforme Aktie“, Anleihen), Einstieg Schritt 2, 3 und 5, Broker-Vergleich („Kontoführung ohne Zinsen“), Reiter Methodik und Vertiefen ebenfalls neutral.
- Watchlist: Hinweis ohne Halal-Status; Karten ohne Status („Kurs, Termine und Berichte auf der Aktienseite.“).
- Rechtlicher Hinweis (Startseite, Methodik 2): `LEGAL_NOTICE_TEXT_ARCHIV` in `src/components/screening/legalNoticeText.js`, ohne „Die Tazkiyah 30 zeigen …“ und ohne „Einstufung ‚konform‘“, aus dem bisherigen Wortlaut abgeleitet. **Vor dem Launch mit zur Anwaltsprüfung.**
- Portfolio-Seite (nicht verlinkt): ohne „Status je Position“.
- Wochenbericht: Punkt 3 der Checkliste lautet jetzt „Keine Sharia-Einschätzung zu einzelnen Aktien (kein ‚konform‘, kein Abschnitt zu den Tazkiyah 30)“. Die Vorlage KW 42 hat noch einen Abschnitt „## Aus den Tazkiyah 30“; der darf nicht erscheinen.
- Meta-Tags (`index.html`): nur „Tazkiyah“, nichts zu ändern. Öffentliche API-Antworten: `api/fundamentals.js` (siehe oben) und die Datenbank (siehe SQL). Alle übrigen Endpunkte sind durch `CRON_SECRET` geschützt oder liefern keinen Status.
- Geprüft (lokal, 17.10.2026, Schalter aus): ohne Treffer für „konform“, „nicht geprüft“, „Halal-Status“, „Tazkiyah 30“, „Prüfung wünschen“: Startseite, Aktiensuche, NVDA, AAPL, JNJ, Methodik, Methodik 2, Akademie mit allen Reitern und aufgeklappten Fragen, Erklärseiten A2/B1/B3/G1/G2, Wochenbericht, Blog, Kontakt, Watchlist, Kalender. Eingeschaltet (`true`) erscheinen Seite, Menüpunkt und Status wieder.
- Bewusst unverändert: interne Redaktion, Code-Kommentare, `src/data/tazkiyah30.js`, `Tazkiyah30Page.jsx` und alle Komponenten und Daten der 30. Die Vorbelegung `#/kontakt?thema=pruefung` funktioniert noch, ist aber nirgends mehr verlinkt.

**SQL `supabase_archiv_tazkiyah30.sql` (die Nutzerin führt sie aus, ERST NACH dem Merge auf `main` und dem Production-Deployment; der bisherige Stand liest `screening_current` für die Aktiensuche und zeigt sonst „Die Aktien konnten nicht geladen werden“):**
- Entzieht `anon` und `authenticated` jedes Recht auf `screening_current` und `tazkiyah30`. Zusätzlich auf `screening_runs` (Spalten `status`/`public_result`; `screening_current` ist security_invoker und liest diese Tabelle) und `screening_status_changes` sowie das Leserecht auf `user_notifications`, weil der Status sonst über die Daten-API lesbar bliebe.
- Keine neue öffentliche View nötig: Aktiensuche und Aktienseiten brauchen nur `securities` (Name, Ticker, Art, US-Börse, aktiv) und `company_calendar`. ISIN und Handelsplätze werden öffentlich nicht angezeigt.
- Unverändert: Cron/Service-Role (auch Lesen von `tazkiyah30` für den Kalender-Cron), `screening_current_internal`, `manual_reviews_due`, Trigger, `is_tazkiyah30()`, alle Policies. Gelöscht wird nichts.
- Kontrollabfrage am Ende von Abschnitt 1: alle `anon_…`/`auth_…` = false, `service_…` und `…_bleibt_oeffentlich` = true. Abschnitt 2 „Rückgängig machen“ ist auskommentiert (läuft beim Ausführen der Datei nicht mit). Getestet mit PGlite (`src/screening/archivTazkiyah30.test.js`, auch der Abschnitt „Rückgängig machen“).

**Wieder einschalten:**
1. In Vercel `VITE_FEATURE_TAZKIYAH30` = `true` setzen (Production bzw. Preview), Redeploy.
2. Im SQL Editor Abschnitt 2 von `supabase_archiv_tazkiyah30.sql` ausführen (Zeilen ohne „-- “), danach die Kontrollabfrage aus Abschnitt 1 erneut ausführen (dann alle `anon_…`/`auth_…` = true).
3. Rechtlichen Hinweis (`LEGAL_NOTICE_TEXT_TAZKIYAH30`) und Methodik-Texte prüfen; sie erscheinen automatisch wieder in der bisherigen Fassung.

**Offen (17.10.2026):**
1. Vorschau prüfen, dann Merge auf `main` (auf Anweisung), dann `supabase_archiv_tazkiyah30.sql` ausführen.
2. In Vercel nichts setzen, solange die 30 archiviert bleiben (fehlende Variable = aus).
3. Rechtlicher Hinweis (Archiv-Fassung) und Hinweissatz auf der Aktienseite mit zur Anwaltsprüfung.
4. Abschnitt „Positionierung & Wettbewerb“ (16.10.) setzt auf die Tazkiyah 30 als Lücke („Konkrete, belegte Prüfungen“); mit dem Archiv neu einordnen.
5. Akademie verspricht „wie man selbst prüft“; die Lektionen 7 und 8 des Lernpfads (Kriterien, Selbst prüfen) haben noch keinen Inhalt.
6. Wochenbericht-Vorlage: Abschnitt „Aus den Tazkiyah 30“ und den Satz zur Neuprüfung aus der geplanten Aufgabe (Entwurf samstags) streichen.

### Wochenbericht (16.10.)

**Grundsatz:** Ohne Freigabe der Nutzerin erscheint nie etwas. Keine Anbindung an eine KI-API, kein automatischer Generator (der alte Generator `api/generate-weekly-report.js` ist entfernt). Branch `wochenbericht` (von `main`), am 16.10.2026 auf `main` gemergt (Merge-Commit `96df55d`).

**Ablauf**
1. **Samstag:** Eine geplante Aufgabe in Claude schreibt den Entwurf in Notion (Aufbau, Ton und Länge wie `wochenbericht-vorlage-kw42.md`, offene Stellen als [eckige Klammern]).
2. **Einfügen:** Prüfseite `#/redaktion/wochenbericht` → „Neuer Entwurf“ → kompletten Entwurf einfügen → „Aufteilen und prüfen“. Aufteilung (`src/lib/weeklyDraft.js`): `# Titel`; Zeile darunter → KW und Zeitraum (sonst aus der KW berechnet, mit Hinweis); „## Das Wichtigste in drei Sätzen“; alle weiteren `##`-Abschnitte → Fließtext; „> **Einordnung für muslimische Anleger**“ (auch als `##`-Abschnitt oder `:::einordnung`) → Einordnung; „## Quellen“ (nummeriert, Links erkannt); „## Mail-Kurzfassung“ (eine Zeile „Betreff: …“ ist der Betreff). Alles vor dem Titel (Hinweiskasten, Regeln, offene Stellen) und der Standard-Hinweis werden nicht übernommen, aber angezeigt. Was nicht erkannt wird, bleibt im Fließtext. Vor dem Speichern ist alles korrigierbar. Mit der echten Vorlage KW 42 getestet (8 Abschnitte, 11 Quellen, 12 Lücken, keine Warnung).
3. **Prüfen** (`#/redaktion/wochenbericht/<id>`, Design nach `tazkiyah-design-b2-pruefseite.html`): Tabs Bearbeiten | Vorschau Website (Desktop und Handy, Handy als 390 px breites iframe) | Vorschau Mail. Rechts: „Erscheint Montag, TT.MM., 12:00“, „Lücken im Text“ (alle [eckigen Klammern] außer Markdown-Links, Klick springt zur Stelle und markiert sie), Checkliste mit den 11 Punkten aus `wochenbericht-checkliste.md` (je Ausgabe gespeichert), Änderungsprotokoll.
4. **Freigabe:** „Freigeben für Montag 12:00“ erst aktiv bei 0 Lücken, allen 11 Haken und ohne ungespeicherte Änderungen. Jede Änderung nach der Freigabe (auch an der Checkliste) setzt automatisch zurück auf Entwurf.
5. **Montag 12:00 (Europe/Berlin):** Der Cron `api/publish-weekly-report.js` (montags 10:00 und 11:00 UTC als zwei Einträge in `vercel.json`, mit `CRON_SECRET`; stündlich lehnte Vercel am 16.10.2026 ab) setzt freigegebene Ausgaben mit `erscheint_am <= jetzt` auf „veroeffentlicht“ und schickt eine Mail „Wochenbericht KW xx ist online“ mit Link an `REPORT_NOTIFY_EMAIL` (bei Fehler eine Mail mit der Fehlermeldung). Sommer-/Winterzeit steckt in `erscheint_am` (timestamptz, Montag nach dem Berichtszeitraum, 12:00 Berlin), nicht in einer festen UTC-Stunde. Manuell: `?dryRun=1`.
6. **Danach:** „Korrektur speichern“ (öffentlich „Korrigiert am …“) oder „Zurückziehen“ (Grund ist Pflicht, danach nicht mehr öffentlich).

**Regeln für jede Ausgabe** (aus der Vorlage): Titel → drei Sätze → Fließtext mit Zwischenüberschriften → Einordnung → nummerierte Quellen → Hinweis. Nur Rückblick auf die vergangene Woche (Mo–Fr), kein Ausblick. Fließtext, keine Stichpunkte; Zahlen mit Einheit, Währung, Zeitraum. Primärquellen bevorzugen, Nachrichten nur umformuliert und verlinkt. Keine Kauf-/Verkaufsformulierungen, Kursziele, Rankings, Prognosen, kein „Top“. Tazkiyah 30 nur mit Fakten, Satz zur Neuprüfung. Unsicheres als [Platzhalter]. Unterzeichnet „Die Redaktion“. Der Hinweis („keine Anlageberatung … keine Fatwa“) steht fest unter jeder Ausgabe (`REPORT_NOTICE` in `src/lib/weeklyReport.js`).

**Tabellen** (`supabase_wochenbericht.sql`, von der Nutzerin auszuführen):
- `weekly_reports`: id, jahr, kw (eindeutig je Jahr und KW), zeitraum_von, zeitraum_bis, titel, drei_saetze, body_md, einordnung, quellen (jsonb: nr, titel, url), mail_kurzfassung, checkliste (jsonb „1“–„11“), status (`entwurf` | `freigegeben` | `veroeffentlicht` | `zurueckgezogen`), erscheint_am, erstellt_am, geaendert_am, freigegeben_am, veroeffentlicht_am, korrigiert_am, zurueckgezogen_am, zurueckgezogen_grund. Die bisherige Tabelle (altes Format) wird beim Ausführen in `weekly_reports_alt` umbenannt, nicht gelöscht.
- `weekly_report_versions`: jede Speicherung als ganzer Inhalt (wann, wer, Status) = Änderungsprotokoll.
- `admins` (user_id) + Funktion `is_admin()`. Eigenes Konto per SQL eintragen (Zeile in der Datei, E-Mail-Adresse einsetzen).
- RLS: öffentlich nur `status = 'veroeffentlicht'`; Entwürfe, Versionen nur `is_admin()`; `admins` für niemanden lesbar. Trigger erzwingen: Freigabe nur ohne Lücken und mit 11 Haken; Änderung nach Freigabe → Entwurf; „veroeffentlicht“ nur durch Cron/Service-Role (oder SQL Editor); Korrektur setzt korrigiert_am; Zurückziehen nur mit Grund; veröffentlichte Ausgaben nicht zurück in den Entwurf. Getestet mit PGlite (`src/lib/wochenberichtSql.test.js`).

**Öffentlich:** `#/berichte/wochenbericht` (aktuelle Ausgabe + frühere mit Jahresfilter, Abo-Feld nur Optik), je Ausgabe `#/berichte/wochenbericht/2026-kw42` (`WochenberichtArticle.jsx`: Markdown, Einordnung, Quellen, Hinweis, „Korrigiert am …“). Startseite: neueste veröffentlichte Ausgabe im Aufmacher, sonst „Die erste Ausgabe erscheint in Kürze.“ Keine Aufbewahrungsfrist mehr (früher 6 Monate), alle veröffentlichten Ausgaben bleiben abrufbar.

**Newsletter:** vorbereitet (`buildNewsletterMail`), Schalter `NEWSLETTER_ENABLED` (Standard aus). Solange aus: keine Mails an Abonnenten, keine E-Mail-Adressen speichern (Domain, Double-Opt-in, Datenschutzerklärung fehlen).

**Offen (16.10.2026):**
1. `supabase_wochenbericht.sql` im SQL Editor ausführen, danach eigenes Konto als Admin eintragen (Schritt 5 der Datei) und die Kontrollabfrage prüfen.
2. In Vercel `REPORT_NOTIFY_EMAIL` setzen (tazkiyahinvest@gmail.com; nicht im Code, weil das Repository öffentlich ist), Redeploy.
3. Tests in der Vercel-Vorschau mit dem Admin-Konto: Vorlage KW 42 über „Entwurf einfügen“ einspielen und Aufteilung prüfen; Freigabe gesperrt bei Lücken; Änderung nach Freigabe setzt zurück; ohne Anmeldung keine Entwürfe sichtbar; Cron mit Erscheinungszeit in der Vergangenheit (Zeile am Ende der SQL-Datei, Aufruf mit `CRON_SECRET`). **Achtung:** Vorschau und Website nutzen dieselbe Datenbank; eine Test-Veröffentlichung ist sofort öffentlich, danach „Zurückziehen“.
4. ~~Cron stündlich~~ erledigt 16.10.2026: Das Deployment mit `0 * * * 1` schlug fehl (Tarif erlaubt nur tägliche Crons), umgestellt auf zwei Montagstermine 10:00 und 11:00 UTC (deckt Sommer- und Winterzeit, da `erscheint_am` entscheidet; im Hobby-Tarif kann Vercel den Aufruf innerhalb der Stunde verzögern, Erscheinen also zwischen 12:00 und ca. 13:00).
5. Resend-Absender `onboarding@resend.dev` stellt nur an die Adresse des Resend-Kontos zu. Ist das nicht tazkiyahinvest@gmail.com, kommt die Mail „ist online“ erst nach Bestätigung der eigenen Domain an.
6. Handy-Vorschau der Prüfseite ist eine Annäherung (iframe 390 px); Punkt 11 der Checkliste am echten Handy prüfen.
7. „Stand: [Datum, Uhrzeit]“ aus der Vorlage entfällt; die Website zeigt „Veröffentlicht am …“ und ggf. „Korrigiert am …“.
8. `weekly_reports_alt` (alte Tabelle) nach Prüfung selbst löschen.
9. Menüpunkt „Blog“ der Prüfseiten-Vorlage nicht umgesetzt (Blogbeiträge sind Markdown-Dateien im Repository).
10. Newsletter: erst nach eigener Domain, Double-Opt-in und Datenschutzerklärung; dann Empfängertabelle, Abmeldelink und Versand hinter `NEWSLETTER_ENABLED` bauen.
11. Die geplante Aufgabe in Claude (Entwurf samstags nach Notion) richtet die Nutzerin selbst ein; Aufbau nach `wochenbericht-vorlage-kw42.md`.

**Umgebungsvariablen (Vercel):** vorhanden `VITE_SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `CRON_SECRET`, `RESEND_API_KEY`; neu `REPORT_NOTIFY_EMAIL` (Empfänger „ist online“; ohne sie geht die Mail an `QUESTIONS_NOTIFY_EMAIL`), optional `SITE_URL`, optional `NEWSLETTER_ENABLED`. Absender bleibt `onboarding@resend.dev`: Damit kann Resend nur an die Adresse des Resend-Kontos senden, bis die eigene Domain bestätigt ist.

### Neue Ausrichtung (16.10.)

**Überholt am 18.10.2026, siehe 'Neuer Stand 18.10.2026'**

**Entscheidung 16.10.2026:** Tazkiyah wird vom Prüfwerkzeug zum **Begleiter für Einsteiger**. Drei Säulen: **Lernen → Selbst prüfen → Dranbleiben.** Die Tazkiyah 30 sind ein Bereich unter mehreren, nicht mehr der Aufmacher. Keine Wörter wie „kaufen“, „Top“, keine Kursziele, keine Preise oder Abos auf der Seite.

- **Hauptmenü (Desktop und Handy), alle Punkte gleich gewichtet:** Lernen · Methodik · Tazkiyah 30 · Aktien · Berichte · Kalender. „Lernen“ führt zur Akademie mit dem Lernpfad (`#/lernen`). Das Aufklappmenü bei „Berichte“ (einziger Unterpunkt „PDF-Berichte“, dieselbe Seite) ist entfernt. Watchlist und Kontakt bleiben in der Fußzeile.
- **Neue Startseite:** Aufmacher „Halal investieren auf Deutsch“ / „Investieren verstehen. Schritt für Schritt.“ mit den Knöpfen „Mit den Grundlagen starten“ (→ `#/lernen`) und „Worauf du achten solltest“ (→ `#/methodik-2`), rechts die Karte „Aktueller Wochenbericht“ (neuester Eintrag in `weekly_reports` mit Inhalt; leere Einträge zählen nicht; sonst „Die erste Ausgabe folgt in Kürze.“). Darunter drei gleich große Blöcke Lernen / Selbst prüfen / Dranbleiben, unten der rechtliche Hinweis. Entfernt: Tazkiyah 30 als Aufmacher, Legende „Konform / Nicht konform“ (bleibt auf der Seite der Tazkiyah 30), Kachelliste „Was es bei Tazkiyah gibt“.
- **Methodik 2 zum Vergleich:** neue Seite `#/methodik-2` (`src/components/Methodik2Page.jsx`), Text wörtlich nach Vorgabe (vier Fragen als nummerierte Blöcke, „Wichtig“ als Hinweiskasten, Link „Ausführlich: Methodik im Detail“, rechtlicher Hinweis). Nicht im Hauptmenü. Die bestehende Methodik-Seite ist inhaltlich unverändert und hat oben einen temporären Hinweis „Entwurf: vereinfachte Fassung ansehen“ (im Code als TEMPORÄR markiert; entfernen, sobald entschieden ist, welche Fassung bleibt).
- **Lernpfad-Gerüst:** Akademie unter `#/lernen` mit Übersicht von 11 Lektionen als Karten (Nummer, Titel, ein Satz, Status „folgt“; Daten in `src/data/lernpfad.js`, Anzeige `src/components/LernpfadOverview.jsx`). Inhalte schreibt die Nutzerin später, die Karten sind bis dahin keine Links. Die bisherigen Akademie-Inhalte (Einstieg, Broker-Vergleich, Glossar, Methodik, Vertiefen) stehen unverändert darunter als „Weitere Fragen“, das Feld „Frage nicht gefunden?“ bleibt.
- **Wochenbericht breit:** Der Wochenbericht behandelt das Marktgeschehen allgemein; die Tazkiyah 30 erscheinen darin nur mit Fakten (z. B. Statusänderungen mit Datum und Grund), ohne Wertung oder Empfehlung.
- **Monetarisierung später über einmalige Kurse.** Kein Abo auf der Seite, keine Preise.
- Umsetzung auf Branch `neue-ausrichtung` (von `tazkiyah-30`), am 16.10.2026 auf `main` gemergt (Merge-Commit `d1acf2d`).
- **Offen (16.10.2026):**
  1. Rechtlicher Hinweis: `LegalNotice.jsx` ist für die Tazkiyah 30 formuliert („Die Tazkiyah 30 zeigen …“) und steht jetzt auch auf Startseite und Methodik 2. Allgemeiner Text kommt von der Nutzerin, vor dem Launch mit zur Anwaltsprüfung.
  2. Methodik 2 enthält wörtlich „Mit einer Aktie kaufst du …“ (erklärend, keine Aufforderung). Prüfen, ob umformulieren.
  3. Watchlist ist nur noch über die Fußzeile erreichbar (Kachelliste der alten Startseite entfernt).
  4. Akademie „Weitere Fragen“ enthält alte Platzhalter: Broker-Vergleich mit „Broker A/B/C“, Texte teils noch aus der Screener-Zeit. Bei den Lernpfad-Inhalten mit überarbeiten.
  5. ~~Demo-Berichte auf der Seite Berichte~~ erledigt 16.10.2026 (Bereich Berichte neu, siehe unten): Die Demo-Berichte und der Kasten „grenzwertig“ sind entfernt.
  6. Lektionen sind ohne Inhalt keine Links; sobald Texte da sind, je Lektion eine eigene Adresse (z. B. `#/lernen/1`) und Status „folgt“ entfernen.
  7. Entwurfs-Hinweis auf der Methodik-Seite (TEMPORÄR) entfernen, sobald entschieden ist, welche Fassung bleibt.
  8. Kontoseiten (Profil, Sicherheit, Einstellungen, Datenschutz): in Design B2 umgestellt und von der Nutzerin geprüft (16.10.2026); sie überarbeitet sie später selbst im Detail.
- **Entschieden 16.10.2026:** Der Wochenbericht erscheint **montags** (so steht es auf der Seite Berichte; die Startseite nennt keinen Wochentag, das „samstags“ aus der B2-Vorlage ist nicht übernommen).
- **Design B2 „Das Muster, hell“** am 16.10.2026 auf `main` gemergt (Merge-Commit `8050ffe`), Details in Abschnitt 5.

**Bereich „Berichte“ in Design B2 (Branch `berichte`, am 16.10.2026 auf `main` gemergt, Merge-Commit `9898757`)** nach den Vorlagen `tazkiyah-design-b2-wochenbericht.html`, `…-blog.html`, `…-blogartikel.html`:
- **Adressen:** Menüpunkt „Berichte“ → `#/berichte/wochenbericht` (auch `#/berichte`), eine Ausgabe `#/berichte/wochenbericht/<Datum>`, Blog `#/berichte/blog`, Beitrag `#/berichte/blog/<slug>`. Oben auf beiden Seiten der Umschalter „Wochenbericht | Blog“ (`src/components/berichte/BerichteHeader.jsx`).
- **Wochenbericht** (`WochenberichtPage.jsx`; seit dem Branch `wochenbericht` neues Datenmodell, siehe „Wochenbericht (16.10.)“): aktuelle Ausgabe im Manuskript-Rahmen (KW nach ISO 8601, Datum, Lesezeit aus der Wortzahl, „Das Wichtigste in drei Sätzen“ = `tldr`, Inhaltsverzeichnis), daneben das Abo-Feld, darunter „Frühere Ausgaben“ mit Jahresfilter (erscheint ab zwei Jahren) und „Alle Ausgaben anzeigen“ (ab 8). Eine Ausgabe als eigene Seite mit „Vorherige/Nächste Ausgabe“. Leere Einträge (ohne `tldr`) zählen nicht, Aufbewahrung weiter 6 Monate. Ohne Ausgabe: „Die erste Ausgabe erscheint in Kürze.“ Die Demo-Berichte sind entfernt.
- **Abschnitte** richten sich nach den heutigen Spalten: Die Woche an den Märkten (`indices`), Makro und Politik (`makro_politik`), Aktien im Fokus (`aktien_fokus`), Nächste Woche (`ausblick`); nur Abschnitte mit Inhalt erscheinen. Das Inhaltsverzeichnis der Vorlage (sechs Teile, u. a. „Thema der Woche“, „Kurz notiert“, „Aus der Tazkiyah 30“, „Nachgereicht“) und ein eigenes „Thema der Woche“ brauchen neue Spalten, sobald der Generator neu gebaut wird (bis dahin ist der Titel `week_label`).
- **Abo-Feld nur Optik:** Feld und Knopf sind deaktiviert („Abo folgt in Kürze“), es wird nichts gespeichert oder gesendet. Erst nach eigener Domain, Double-Opt-in und Datenschutzerklärung anschließen.
- **Blog** (`BlogPage.jsx`): Themenfilter (Alle, Märkte & Wirtschaft, Islamisches Finanzwesen, Erklärt), neuester Beitrag groß, darunter weitere. Ohne Beiträge ein Leer-Zustand mit Links zu Lernpfad und Wochenbericht.
- **Blogbeitrag** (`BlogArticle.jsx`): Aufbau wie Vorlage; Lesespalte max. 680 px in Source Serif 4 (neu geladen, nur für Blogtexte), großer Anfangsbuchstabe, Kästen „Kurz erklärt“ und „Einordnung für muslimische Anleger“, Zitat, nummerierte Quellen mit Sprungverweisen, „Zuletzt aktualisiert“, „Passt dazu · Lernpfad“ (Lektion aus `lektion`, Link auf `#/lernen`, bis die Lektionen eigene Adressen haben), „Nächster Beitrag“ (nächstälterer), „Keine Anlageberatung, keine Fatwa“.
- **Beiträge schreiben:** Markdown-Datei `content/blog/<slug>.md` anlegen, Vorlage mit allen Möglichkeiten: `content/blog/_vorlage.md` (Dateien mit „_“ erscheinen nicht). Kopfangaben `titel`, `untertitel`, `datum`, `aktualisiert`, `thema`, `lesezeit` (optional, sonst 200 Wörter je Minute), `lektion`, `quellen`. Ohne `titel` oder `datum` erscheint der Beitrag nicht. Kein Redaktionssystem: Die Dateien werden beim Bauen eingelesen (`src/lib/blogPosts.js`), ein neuer Beitrag erscheint also nach Commit und Deployment. Der Text wird nie als HTML eingefügt; Links nur auf https, mailto oder Seiten der Website (`src/lib/blog.js`, Tests in `blog.test.js`).
- **Startseite:** Leiste „Aus dem Blog“ unter dem Aufmacher mit den letzten 3 Beiträgen, ausgeblendet ohne Beiträge. „Zum Bericht“ in der Wochenbericht-Karte führt jetzt auf die Ausgabe.
- **Geprüft (lokal, 16.10.2026):** mit vorübergehenden Testdaten (drei Ausgaben, zwei Beiträge, danach wieder entfernt) auf Desktop und 390 px: kein seitliches Scrollen, Kontrast aller Texte mind. 4,5 : 1 bzw. 3 : 1 ab 24 px.

### Neue Ausrichtung (15.10.2026)

**Überholt am 18.10.2026, siehe 'Neuer Stand 18.10.2026'**

**Kurzfassung:** Tazkiyah ist kein Halal-Screener für ca. 500 Titel mehr, sondern **„Die Tazkiyah 30“**: eine feste, kostenlose Liste von 30 Aktien, die dauerhaft bei 30 bleibt. Neuprüfung nach jedem Quartalsbericht (4× im Jahr), Statusänderungen erscheinen im Wochenbericht. Ältere Planungen zu großen A2/B3-Paketen und zum großen Lauf sind unten als „entfällt“ markiert.

- **Start-30:** NVDA, MU, QCOM, TXN, ADI, AMAT, LRCX, KLAC, ANET, AMD, CRM, META, PLTR, ADBE, SNPS, FTNT, WDAY, LLY, JNJ, PFE, AMGN, GILD, REGN, VRTX, BMY, SYK, BSX, EW, SHW, ITW. Auswahl nach Verbreitung bei deutschen Anlegern und ausreichender Datenlage, nicht nach Ertragsaussichten. Alle bei deutschen Brokern handelbar.
- **Prüfstand 15.10.2026:** A2/B3 bei 26 der 30 fertig; offen: AMD, META, PLTR, ADBE (ein Paket). Endergebnis bisher: konform NVDA, JNJ; nicht konform CRM (C1), PFE. Für die übrigen fehlen Kursdaten (Tiingo) und teils Zinserträge (u. a. TXN, LLY, REGN, ITW).
- **Aktiensuche für alle Aktien OHNE Halal-Status:** Kurse/Chart über TradingView, Unternehmensprofil, Termine (Kalender), Berichte. Hinweis „Sharia-Prüfung nur für die Tazkiyah 30“, Knopf „Prüfung wünschen“. Aktien aus der Liste nur mit Link „in den Tazkiyah 30“.
- **Keine Bezahl-Abos,** keine Pro-Version, keine Halal-Einstufung weiterer Aktien gegen Geld.
- **Rechtlicher Hinweis:** kurz sichtbar „Keine Anlageberatung, keine Fatwa“, voller Text aufklappbar unten auf Liste und Steckbrief (Text im Claude-Design-Entwurf „Tazkiyah 30 – Entwurf“). Keine Wörter wie „kaufen“, „Top“, keine Kursziele oder Rankings. Kein Hinweis auf eigene Bestände (Entscheidung 15.10.2026, bei der Anwaltsprüfung klären). Vor dem Launch kurze anwaltliche Prüfung.
- **Schwerpunkt nach dem Launch:** Wochenbericht, Kalender, Akademie.
- **Entfällt:** alle weiteren A2/B3-Pakete, großer Lauf, restliche ca. 430 Aktien, Free/Pro. APH/ZBH (B3, Zoya-Grund) für die 30 nicht mehr nötig. Paket 2 (45 Aktien, 15.10.2026) ist geprüft und eingetragen, wird aber nicht fortgesetzt; aus Paket 2 gehören nur MU, QCOM, ANET, SNPS, FTNT, WDAY, BSX, EW, SHW, ITW zu den 30.
- **Bis zum Launch:** (1) Tiingo Commercial buchen + Adapter, (2) Zinserträge nachtragen (`interestIncomeNotes`, braucht die 10-Q; Analyse vom 15.10.2026: FMP Free liefert Kurse nur für eine Beispielliste von Symbolen, Zinserträge fehlen in den SEC-Daten bei TXN, LLY u. a.), (3) Paket AMD/META/PLTR/ADBE, (4) Seite „Tazkiyah 30“ und Aktiensuche bauen, (5) bisherigen Screener auf die 30 begrenzen. **Code erst nach Freigabe durch die Nutzerin.**

### Positionierung & Wettbewerb (16.10.2026)

**Überholt am 18.10.2026, siehe 'Neuer Stand 18.10.2026'**

**Kernsatz:** „Halal investieren auf Deutsch, für deutsche Anleger: verständlich erklärt, sorgfältig belegt, unabhängig.“

**Wettbewerb in Deutschland**
- **Mizaan Invest** (mizaaninvest.com): Bildung nach AAOIFI, Kurse auf Warteliste, Gründer mit Gesicht und Abschlüssen. Keine Aktienliste, kein Kalender, keine Berichte.
- **Amanah** (amanah-invest.de): Ratgeber, Rechner, Kriterien-Checks, Gratis-Guide.

**Wettbewerb global:** Musaffa, Zoya, Mizaan-App, amana. Automatisierte Massenprüfung, Apps, Broker-Anbindung, Abos; nicht auf Deutschland zugeschnitten.

**Folgerung:** Mit Bildung allein fällt Tazkiyah nicht auf. Mit Gesichtern und Abschlüssen konkurrieren wir bewusst nicht (Tazkiyah bleibt anonym).

**Unsere Lücke (Leitlinie für alle Entscheidungen zu Inhalten und Funktionen)**
1. **Konkrete, belegte Prüfungen:** Tazkiyah 30 mit Fundstellen, Datum und Änderungsprotokoll. Andere bringen bei, wie man prüft; Tazkiyah zeigt, was bei echten Aktien herauskommt.
2. **Werkzeug statt nur Wissen:** Aktiensuche mit Unternehmensprofil, Terminen (HV, Quartalszahlen) und amtlichen Berichten auf Deutsch.
3. **Regelmäßigkeit:** Wochenbericht und Kalender als Grund, jede Woche wiederzukommen.
4. **Akademie:** kurz, kostenlos, immer an echten Fällen aus der Liste (z. B. „Warum Salesforce an C1 scheitert“, „Was in der Satzung von NVIDIA steht“). Lernen am Beispiel, kein Kurs-Curriculum.
5. **Vertrauen ohne Gesicht:** Quellen bei jeder Aussage, öffentliche Methodik, Änderungsprotokoll; später Bestätigung der Auslegungen durch eine gelehrte Person.

**Bewusst nicht:** Massenprüfung, Erweiterung der 30 gegen Bezahlung, App, Broker-Anbindung, Abo, Kaufempfehlungen/Rankings/Kursziele, Fatwa, Gesicht.

**Folge für die Umsetzung:** Vorrang haben das Änderungsprotokoll (öffentlich, mit Datum und Begründung) und Fundstellen je Aussage auf der Detailseite der 30. Akademie-Artikel verlinken auf die jeweilige Aktie der Liste.

**Umsetzung „Die Tazkiyah 30 + Aktiensuche“ (Branch `tazkiyah-30`, 15.10.2026, nicht auf `main`; Freigabe der Nutzerin für die Umsetzung, Merge erst nach Prüfung der Vercel-Vorschau)**
**Überholt am 18.10.2026, siehe 'Neuer Stand 18.10.2026'**
- **SQL `supabase_tazkiyah30.sql` (noch nicht ausgeführt, die Nutzerin führt es aus):** Tabelle `tazkiyah30` (ticker PK mit Verweis auf `securities.ticker`, sort_order, gruppe `beliebt`/`datenlage`, kurzbegruendung leer, aufgenommen_am), RLS, öffentlich nur lesen, mit den 30 Titeln befüllt (gruppe ist ein **Vorschlag**: beliebt = NVDA, MU, AMD, CRM, META, PLTR, ADBE, LLY, JNJ, PFE). Öffentlich nur noch die 30: View `screening_current` mit Join auf `tazkiyah30`; RLS von `screening_runs`, `screening_status_changes` und `user_notifications` auf `is_tazkiyah30(security_id)` beschränkt; ETFs damit nicht öffentlich. Cron und Wochenbericht (Service-Role) und `screening_current_internal` unverändert; `manual_reviews_due` liest jetzt die interne View. Zwei Kontrollabfragen am Ende (als anon: 30 Zeilen, nichts außerhalb der Liste). Getestet mit PGlite (`src/screening/tazkiyah30.test.js`). **Achtung:** `supabase_b1_b2_binaer.sql` und `supabase_schema_screening.sql` legen `screening_current` ohne Filter an; nach erneutem Ausführen `supabase_tazkiyah30.sql` wiederholen (Hinweis steht in beiden Dateien).
- **Website:** Seite „Die Tazkiyah 30“ (`#/tazkiyah-30`, `#/screener` führt dorthin; ersetzt den Screener): Karten nach Branche, nur Endergebnisse (konform / nicht konform), Zähler „x von 30 geprüft“, Filter Status und Auswahl, Kästen „Warum nur 30?“, „Weitere Aktien“, „So lesen Sie die Liste“, rechtlicher Hinweis kurz + eingeklappt. Aktiensuche (`#/aktien`, Navigation „Aktien“): alle aktiven Titel ohne Status. Aktienseite ohne Halal-Status für alle Titel außerhalb der 30 (TradingView-Chart, -Finanzdaten und -Unternehmensprofil nach Zustimmung, Platzhalter Kalender/Berichte, „Prüfung wünschen“ → Kontaktformular vorausgefüllt); Titel der 30 ohne Endergebnis zeigen dieselbe Seite mit „Prüfung noch nicht abgeschlossen“. Kopfzeile: Aktien, Tazkiyah 30, Berichte, Kalender, Akademie; Methodik, Watchlist und Kontakt in der Fußzeile. Status sonst nur für die 30 (Watchlist, Sektoren, Vergleich, Startseite). Zusätzlicher Filter im Browser auf die Liste, solange die SQL-Datei nicht ausgeführt ist (Rückfall-Liste `src/data/tazkiyah30.js`, muss mit der SQL-Datei übereinstimmen, Test prüft das).
- **Entscheidungen 15.10.2026 (nach der Umsetzung):** Gruppen bestätigt; Titel der 30 ohne Endergebnis zeigen nur „Prüfung noch nicht abgeschlossen“ (gewollt); Watchlist/Methodik in der Fußzeile, Portfolio nicht in der Navigation; **Vergleich ganz entfernt** (Seite, Route, Leiste, Kopfzeile); „Prüfung wünschen“ bleibt Thema „Sonstiges“ mit vorausgefülltem Text. `scripts/export-universum.mjs` und `scripts/sic-check.mjs` lesen jetzt `screening_current_internal` mit `SUPABASE_SERVICE_ROLE_KEY` (nur lokal in `.env.local` eintragen, nie mit `VITE_`-Präfix).
- **ISINs der 30:** 9 fehlten (ADI, AMAT, AMGN, ANET, BMY, BSX, CRM, VRTX, WDAY). `supabase_isin_tazkiyah30.sql` trägt sie nach (CUSIP aus der SEC-Liste „Official List of Section 13(f) Securities“ Q3 2026 + Prüfziffer; die 21 vorhandenen ISINs geprüft: Prüfziffer gültig, CUSIP in derselben Liste). Liste mit Ticker/Name/ISIN/bisherigen Handelsplätzen: `docs/tazkiyah30-isin.csv`. Deutsche Handelsplätze trägt die Nutzerin danach selbst ein (bisher leer bei 18 der 30).
- **Ausgeführt 15.10.2026 (abends, Nutzerin):** `supabase_tazkiyah30.sql` (öffentlich jetzt 30 Zeilen) und `supabase_isin_tazkiyah30.sql` (alle 30 mit ISIN). Handelsplätze per `node scripts/venues-refresh.mjs --write` sofort bei OpenFIGI abgefragt (neues Skript, unabhängig vom 90-Tage-Rhythmus des Crons; schreibt mit `SUPABASE_SERVICE_ROLE_KEY` aus `.env.local`): **30 von 30 mit deutschem Handelsplatz** (Xetra, Frankfurt, Stuttgart, München, Düsseldorf; PLTR und EW ohne Hannover, BSX ohne Hamburg und Hannover). Ursache der bisher leeren Felder: 8 Titel mit ISIN nie abgefragt (Cron noch nicht angekommen), 9 ohne ISIN. Die gespeicherten Ergebnisse tragen noch `in_universe = false` (21 Titel); der nächste Cron-Lauf rechnet neu, weil `securities.updated_at` jünger als der letzte Lauf ist. Tradegate seit 15.10.2026 ausgewertet: Abfrage mit MIC-Filter belegt XGAT → `TH` (NVDA, JNJ), ebenso XETR → GY, XFRA → GF, XMUN → GM; `TH: "Tradegate"` in `GERMAN_EXCH_CODES`. gettex (MIC MUNC) kennt OpenFIGI nicht („No identifier found“), wird nicht ausgewertet. In der Datenbank steht Tradegate erst nach erneutem `node scripts/venues-refresh.mjs --write` (bzw. nach 90 Tagen über den Cron).
- **Offen nach der Umsetzung:** Kurzbegründungen schreiben (`update public.tazkiyah30 set kurzbegruendung = '…' where ticker = '…'`); Handelsplätze der 30 eintragen; `scripts/review-to-sql.mjs` liest weiter mit dem öffentlichen Schlüssel (reicht, da nur noch die 30 geprüft werden).

**Termine und Berichte aus SEC EDGAR (Branch `tazkiyah-30`, 16.10.2026, am 16.10.2026 auf `main` gemergt, Merge-Commit `bc4c32e`)**
- Alle Titel behalten ihre Aktienseite (ohne Halal-Status). Neu je Aktie: die letzten 8 Berichte (10-K „Geschäftsbericht“, 10-Q „Quartalsbericht“, 8-K „Unternehmensmeldung“ mit Inhalt nach Item, z. B. „· Quartalszahlen“) mit direktem Link zu EDGAR; Hauptversammlung aus der aktuellsten DEF 14A (deren reportDate ist meist das Versammlungsdatum, sonst Datum aus dem Text; 8-K Item 5.07 bestätigt eine vergangene HV → „letzte HV“); nächste Quartalszahlen aus dem Vorjahresmuster (8-K Item 2.02 mit Pressemitteilung 9.01 + 364 Tage; ohne Vorjahr, z. B. neue Holding XOM oder Abspaltungen, letzte Veröffentlichung + 91 Tage), gekennzeichnet „voraussichtlich“; „bestätigt“, wenn eine 8-K (Item 7.01/8.01) den Termin ankündigt (Beispiel LH: 28.10.2026). Nur SEC EDGAR, keine lizenzpflichtigen Quellen.
- Code: `src/calendar/secCalendar.js` (Auswertung), `src/calendar/updateCalendar.js` (Abruf, Reihenfolge: Tazkiyah 30 zuerst, dann die am längsten nicht abgerufenen), Cron `api/update-calendar.js` täglich 04:00 UTC (80 Titel je Lauf), lokales Skript `node scripts/calendar-refresh.mjs --all` (alle ca. 500 Titel, ca. 900 SEC-Abrufe, ca. 2 Minuten). Tabelle `company_calendar` (`supabase_company_calendar.sql`, öffentlich lesbar, keine Halal-Daten). Oberfläche: Abschnitt „Termine und Berichte“ auf Aktienseite und Detailseite der 30, Spalten „Nächste Zahlen“/„Berichte“ in der Aktiensuche, Kalenderseite neu (nächste 30 Tage, Filter „Nur Tazkiyah 30“; der frühere Demo-Kalender mit Beispielterminen und ICS-Export ist entfernt).
- Probelauf über alle 501 Aktien (16.10.2026, ohne Speichern): 0 Fehler, jede Aktie mit Termin für Quartalszahlen; ohne HV-Angabe nur BX, XOM, FDXF, HONA (keine DEF 14A unter der aktuellen SEC-Nummer).

**Festlegungen vom 15.10.2026 (Amaal Ibrahim; Auslegung, keine Fatwa; für die Gegenlesung durch eine gelehrte Person)**
1. **AXON (A1):** A1 von „Ausschluss“ (SIC 3480) auf „manuelle Prüfung“ umstellen: gemischtes Geschäft (TASER, Bodycams, Software); der Rüstungsausschluss in A1 gilt nur, wenn Waffen das Kerngeschäft sind. Nach der Zweckbindung (12.10.2026) zählen TASER-Umsätze in B3 als verboten (`weapons`), Bodycams und Software nicht. TASER GJ 2025: 913.883 Tsd. USD von 2.779.536 Tsd. USD Gesamtumsatz = 32,9 % (10-K GJ 2025, Item 7, Net sales by product line; TASER ist seit 2025 eine Produktlinie im Segment Connected Devices, kein eigenes Segment mehr). Entwurf `review-work/AXON/draft.json`: A2 pass, B3 unclear bis zu den Quartalsbeträgen (10-Q), dann voraussichtlich fail. Offen: Drohnenabwehr (Dedrone, in Platform Solutions, nicht getrennt ausgewiesen) nach Zweckbindung bewerten.
2. **G1 (ETF Look-through), Variante A bleibt:** Jede enthaltene Aktie muss konform sein. ISWD bleibt „nicht konform“ (Stand 15.10.2026: ADSK 0,16 % wegen C1, AXON 0,12 % wegen A1, DAL 0,05 % wegen B1; zusammen 0,33 % des Fondsgewichts). Variante B (Toleranzgrenze mit Reinigung auf Fondsebene) ist eine Frage für die gelehrte Person.
3. **C1 und Goodwill (für das Dokument an die gelehrte Person):** Goodwill zählt bei C1 nicht als realer Vermögenswert. Das führt bei Software-Unternehmen mit großen Übernahmen (z. B. Autodesk) häufig zu „nicht konform“.

**Festlegungen vom 15.10.2026, zweite Runde (Amaal Ibrahim; Auslegung, keine Fatwa; für die Gegenlesung durch eine gelehrte Person)**
1. ~~**Irische plc-Satzungen (A2):**~~ (ersetzt durch die dritte Runde) Darlehen „with or without interest“ nur an Konzerngesellschaften (Konzernfinanzierung) sind kein Geschäft mit Dritten → `pass` (ACN, ETN). Nennt die Satzung das Verleihen gegen Zinsen an beliebige Dritte als eigenen Gegenstand („separate and distinct object“) → `unclear` bis zur gelehrten Person (MDT).
2. **Zweckbindung bei Rüstung (B3):** Als verboten zählen nur Waffen und waffenspezifische Teile (Waffen, Munition, Raketen, Feuerleit- und Lenksysteme). Militärische Prüfgeräte, Flugzeugsysteme, Steckverbinder und andere allgemeine Teile zählen nicht → TER B3 `pass`; PH, ETN, AME, APH bleiben `pass`. APH zusammen mit ADI für die gelehrte Person vormerken („ordnance and missile systems“ als Anwendung von Steckverbindern).
3. **ACN (B3):** IT- und Beratungsleistungen für Banken und Versicherer sind allgemeine Dienstleistungen → `pass` bestätigt.

**Festlegung vom 15.10.2026, dritte Runde (Amaal Ibrahim; Auslegung, keine Fatwa; für die Gegenlesung durch eine gelehrte Person; ersetzt Nr. 1 der zweiten Runde zu irischen Satzungen)**
Nennt eine Satzung ein verbotenes Geschäft als eigenen Gegenstand („separate and distinct object“, „independent object or activity“, „as a pursuit in itself“) – Verleihen gegen Zinsen an Dritte, Finanzierungsgeschäft für Dritte („business of financing“), Derivate-, Währungs- oder Zinsgeschäfte mit eigener Gewinnabsicht –, ist A2 `unclear` bis zur gelehrten Person. Reine Konzernfinanzierung allein wäre `pass`, aber nur, wenn keine dieser Klauseln vorkommt. Paket 2: A2 `unclear` bei STE (3.17 „business of financing“, 3.14 „independent object“), LIN (3.14 „as a pursuit in itself“), ACN (3.26 „independent object“), ETN (3.31 „business of financing“, 3.30 „independent object“) und weiterhin MDT (3.18 „at interest“); B3 unverändert.

**Stand 12.10.2026 (abends): erstes A2/B3-Paket abgeschlossen**
**Überholt am 18.10.2026, siehe 'Neuer Stand 18.10.2026'**
- **Paket:** LLY, MRK, PFE, BMY, AMGN, GILD, REGN, VRTX, ABT, TMO, ISRG, SYK, AVGO, TXN, ADI, AMAT, NOW, CDNS, KLAC, LRCX (CRM wegen C1 = fail durch LRCX ersetzt). A2: 20 × pass. B3: 14 × pass, 6 × unclear (MRK Schweine-Tiermedizin; ABT, TMO, CDNS Finanzierungsleasing; ISRG, AVGO eigene Kundenfinanzierung).
- **Ablauf (für weitere Pakete beibehalten; gilt jetzt für das Paket AMD/META/PLTR/ADBE und die Quartalsprüfung der 30):** Entwürfe (Claude Code) → unabhängige Zweitprüfung durch Claude (Satzungen auf verbotene Zwecke, 10-K auf Kundenfinanzierung/Leasing/Rüstung, Segmentsummen gegen Gesamtumsatz) mit Prüfzettel (`review-work/pruefzettel-2026-10-12.md` und `review-work/Pruefzettel-A2-B3-2026-10-12.pdf`) → vollständige Gegenprüfung durch AMI (ca. 1–2 Min. je Aktie) → `confirmed: true`, `verification: "full"` → `review-to-sql.mjs --reviewer AMI` → `insert-reviews.sql` im SQL Editor ausgeführt (34 neue Zeilen, die 7 Pilot-Einträge nicht doppelt) → Neuberechnung `?limit=0`.
- **Ergebnis nach Neuberechnung:** konform weiterhin JNJ, NVDA. Die 20 Aktien bleiben „nicht geprüft“, bis B1/B2 Kurse haben (`pending.prices` = 328 am 12.10., ca. 99 je Tag → fertig ca. 15./16.10.); der Cron rechnet danach selbst neu. Den Neuabruf der 17 alten FMP-Titel erst starten, wenn `pending.prices` = 0.
- **Auffällig 1, Neuberechnung:** `?limit=0` brauchte zwei Aufrufe (der erste endete bei NDAQ wegen des Zeitlimits), meldete aber `stoppedEarly: false`. → offener Punkt (Rückmeldung korrigieren).
- **Auffällig 2, ETF ISWD:** steht seit dem 12.10. auf „nicht konform“ (vorher „nicht geprüft“), vermutlich G1 Look-through mit nun nicht konformen enthaltenen Titeln. → offener Punkt vor dem Launch.
- **Entfällt (Neue Ausrichtung 15.10.2026):** ~~**Entscheidung 12.10.2026, A2/B3-Umfang:** Alle A2/B3-Pakete (ca. 416 Aktien) werden vor dem Launch geprüft. Ab 13.10. Pakete mit ca. 40–50 Aktien, Ziel 1–2 Pakete pro Tag (Ablauf wie oben).~~
- **ETF ISWD als eigenes Thema (vor dem Launch):** auslösende Titel ermitteln; je Titel klären, ob Datenproblem oder strengere Auslegung als MSCI Islamic; Regel G1 (jede enthaltene Aktie muss konform sein vs. Toleranz bzw. Reinigung auf Fondsebene) als Auslegungsfrage für die gelehrte Person; auslösende Titel auf der ETF-Detailseite anzeigen.
- **Idee nach dem Launch, Bereich „Broker“:** welche Broker in Deutschland die meisten konformen Aktien und ETFs anbieten; neutral, ohne Provisionen und Affiliate-Links. Datenquelle offen.

**Festlegungen vom 12.10.2026 (Amaal Ibrahim; Auslegung, keine Fatwa; jeweils für die Gegenlesung durch eine gelehrte Person)**
1. **A2, allgemeine Befugnisse:** Allgemeine Befugnisse in der Satzung (z. B. Geld verleihen, auch mit „financial services“ als Beispiel) sind kein Ziel (objective) im Sinne von SS 21, 3/4/1 → `pass`. Nennt die Satzung das Verleihen gegen Zinsen ausdrücklich als Geschäftszweck → `fail`. (MRK, ABT, KLAC: pass.)
2. **Zweckbindung (Grundregel):** Umsatz mit Produkten speziell für einen verbotenen Zweck (z. B. Arzneimittel speziell für Schweine, Waffensteuerungen) zählt in B3 als verboten. Allgemein nutzbare Produkte (Halbleiter, Stahl, Software) zählen nicht, auch wenn Kunden sie teils für Verbotenes nutzen. Umstrittene Waffen (Streumunition, ABC-Waffen) → nicht konform.
3. **Obergrenzen-Regel (ersetzt den Hinweis „nicht eingeführt“ vom 04.10.2026):** Ist der genaue verbotene Betrag nicht ausgewiesen, zählt die kleinste veröffentlichte Position, in der er enthalten sein kann, vollständig als verboten. Liegen alle verbotenen Einnahmen damit unter 5 %, ist B3 bestanden, sonst `unclear`. Umsetzung erst, wenn `sec-fetch.mjs` die 10-Q holt (Beträge für das Jahr und vier Quartale nötig); bis dahin bleiben solche Fälle `unclear`.
4. **Leasing:** Mietleasing (Operating Lease) als Leasinggeber ist erlaubt (Ijarah). Beim Finanzierungsleasing (sales-type, direct financing) zählt der Zinsanteil als verboten; ohne ausgewiesenen Betrag `unclear` bzw. später Obergrenzen-Regel. (ABT, TMO, CDNS: unclear.)
5. **Tierarzneimittel für Schweine:** kein A1-Ausschluss; Umsätze mit Produkten speziell für Schweine zählen in B3 als verboten (Zweckbindung, Kategorie `pork`). MRK: B3 unclear (nur der Nutztier-Gesamtumsatz ist veröffentlicht). Gilt auch für ZTS.
6. **Bauteile für Luft- und Raumfahrt/Verteidigung** als einer von mehreren Endmärkten: kein Rüstungsgeschäft (Zweckbindung). ADI: B3 pass.
- **Erstes A2/B3-Paket (11.10.2026, 20 Aktien; am 12.10.2026 bestätigt und eingetragen, siehe „Stand 12.10.2026 (abends)“):** LLY MRK PFE BMY AMGN GILD REGN VRTX ABT TMO ISRG SYK AVGO TXN ADI AMAT NOW CDNS KLAC LRCX (CRM wegen C1 fail durch LRCX ersetzt). A2 20 × pass. B3 14 × pass, 6 × unclear (MRK Schweine-Produkte; ABT, TMO, CDNS Finanzierungsleasing; ISRG Kundenfinanzierung über Leasing; AVGO Finanzierungsmodelle für KI-Systeme). check-quotes alles OK, Kontrollbogen `review-work/kontrollbogen.md`.

**Neu am 11.10.2026 (Branch `b1-b2-binaer`, am 11.10.2026 auf `main` gemergt): B1/B2 öffentlich nur binär** (Lizenz FMP Free jetzt, Tiingo Commercial später; siehe „Neu am 08.10.2026“):
**Überholt am 18.10.2026, siehe 'Neuer Stand 18.10.2026'**
- **Oberfläche:** Detailseite zeigt bei B1/B2 je Periode nur „höchstens 30 %“ bzw. „über 30 %“ (bei „nicht geprüft“ den Grund), ohne Wert, Abstand und Balken, dazu „Wir zeigen nur, ob die Grenze eingehalten ist … Warum?“ und, wenn SEC-Daten vorliegen, „Schulden im 10-K vom … nachlesen“ (Link ins EDGAR-Archiv). Begründungszeile ohne B1/B2-Wert („Zinstragende Schulden über 30 %, Quartal 30.06.2026“). Sortierungen nach B1/B2 im Screener entfernt. Beispielkarte der Startseite binär. Erklärseiten B1/B2 und Methodik („Daten und ihre Grenzen“) mit kurzem Absatz zur Lizenz. Texte zentral in `format.js` (`BINARY_CRITERIA`, `binaryOutcome`). Vergleich, Watchlist, Portfolio und Berichte zeigten keine B1/B2-Werte.
- **Engine 1.7.0:** `dataBasis.annualFiling`/`quarterFiling` (Formular, Einreichungsdatum, Link), nur mit SEC-Daten. Der Cron rechnet nach dem Merge alle Titel aus gespeicherten Daten neu (0 Abrufe, nach dem Abrufen im selben Lauf, Rest am Folgetag).
- **Daten:** `supabase_b1_b2_binaer.sql`: Funktion `screening_public_result(result)` entfernt bei B1/B2 alles außer basis, periodEnd, label, limit, comparator, result, reason und Leasing-Angaben, in `headline.failed` den Wert, dazu `zakat.trading.priceAtPeriodEnd` und in `purification.periods` `prohibitedIncome`, `sharesOutstanding` und neu `ratePctOfPrice` (mit dem Betrag je Aktie ergäbe sich der Kurs). Ergebnis als berechnete Spalte `screening_runs.public_result` (generated … stored); `screening_current.result` = `public_result`; öffentlich auf `screening_runs` nur noch `public_result` statt `result` (auch der Verlauf bereinigt). Der Cron liest und schreibt unverändert (volle Werte in `result` und `screening_current_internal`). Schema-Datei angeglichen. Getestet mit PGlite (`src/screening/publicResult.test.js`: SQL-Datei, Schema zweimal, Rechte als Rolle `anon`).
- **Reihenfolge:** 1. Vorschau prüfen, 2. `b1-b2-binaer` auf `main` mergen, 3. danach bald `supabase_b1_b2_binaer.sql` im SQL Editor ausführen und die Kontrollzeile am Ende prüfen (`b1_b2_mit_wert` 0, `marktkap_oder_kurs` 0, `reinigung_in_prozent_vom_kurs` 0, `anon_liest_result` false, `anon_liest_public_result` true). Bis dahin sind die Werte über die Datenbank-Schnittstelle noch lesbar.
- **Gefunden, nicht geändert:** Die Vergleichsseite zeigt „Kurs (Beispielwert)“ aus `src/data/stocks.js` (alter FMP-Lauf); `stocks.js` enthält außerdem `eckdaten.marketCap` (wird nirgends angezeigt, liegt aber im ausgelieferten JavaScript). Vor dem Launch entfernen.

**Neu am 09.10.2026 (spät, Branch `kurs-nachholen`, auf `main` gemergt), nur Modus `sec_fmp`:**
- **FMP-Budget aufgebraucht stoppt den Lauf nicht mehr.** Ist das Tagesbudget (oder das FMP-Limit) erreicht, rechnet der Cron weitere Titel nur mit SEC-Daten (`createSecOnlyFallback` in `providers/secFmp.js`, 0 FMP-Abrufe): B1/B2 „nicht geprüft“, Kennzeichnung `kurs_noch_nicht_abgerufen` („Kurs noch nicht abgerufen, wird nachgeholt“), Vermerk in den Eingangsdaten, `inputs.pricesPending = true`.
- **Nachholen:** Sobald wieder Budget da ist, ruft der Cron Titel mit `pricesPending` zuerst ab (vor nie geprüften und älteren). Ohne Budget werden vorgemerkte Titel nicht erneut nur mit SEC abgerufen.
- Lauf-Zusammenfassung: `budgetExhausted` (Grund), `pricesPending` (Ticker dieses Laufs), `pending.prices` (wie viele Titel noch auf den Kurs warten). Engine 1.6.1. Im Modus `fmp` unverändert (leeres Budget stoppt wie bisher).
- **Erster Lauf mit `sec_fmp` (09.10.2026, 12:41–13:04, 15 Läufe):** 372 Titel mit SEC-Daten, 0 Fehler, 3 mit Kurs, 369 warten auf den Kurs (Nachholen ca. 99/Tag, fertig ca. 13.10.). Danach 390 Ergebnisse: konform 2 (JNJ, NVDA), nicht konform 47, nicht geprüft 341. 17 Titel noch mit FMP-Daten (erst nach dem Nachholen der Kurse neu abrufen, sonst fallen JNJ/NVDA vorübergehend auf „nicht geprüft“). 112 Aktien ohne Ergebnis: frühere FMP-402-Fehler mit 7 Tagen Wartezeit.
- **Fix danach (Branch `fehler-anbieterwechsel`):** Titel ohne Ergebnis, deren letzter Fehler vom früheren Anbieter stammt (z. B. „FMP income-statement 402“ unter `sec_fmp`), werden sofort neu versucht (`errorFromOtherSource`). `pending.fetch` zählt jetzt alle fälligen, nicht abgerufenen Titel (vorher 0, wenn die Zeit statt des Budgets begrenzte).
- WBD war nach der Universum-SQL noch aktiv; am 09.10.2026 per `update public.securities set active = false where ticker = 'WBD';` nachgeholt (erledigt). Inaktiv: EA, AVB, WBD.
- **Zweiter Durchgang (09.10.2026, 13:09–13:14, 3 Läufe, nach Deployment `ecf188e`):** Die 112 Titel mit früheren FMP-402-Fehlern wurden sofort abgerufen (56 + 56 + 0), 0 Fehler, „wartend“ zeigte korrekt 56 → 0.
- **Stand 09.10.2026, 13:15:** Alle 501 aktiven Titel haben ein Ergebnis (483 `sec_fmp`, 17 noch `fmp`, 1 ETF ISWD). Konform 2 (JNJ, NVDA), nicht konform 69, nicht geprüft 430. 480 Titel warten auf den Kurs (B1/B2 „nicht geprüft“).
- **Nächste Schritte:**
  1. Kurse holt der tägliche Cron (3:00 UTC) nach, ca. 99 Titel pro Tag, wartende zuerst → fertig ca. 14.10.2026. Nichts zu tun.
  2. Danach (ca. 14.10.) die 17 alten FMP-Titel einmal mit `sec_fmp` neu abrufen: `/api/run-screening?tickers=AAPL,ABBV,ADBE,AMD,AMZN,BA,BAC,C,CARR,CCL,COIN,COST,CSCO,JNJ,KO,MSFT,NVDA&force=1` (35 FMP-Abrufe; vorher nicht, sonst fallen JNJ/NVDA mangels Kurs vorübergehend auf „nicht geprüft“).
  3. „Nicht geprüft“ bleibt auch danach hoch, weil A2 und B3 (manuelle Prüfungen) bei fast allen Titeln fehlen.
- `SCREENING_FUNDAMENTALS_PROVIDER=sec_fmp` und `SEC_USER_AGENT` sind in Vercel (Production) gesetzt (seit 09.10.2026).

**Universum-Pflege per Excel (seit 09.10.2026):**
1. Export: `node scripts/export-universum.mjs` → `docs/universum-pruefung.xlsx` (holt SIC-Codes von der SEC und Ergebnisse aus Supabase, ca. 1,5 Minuten).
2. Bearbeiten: nur die gelben Spalten (Aktiv ja/nein; Neuer Ticker/Name/Börse; Behandlung abweichend mit Pflicht-Begründung). Legende im zweiten Blatt.
3. Import: `node scripts/import-universum.mjs` (im Projektordner) → `supabase_universum_<Datum>.sql` und `docs/universum-overrides-vorschlag.md`. Fehler (z. B. Abweichung ohne Begründung) mit Zeilennummer, dann wird nichts geschrieben.
4. SQL selbst im Supabase SQL Editor ausführen, Kontrollabfrage am Ende prüfen. Abweichende Behandlungen erst nach Freigabe in `MANUAL_OVERRIDES` (`industryRules.js`) übernehmen (Vorrang vor allen Regeln, nur bei SEC-Daten).
- **Stand 09.10.2026:** EA, WBD, AVB inaktiv (delistet bzw. übernommen); PSKY → SKYD (Skydance Corp, NYSE), EQR → VMRK (Vivmark Residential, NYSE). `MANUAL_OVERRIDES` leer. SQL: `supabase_universum_2026-10-09.sql` (Ausführung durch die Projektinhaberin).

**Neu am 09.10.2026 (abends, Branch `universum-und-cron-fixes`, auf `main` gemergt):**
- **Universum per Excel:** `node scripts/export-universum.mjs` → `docs/universum-pruefung.xlsx` (504 Zeilen inkl. ISWD; graue Info-Spalten: Ticker, Name, CIK, Börse, SIC, Gruppe, Behandlung, Grund, Ergebnis, Hinweis; gelbe Spalten: Aktiv, Neuer Ticker/Name/Börse, Behandlung abweichend, Begründung; Blatt „Legende“). Vorbelegt: AVB, EA inaktiv (delistet); PSKY → SKYD / Skydance Corp / NYSE; EQR → VMRK / Vivmark Residential / NYSE. WBD: am 06.10.2026 von Skydance übernommen, Abmeldung von der Börse bei der SEC noch nicht sichtbar (Hinweis in der Datei).
- **Zurück:** `node scripts/import-universum.mjs` → `supabase_universum_<Datum>.sql` (Spalte `securities.active`, inaktiv/aktiv, Umbenennungen inkl. `watchlist_items`) und `docs/universum-overrides-vorschlag.md` (Vorschlag `MANUAL_OVERRIDES`). Führt nichts aus; Abweichung ohne Begründung → Fehler mit Zeilennummer, dann wird nichts geschrieben. SQL selbst im Supabase SQL Editor ausführen.
- **Ticker als Schlüssel (geprüft):** Prüfungen, Verlauf, Statuswechsel, Reinigung, Holdings und Benachrichtigungen hängen an `securities.id`. Den Ticker speichern nur `watchlist_items` (im SQL mit umbenannt; auch der Benachrichtigungs-Trigger verbindet über den Ticker), die Gast-Watchlist im Browser (nicht erreichbar), alte Links `#/aktie/<Ticker>`, `src/data/stocks.js` (Platzhalter-Stammdaten), die Ticker-Listen in `industryRules.js` und `review-work/<Ticker>` (lokal).
- **Inaktive Titel:** Cron ruft `active = false` nicht mehr ab und rechnet sie nicht neu; die Website-Liste blendet sie aus (läuft auch, solange die Spalte noch fehlt).
- **Cron-Fixes (für `sec_fmp`, Anbieter bleibt `fmp`):** Zeitgrenze 10 s je Anfrage (SEC, FMP, OpenFIGI); je Titel höchstens bis 3 s vor Laufende, sonst übersprungen ohne Fehlereintrag (`deadlineSkipped`); `sec_fmp` läuft mit dem SEC-Profil weiter, wenn FMP kein Profil liefert (z. B. 402); Bilanz-Abgleich nur noch für Jahresabschluss und jüngstes Quartal. Gemessen: SEC ca. 5 statt 9 Abrufe je Titel, ca. 0,7 s je Titel (3 parallel) → ca. 50 Titel je Lauf mit `sec_fmp` (FMP-Budget erlaubt 99).

**Neu am 09.10.2026 (Branch `sic-zuordnung`, am 09.10.2026 auf `main` gemergt; Anbieter bleibt `fmp`):**
- **A1 über SIC-Codes für SEC-Daten.** Jede Gruppe in `src/screening/industryRules.js` hat zusätzlich `sicCodes` (Einzelcodes und Bereiche, mit der Behandlung der Gruppe), `reviewSicCodes` (immer manuelle Prüfung) und `interpretationSicCodes` (Kennzeichen „Auslegungsfrage“). Die Prüflogik exclude/review/b3_focus/allow bleibt gleich. Gilt nur bei `sec` und `sec_fmp` (dort ausdrücklich SIC statt FMP-Profil, damit beide Modi gleich prüfen). Im FMP-Modus ist alles wie bisher. Engine 1.6.0.
  - Ausschluss: Alkohol 2082/2084/2085/5180/5813/5921; Tabak 2100–2141, 5194; Riba: Banken 6021–6099, Kreditgeber 6111–6163, Versicherer 6311–6399 (inkl. 6324), Makler 6411; Waffen/Munition 3480–3489, 3795. C2: 6770 Blank Checks → C2 nicht bestanden.
  - Manuelle Prüfung: Luft- und Raumfahrt, Schiffbau, Lenkflugkörper, Militärelektronik 3720–3728, 3730–3732, 3760–3769, 3812 (defense); Film/TV 4833, 4841, 7812–7841; Fleischverarbeitung 2011–2015 (pork); 6199, 6719, 6799 (riba: Kreditgeber/Kartenaussteller → Ausschluss, sonst B3). A3: 5094 Edelmetall-Großhandel → A3 manuell.
  - Über B3: 6200–6289 und Zahlungsnetzwerke laut `PAYMENT_NETWORK_TICKERS` (V, MA, PYPL, FISV, FIS, GPN, CPAY; alle unter SIC 7389) → financial_other; Lebensmittel und Getränke 2000–2099 außer Alkohol (auch 2080/2086), Restaurants 5800–5812, Hotels 7011, 5411, 5311, 5331, 5912, Immobilien 6500–6553, REITs 6798 → consumer_realestate; Musik 2741, 3652, 7929.
  - Erlaubt: alle übrigen Codes, ausdrücklich Pharma 2834/2836. Fehlt der SIC-Code: A1 „nicht geprüft“ („SIC-Code fehlt“).
  - Codes, die nicht in der aktuellen SEC-Liste stehen (trotzdem aufgenommen, falls ältere Einträge sie tragen): 2084, 2085, 5813, 5921, 5194, 3795, 6719, 7929; in Bereichen fehlen einzelne Codes ohnehin.
- **Festlegungen vom 09.10.2026** (als `decision` an den Gruppen, Methodik-Seite „Unsere Festlegung“, jeweils Auslegungsfrage):
  - riba: Krankenversicherer und Versicherungsmakler werden wie Versicherer behandelt und ausgeschlossen. Makler versichern nicht selbst, ihr Geschäft ist aber die Vermittlung konventioneller Versicherungen.
  - financial_other: Zahlungsnetzwerke (z. B. Visa, Mastercard, PayPal) werden nicht pauschal ausgeschlossen. Ihr Kerngeschäft sind Transaktionsgebühren. Zinserträge und Kreditanteile werden über die Segmentprüfung (B3) erfasst.
  - defense: Luft- und Raumfahrt, Schiffbau und Militärelektronik werden manuell geprüft, weil zivile und militärische Tätigkeit gemischt sind. Ausgeschlossen wird, wenn Rüstung das Kerngeschäft ist.
- **Stichworte jetzt im 10-K:** Die SEC liefert keine Unternehmensbeschreibung. Die A1-Stichworte (Schweinefleisch, Cannabis, Casino, Erwachsenenunterhaltung, Video Games, Musik, umstrittene Waffen …; `A1_TEXT_KEYWORDS`) laufen in `scripts/keyword-scan.mjs` und `sec-fetch.mjs` mit (Abschnitt „A1-Hinweise“ in `keyword-hits.md`). Jeder A1-Treffer wird in der A2/B3-Prüfung bewertet; betrifft er das Kerngeschäft, A1 manuell prüfen (`manual_reviews` A1). Casino-Hotels (7011) fallen über B3 auf. Briefing ergänzt (`docs/BRIEFING-A2-B3.md`).
- **Festlegungen vom 09.10.2026, zweite Runde (Ticker-Listen):** Grundsatz: Ticker-Listen sind manuelle Festlegungen mit Datum und Begründung, keine Stichwort-Automatik. Ist das Kerngeschäft eindeutig verboten, wird in A1 ausgeschlossen, auch wenn B3 den Titel ebenfalls erfassen würde. Die Listen gelten nur bei `sec`/`sec_fmp` (`TICKER_LISTS` in `industryRules.js`), eine Prüf- oder B3-Liste hebt nie einen SIC-Ausschluss auf. Gruppen tragen jetzt `decisions` (Liste) statt `decision`.
  1. `ALCOHOL_TICKERS` STZ, BF-B → alcohol, Ausschluss (Alkohol ist Kerngeschäft, SS 21, 2/1; stehen bei der SEC unter 2080 wie Coca-Cola). Weitere Getränke-Titel unter 2080/2086 im Universum: KO, PEP, KDP, MNST, alle ohne Alkohol als Kerngeschäft.
  2. `PAYMENT_NETWORK_TICKERS` V, MA, PYPL, FISV, FIS, GPN, CPAY, XYZ (Block neu) → financial_other, B3. Briefing: eigene Kreditprodukte (Cash App Borrow, Afterpay, PayPal Credit, Tankkarten-Kredite) ausdrücklich prüfen; Zinsen, Kreditgebühren, Verzugsgebühren verboten; ohne Beträge B3 unclear.
  3. Freizeit SIC 7900–7999 → film_streaming_games, manuelle Prüfung (Label jetzt „Film, Serien, Streaming, Games, Freizeit und Unterhaltung“); LYV zusätzlich Musik (`MUSIC_ALSO_TICKERS`, Kennzeichen B3-Schwerpunkt).
  4. `GAMES_TICKERS` EA, TTWO → film_streaming_games, manuelle Prüfung (EA auch ohne SIC-Code). Keine weiteren Spielefirmen im Universum.
  5. `CASINO_TICKERS` LVS, WYNN, MGM, CZR → gambling, Ausschluss (CZR derzeit nicht im Universum; keine weiteren Casino-Betreiber gefunden).
  6. `DEFENSE_REVIEW_TICKERS` GE, HWM → defense, manuelle Prüfung.
  7. `RIBA_TICKERS` GS, MS, SCHW, APO → riba, Ausschluss (Bank-Holdings mit Zinsgeschäft als Kerngeschäft bzw. Versicherungsanteil über Athene). Ergänzt am 09.10.2026 um AMP, RJF (Bank-Holding), KKR (Versicherer Global Atlantic), IBKR (Zinserträge über 50 % der Einnahmen). Regel (Methodik, „Unsere Festlegung“): Finanzdienstleister werden ausgeschlossen, wenn sie Bank-Holding-Gesellschaft sind, ein Versicherer einen wesentlichen Teil des Geschäfts ausmacht oder Zinserträge mehr als die Hälfte der Einnahmen ausmachen; sonst B3. HOOD bleibt B3, HAS bleibt erlaubt.
  8. Kreditauskunfteien SIC 7320 (EFX, MCO, SPGI): erlaubt, als Auslegungsfrage gekennzeichnet, „für die Gegenlesung durch eine gelehrte Person“.
  9. 5094 und 6770 unverändert.
- **Gegenprobe:** `node scripts/sic-check.mjs` → `docs/sic-check.md` (503 Aktien nach den Ticker-Listen: 63 Ausschluss, 31 manuelle Prüfung, 73 über B3, 333 erlaubt, 3 ohne SIC: AVB, EQR, PSKY nicht in der Ticker-Liste der SEC).

**Neu am 08.10.2026 (Branch `sec-adapter`, am 08.10.2026 auf `main` gemergt; SEC-Adapter noch nicht aktiv, Standard bleibt `fmp`):**
- **SEC-Adapter** für Bilanz- und Umsatzzahlen direkt von der SEC (EDGAR XBRL), ersetzt später FMP. Standard bleibt `fmp`; umschaltbar über `SCREENING_FUNDAMENTALS_PROVIDER`. Details: Abschnitt 1, „SEC-Adapter (08.10.2026)“. Offene Punkte dort.
- **Festlegungen vom 08.10.2026** (Details: Abschnitt 1, „Festlegungen 08.10.2026“): Zinserträge zweistufig (XBRL → Anhang aus der B3-Prüfung, nie ein Saldo); Bilanz-Abgleich für fehlende Posten; FMP-Null-Absicherung bei Zinserträgen; Rohdatenschutz (`supabase_protect_raw_inputs.sql` am 08.10.2026 ausgeführt). Engine 1.5.0.
- **Neuberechnung nach dem Merge (08.10.2026, `?limit=0` auf Production):** Engine 1.5.0, Anbieter weiter `fmp`, 0 FMP-Abrufe (vorher 193 von 200 an diesem Tag verbraucht). 13 Aktien und ISWD neu gerechnet, keine Fehler. Alle 14 Titel in `screening_current` tragen 1.5.0. Status unverändert: konform JNJ, NVDA; nicht konform BA, BAC, C, CCL; nicht geprüft AAPL, ABBV, ADBE, AMZN, CARR, KO, MSFT, ISWD. Durch die FMP-Null-Absicherung wechselte kein konformer Titel. Keine neuen Kennzeichnungen (FMP liefert sonstige Erträge und vollständige Bilanzposten; die neuen Regeln greifen erst bei fehlenden Werten oder mit `sec`). Öffentliche Ergebnisse ohne Rohwerte geprüft (kein Kurs zum Stichtag, keine verbotenen Einnahmen, keine Aktienzahl). `pending.fetch` = 397: so viele Titel warten noch auf FMP-Daten (Engpass FMP Free).
- **Nächster Schritt SEC (offen):** Umschalten mit `SCREENING_FUNDAMENTALS_PROVIDER=sec` und `SEC_USER_AGENT` in Vercel (Production). Folge: B1/B2 „nicht geprüft“, bis die Kursquelle geklärt ist (Tiingo-Rückfrage vom 08.10.2026).
- **SQL auszuführen vor dem Merge von `sec-adapter`:** `supabase_manual_reviews_interest_notes.sql` (neue Spalte; der Cron läuft auch ohne sie). `supabase_protect_raw_inputs.sql` wurde am 08.10.2026 ausgeführt (vor dem Merge; der Cron auf `main` brach deshalb kurz mit „column screening_current.inputs does not exist“ ab). Mit dem Merge von `sec-adapter` liest der Cron die interne View `screening_current_internal`.

**Neu am 08.10.2026:**
**Überholt am 18.10.2026, siehe 'Neuer Stand 18.10.2026'**
- **Tiingo-Antwort:** Der 50-$-Commercial-Tarif ist nur für interne Nutzung, keine öffentliche Anzeige. Auch Marktkapitalisierung und Quoten mit Marktkapitalisierung im Nenner (B1, B2) gelten als Kursanzeige (rückrechenbar). Öffentliche Anzeige nur mit Startup-Redistribution-Lizenz 250 $/Monat (<5 Vollzeitkräfte), Pflicht-Hinweis „Data powered by Tiingo.com“ mit Link.
- **Geplanter Mittelweg** (von Tiingo am 09.10.2026 schriftlich bestätigt, siehe nächster Punkt): 50-$-Tarif intern, bei B1/B2 nur „unter/über 30 %“ ohne Wert und ohne Abstand zum Grenzwert anzeigen; Kurs, Chart und Marktkapitalisierung nur über TradingView-Widgets; Methodik-Seite erklärt, warum kein genauer Wert steht, mit Link auf den 10-K. B3, C1, Reinigung und Zakat sind nicht betroffen (nur SEC-Daten). Wechsel auf 250 $, sobald Einnahmen das tragen.
- **Tiingo-Antwort auf die Rückfrage (09.10.2026):** Im Commercial-Tarif (50 $/Monat oder 499 $/Jahr) ist öffentlich nur „unter/über 30 %“ bzw. konform/nicht konform erlaubt, kein Wert, keine Marktkapitalisierung, kein Kurs aus Tiingo. TradingView-Widgets unbedenklich. Die 250-$-Lizenz ist nur bei eigener Kursanzeige nötig. Schriftlich abgelegt in Notion „Verträge & Lizenzen“.
- **Twelve Data entfernt** (Branch `twelve-data-entfernen`, am 08.10.2026 auf `main` gemergt): `api/price-history.js` gelöscht, Generator (`api/generate-weekly-report.js`) ohne Twelve Data. `TWELVE_DATA_API_KEY` danach in Vercel löschen.

**Neu am 06.10.2026 (abends):**
- **Screener pausiert**, bis die Antwort von Tiingo vorliegt (Anzeige von Status, Prozent-Kennzahlen und Marktkapitalisierung im Commercial-Tarif). Danach weiter mit Neuberechnung (`?limit=0`) auf Production, Kandidatenabfrage A2/B3, SEC- und Tiingo-Adapter. — **Überholt am 18.10.2026, siehe 'Neuer Stand 18.10.2026'**
- **Wochenbericht:** Der Cron `/api/generate-weekly-report` schrieb noch das alte Format (highlight/marktueberblick, Schlagzeilen von FMP) und legte am 05.10.2026 einen leeren Bericht an („Wochenbericht KW 41“, tldr leer). Weil die Seite bei mindestens einem Datenbank-Eintrag nur diese zeigt, waren die vier Demo-Berichte ausgeblendet. Cron am 06.10. aus vercel.json entfernt (Commit `fa8b9f0`), `api/generate-weekly-report.js` bleibt erhalten. Leeren Eintrag in `weekly_reports` löschen, falls noch nicht geschehen. Später: Generator neu bauen (Format tldr/makroPolitik/indices/aktienFokus/ausblick, Referenzwerte DAX, MSCI World, ISWD, Quellen, Entwurfsstatus, Veröffentlichung erst nach Gegenlesen).
- **Akademie-Fragen live** (auf `main`, Commit `1bf8998`): Feld „Frage nicht gefunden?“ speichert in `academy_questions` (Besucher dürfen nur einreichen, nicht lesen, Drossel 30 in 10 Minuten). Tägliche Sammel-Mail über Resend (`/api/notify-questions`, 5:00 UTC, nur bei neuen Fragen), am 06.10. getestet (`sent: true`). Absender noch `onboarding@resend.dev`, landete im Spam (als „Kein Spam“ markiert). Fragen werden nicht einzeln beantwortet, sondern ins FAQ / die Akademie übernommen, danach Status `beantwortet`.
- **`CRON_SECRET` am 06.10. abends erneut erneuert** (per `openssl rand -hex 32`, 64 Zeichen). Ein früherer Wert ist im Chat gelandet und ungültig. Gilt für beide Crons.
- **Kontaktformular** (Branch `kontakt-formular`, am 08.10.2026 auf `main` gemergt): `#/kontakt`, `api/contact.js`, Tabelle `contact_messages`, sofortige Benachrichtigung mit reply_to an den Absender (Antworten per „Antworten“ im Postfach), Löschung nach 6 Monaten (pg_cron `kontakt-nachrichten-loeschen`). Eingangsbestätigung programmiert, aber aus, bis `CONTACT_FROM_EMAIL` gesetzt ist. Vor dem Merge: SQL-Kontrolle (10 Spalten, Lösch-Auftrag vorhanden), Test in der Vorschau (Mail kommt, „Antworten“ geht an die Formular-Adresse, Eintrag in `contact_messages`).
- **Domain (Entscheidung 06.10.2026):** Eigene Domain mit E-Mail-Postfach wird gemietet, auch für den Launch. Grobe Kosten: .de ca. 3–10 € im Jahr, Postfach ca. 1–3 € im Monat, insgesamt ca. 15–40 € im Jahr. Anforderungen: deutscher/EU-Anbieter, DNS-Einträge selbst bearbeitbar. Vorher Namen prüfen (Namenskonflikt wie bei amanah-invest.de vermeiden). Danach: Domain bei Resend bestätigen, `CONTACT_FROM_EMAIL` setzen (schaltet die Eingangsbestätigung ein), Absender der Fragen-Mail umstellen (gegen Spam), Domain mit Vercel verbinden, Projekt-Adresse statt privater Adresse nutzen (faceless).
- **Datenschutzerklärung fehlt noch.** Der Link „Datenschutzerklärung“ im Kontaktformular führt vorerst auf die Konto-Seite „Datenschutz“ (Datenexport). Vor dem Launch eine echte Datenschutzerklärung mit: Kontaktformular, Akademie-Fragen, Resend, TradingView, Supabase, Vercel.
- **Hinweis Claude Code:** In der App steht eine alte Sitzung „scratch-2026-10-05 … master“ mit −5.603 Zeilen und dem Knopf „Änderungen übernehmen“. Nicht übernehmen, bevor geklärt ist, was sie enthält.

**Neu am 06.10.2026:**
- **06.10.2026: `ui-screening` per Fast-Forward auf `main` gemergt (Engine 1.4.0 live). `CRON_SECRET` am 06.10.2026 erneuert.** Der Branch `ui-screening` bleibt bestehen.
- **Akademie-Fragen** (Branch `akademie-fragen`, nicht auf `main`): „Frage nicht gefunden?“ speichert Fragen in der Supabase-Tabelle `academy_questions` (Spalten `question`, `page`). Besucher dürfen nur einreichen, nicht lesen (kein `.select()` nach dem insert); Drossel in der Datenbank: 30 Fragen in 10 Minuten, zusätzlich 30 Sekunden Pause je Sitzung im Browser (nur Arbeitsspeicher). 5–500 Zeichen. **Vor dem Launch in die Datenschutzerklärung aufnehmen.**
- **Akademie-Fragen per E-Mail** (Branch `akademie-fragen`): `api/notify-questions.js`, Cron täglich 5:00 UTC. Schickt über Resend eine Sammel-Mail mit allen Fragen mit `status = 'neu'` und leerem `notified_at` (höchstens 100 je Lauf, Rest beim nächsten Lauf). Erst nach erfolgreichem Versand wird `notified_at` gesetzt. Absender `onboarding@resend.dev`, damit nur an die Adresse des Resend-Kontos möglich (für andere Empfänger eigene Domain bei Resend bestätigen). Neue Vercel-Variablen: `RESEND_API_KEY` (geheim), `QUESTIONS_NOTIFY_EMAIL`. Test: `?dryRun=1` (nur zählen). Betreff und Text: `src/lib/questionDigest.js` (Tests in `npm run test:lib`). **Resend vor dem Launch in die Datenschutzerklärung aufnehmen.**
- **Kontaktformular** (Branch `kontakt-formular`, nicht auf `main`): Seite `#/kontakt`, Link „Kontakt“ in der Fußzeile. Besucher schreiben nur über `api/contact.js` (nur POST), nie direkt in Supabase; Tabelle `contact_messages` ohne Zugriff für Besucher (gespeichert mit Service-Role-Key, E-Mail klein und getrimmt). Felder: E-Mail (Pflicht), Name (freiwillig, max. 80), Thema (`allgemein`, `fehler`, `feedback`, `sonstiges`), Nachricht (10–2000 Zeichen); keine Zeilenumbrüche in E-Mail und Name. Spam-Falle: verstecktes Feld `website`; ausgefüllt → Antwort 200, aber nichts gespeichert, nichts gesendet. Drosseln: höchstens 20 Nachrichten insgesamt in 10 Minuten und 3 je E-Mail-Adresse in 24 Stunden (sonst 429). Benachrichtigung sofort über Resend an `CONTACT_NOTIFY_EMAIL` (optional, sonst `QUESTIONS_NOTIFY_EMAIL`), `reply_to` = Absender; bei Erfolg `notified_at`. Scheitert sie, meldet `api/notify-questions.js` die Nachricht im täglichen Sammellauf unter „Kontaktnachrichten ohne Benachrichtigung“ (ab 10 Minuten Alter). Eingangsbestätigung an den Absender nur, wenn `CONTACT_FROM_EMAIL` gesetzt ist (**erst nach eigener Domain bei Resend setzen**), höchstens eine je Adresse in 24 Stunden, ohne Namen und Nachrichtentext; bei Erfolg `confirmation_sent_at`. Löschung nach 6 Monaten per pg_cron-Job `kontakt-nachrichten-loeschen`. Prüfung und Mail-Aufbau: `src/lib/contact.js` (Tests in `npm run test:lib`). Der Link „Datenschutzerklärung“ unter dem Formular führt vorerst auf die Konto-Seite „Datenschutz“ (eine echte Datenschutzerklärung fehlt noch). **Vor dem Launch Datenschutzerklärung ergänzen** (Kontaktformular, Speicherdauer 6 Monate, Resend).
- **Gegenprüfung:** `pass` nur nach vollständiger Gegenprüfung, „nicht konform“ auch per Stichprobe; festgehalten in `manual_reviews.verification`. Details: Abschnitt 4, „Gegenprüfung (Regel vom 06.10.2026)“.
- **Prüfer-Angabe:** intern Kürzel (`AMI`) und `ai_draft`; öffentlich „Geprüft von der Tazkiyah-Redaktion · vollständig geprüft · Quelle: … · geprüft im <Monat Jahr>“, ohne KI-Hinweis an den Ergebnissen (Engine 1.4.0). Die KI-Unterstützung steht einmal auf der Methodik-Seite. Details: Abschnitt 4, „Manuelle Prüfungen“. — **Überholt am 18.10.2026, siehe 'Neuer Stand 18.10.2026'**
- **Methodik-Seite:** Festlegung Arzneimittel bei „Drogen“, Absatz zur KI-gestützten Auswertung („Jede Auswertung nennt die genaue Fundstelle.“).
- **`review-to-sql.mjs`:** Aufruf `node --env-file=.env.local scripts/review-to-sql.mjs --reviewer AMI`; prüft den Jahresabschluss gegen `screening_current` und die Gegenprüfung.
- **Datenschutz der Prüfdaten:** `supabase_manual_reviews_verification.sql` und `supabase_manual_reviews_privacy.sql` am 06.10.2026 im SQL Editor ausgeführt. Test mit dem öffentlichen Schlüssel am 06.10.2026: `manual_reviews` und `manual_reviews_due` abgewiesen („permission denied“), 0 Vorkommen von `reviewer`, „KI-Entwurf“ oder `ai_draft` in den 31 gespeicherten Läufen; `screening_current` und `securities` weiter lesbar, Detailseite lädt.
- **Nächste Schritte:** (1) ~~SQL ausführen~~ erledigt 06.10. (2) Vorschau von `ui-screening` prüfen. (3) Kandidatenabfrage in `docs/BRIEFING-A2-B3.md` an den Prüfumfang vom 05.10. anpassen und ausführen. (4) ~~`ui-screening` auf `main` mergen~~ erledigt 06.10., danach Neuberechnung (`?limit=0`) auf der Production-Adresse; erst dann erscheint „· vollständig geprüft“ an den Ergebnissen (die gespeicherten Ergebnisse stammen noch von Engine 1.3.0). Offene Punkte: Abschnitt 1, „Offene Punkte (Stand 06.10.2026)“.

**Neu am 05.10.2026:**
- **Datenanbieter entschieden:** FMP wird ganz ersetzt (SEC für Abschlüsse, Tiingo für Kurse). Bis dahin bleibt FMP Free in Betrieb. Details: Abschnitt 1, „Datenanbieter (Entscheidung 05.10.2026)“. — **Überholt am 18.10.2026, siehe 'Neuer Stand 18.10.2026'**
- **TradingView-Widgets auf der Detailseite** (Branch `ui-screening`, Commit `69e5e8f`): Kurs-Chart und Finanzdaten mit aktueller Marktkapitalisierung, erst nach Klick (Zwei-Klick-Lösung). Börse je Aktie in `securities.exchange` (in Supabase befüllt). Details: Abschnitt 1, „Kernfunktionen“.
- **Cron untersucht:** Er läuft, aber FMP Free liefert für fast alle Aktien keine Jahresabschlüsse (Fehler 402). Deshalb stehen erst 9 Titel in `screening_current`. Details: Abschnitt 4, „Cron-Befund (05.10.2026)“.
- **Nächster Schritt:** A2/B3 weiter mit der Kandidatenabfrage (Abschnitt 1, „Geplant / offen“, Punkt 3). Danach SEC- und Tiingo-Adapter bauen. — **Überholt am 18.10.2026, siehe 'Neuer Stand 18.10.2026'**

**Stand 02.10.2026 (abends), weiterhin gültig, soweit oben nichts anderes steht:**
**Überholt am 18.10.2026, siehe 'Neuer Stand 18.10.2026'**

**Wo wir stehen:** Datenbasis und Screening-Engine stehen und sind an Apple und Microsoft gegen Börsenkurs und 10-K geprüft. Die Oberfläche ist auf den Screener umgebaut (Branch `ui-screening`, Vorschau-Adresse bei Vercel, **noch nicht auf `main` gemergt**). Die Seite ist **nicht offiziell gestartet**, sie ist nur per Link erreichbar. Fast jede Aktie steht auf „nicht geprüft“, weil die Handprüfungen A2 (Satzung) und B3 (Umsatzsegmente) fehlen. Roadmap als Dokument: https://claude.ai/code/artifact/9740a04f-6d82-4c70-8fc2-c5bf2e8dac92

**Nächster Schritt (ab 03.10.):** A2/B3-Prüfung mit KI-Vorprüfung und Kontrolle durch die Nutzerin: erst ein Pilot mit zehn Aktien, dann der große Lauf, dann Stichproben. Briefing für den neuen Chat: `docs/BRIEFING-A2-B3.md`. (Pilot am 04.10. durchgeführt, Ergebnis in Abschnitt 4.)

**Zuerst prüfen oder erledigen:**
1. Vorschau von `ui-screening` ansehen (Apple-Chart, Microsoft ohne „Leasing geschätzt“, Handy, Klick auf eine Quelle) und danach auf `main` mergen.
2. ~~`CRON_SECRET` erneuern (der alte Wert stand im Chat)~~ erledigt 06.10.2026. Noch offen: `SCREENING_DAILY_CALL_BUDGET` auf 200 prüfen. Nach Änderungen an Vercel-Variablen manuell neu deployen.
3. Cron-Fortschritt ansehen (Abfrage der Titel mit Ergebnis in `screening_current`), damit klar ist, wie viele Titel schon Kandidaten für A2/B3 sind. (Erledigt 05.10.: 9 Titel, Ursache siehe Abschnitt 4, „Cron-Befund“.)

**Regeln, die immer gelten:**
- Geheimwörter und Schlüssel nie in einen Chat oder in Claude Code einfügen, nur in Vercel und im Terminal (`read -s CRON_SECRET`).
- Auslegungsfragen entscheidet die Nutzerin. Wortlaut des Standards zuerst, bei Spielraum die vorsichtigere Variante.
- Ein falsches „konform“ ist der teure Fehler, ein unnötiges „nicht geprüft“ nicht.
- Drei Status, kein Score, kein „Grenzwertig“; zu jeder Aussage Erklärung und Quelle.

---

## 1. Projektüberblick

**Was ist Tazkiyah** (ehemals "Amanah" — umbenannt wegen Namenskonflikt mit `amanah-invest.de`, einer bestehenden Plattform mit gleicher Zielgruppe): Eine Web-App für Halal-konformes Investieren. Screent Aktien und ETFs nach den AAOIFI-Sharia-Standards Nr. 21 (Financial Paper), Nr. 27 (Indices) und Nr. 35 (Zakah) und zeigt Privatanlegern transparent, ob und warum ein Titel konform ist.
**Überholt am 18.10.2026, siehe 'Neuer Stand 18.10.2026'**

**Zielgruppe:** Privatanleger mit kleinerem Budget, Sharia-konform investieren wollend, explizit inklusive Einsteiger. Launch zunächst nur in Deutschland.

**Kernprinzipien:** Radikale Transparenz (jede Einstufung mit Begründung und Quelle), kein "KI"-Hype-Marketing, Neutralitätsversprechen (unabhängig von Brokern, keine Provisionen). Der Screener gibt Prüfergebnisse nach AAOIFI aus, keine religiösen Urteile ("konform nach AAOIFI SS 21" statt "halal").
**Überholt am 18.10.2026, siehe 'Neuer Stand 18.10.2026'**

### Kernfunktionen — umgesetzt

**Überholt am 18.10.2026, siehe 'Neuer Stand 18.10.2026'**

- **Screener, Aktien-/ETF-Detailseiten, Watchlist, Portfolio-Reinheit, Reinheits-Rechner, Vergleichsfunktion, Sektor-Explorer, Akademie, Termin-Kalender mit iCal-Export, deutscher Handelskalender, PDF-Berichte/Marktbericht, Sidebar-Navigation** — siehe README.md. Seit 02.10. kommt der **Status** dieser Oberflächen aus Supabase (Screener, Branch `ui-screening`). `src/data/stocks.js` enthält nur noch Stammdaten und Platzhalter (Kurse, `eckdaten` sind Beispielwerte aus einem alten Lauf und werden als solche gekennzeichnet).
- **Nutzerkonten** (unverändert zum Stand 17.09.): Registrierung mit Autosave, Login, Passwort-Reset, Kontobereich mit 4 Unterseiten (`ProfilePage`, `SecurityPage`, `SettingsPage`, `PrivacyPage`), `profiles`-Tabelle mit Trigger und RLS, `watchlist_items`-Tabelle.
- **NEU: Screening-Engine nach AAOIFI** (`src/screening/`), siehe Abschnitt 4.
- **NEU: Täglicher Screening-Cron** (`api/run-screening.js`), siehe Abschnitt 4.
- **NEU: Methodik-Seite** (`src/components/MethodikPage.jsx`), öffentlich über die Sidebar ("Methodik"). Liest alle Inhalte direkt aus `parameters.js` und `industryRules.js`, jeder Parameter hat einen Anker `#methodik-<schlüssel>` für spätere Info-Symbole im Screener (`goTo("methodik", "methodik-debtMaxPct")`).
- **NEU: Oberfläche auf den Screener umgestellt** (Branch `ui-screening`): Startseite (`StartPage.jsx`), Screener-Seite mit Filtern und Liste (`components/screening/ScreenerPage.jsx`, `ScreeningList.jsx`), Detailseite (`ScreeningDetail.jsx`), **Erklärseite je Prüfung** (`CriterionPage.jsx`, Adresse `#/kriterium/b1`), Quellenangaben als Links (`SourceLink.jsx`), Prüfstufen-Grafik (`StageDiagram.jsx`), Hash-Adressen (`lib/hashRoute.js`), Laden der Ergebnisse (`lib/screeningData.js`). Portfolio-Seite (`PortfolioPage.jsx`) mit Hinweis, dass eigene Portfolios folgen.
- **NEU (05.10.2026): Kurs und Marktdaten von TradingView** auf der Detailseite (`components/screening/MarketData.jsx`, wiederverwendbare Komponente `components/TradingViewWidget.jsx`). Abschnitt „Kurs und Marktdaten“ nach den Prüfungen, vor „Verlauf“. Der alte Block `PriceSection` mit Beispielwerten und Demo-Chart ist entfernt.
  - Widgets: **„Symbol Overview“** (Kurs-Chart mit Kurs und Tagesänderung) und **„Fundamental Data“** (Finanzdaten, oben unter „Bewertung“ die aktuelle Marktkapitalisierung). „Symbol Info“ war geplant, zeigt die Marktkapitalisierung aber bei keiner Breite (getestet am Desktop und bei 390 px) und wird deshalb nicht verwendet. Sprache `de_DE`.
  - **Zwei-Klick-Lösung:** Vor dem Klick auf „Kursdaten von TradingView laden“ wird nichts von TradingView geladen (kein Skript, kein iframe, keine Anfrage; im Browser geprüft). Hinweis am Knopf: „Beim Laden werden Daten, u. a. deine IP-Adresse, an TradingView (USA) übertragen.“ Die Zustimmung gilt bis zum Neuladen für alle Aktien und wird nirgends gespeichert (nur Arbeitsspeicher, `lib/tradingViewClient.js`). So gewollt, vorerst nicht ändern.
  - TradingView-Branding und Link („… by TradingView“) bleiben unter jedem Widget sichtbar (Pflicht für die kostenlose Nutzung).
  - Hinweis unter den Widgets: „Kurs und Marktkapitalisierung von heute. Die Prüfung rechnet mit der Marktkapitalisierung am Bilanzstichtag, deshalb können die Werte abweichen.“
  - Farben zentral als `--tv-*` in `:root` (`App.jsx`), werden beim Laden ausgelesen.
  - **Börse:** Spalte `securities.exchange` (NASDAQ, NYSE, CBOE), befüllt aus der SEC-Liste `company_tickers_exchange.json` mit `node scripts/sec-exchanges.mjs` → `supabase_securities_exchange.sql` (erneut ausführbar, füllt nur leere Felder). Symbol in `lib/tradingView.js`: z. B. `NASDAQ:AAPL`, Aktiengattung mit Punkt (`BRK-B` → `NYSE:BRK.B`, `BF-B` → `NYSE:BF.B`). Ohne bekannte Börse kein Widget. ISWD hat kein Widget. AVB, EA und EQR bleiben leer (laut SEC: AVB am 17.08.2026 und EA am 04.08.2026 delistet, EQR heißt seit 12.08.2026 Vivmark Residential, Ticker VMRK an der NYSE; das Universum muss hier angepasst werden).
  - Später möglich (geplant, nicht umgesetzt): Kurse selbst über Tiingo anzeigen, ohne Klick. Erfordert die Anzeige-Lizenz von Tiingo (250 $/Monat).
- **NEU: ETF-Holdings-Import** (`scripts/import-etf-holdings.mjs`): wandelt die iShares-Holdings-CSV (englisch oder deutsch) in eine SQL-Datei für den SQL Editor.

### Stand der Daten in Supabase (02.10.2026)

- Schema `supabase_schema_screening.sql` und Seed `supabase_seed_securities.sql` (503 Aktien aus dem S&P 500 + ETF ISWD) eingespielt.
- ETF ISWD: `fund_annual_report_date = 2025-10-31`; manuelle Prüfungen G2, G3, G4 und G5_FUND_INCOME eingetragen (alle bestanden, Quelle: Jahresbericht iShares II plc zum 31.10.2025, Seitenangaben in `manual_reviews`).
- ETF-Holdings zum 29.09.2026 importiert: 387 Aktienpositionen, 99,80 % Aktiengewicht. Nur 66,97 % des Gewichts (121 US-Titel) liegen im eigenen Universum, 266 vor allem ausländische Titel (32,83 %) nicht.
- **Entscheidung:** ISWD bleibt vorerst "nicht geprüft". Das Universum wird erst später um die ausländischen Titel erweitert, zusammen mit dem Wechsel auf einen FMP-Bezahltarif.
- Manuelle Prüfungen A2 (Satzung) und B3 (Umsatzsegmente) für Aktien: noch keine. Bis dahin sind alle Aktien "nicht geprüft" oder "nicht konform".
- Der Cron holt seit 02.10. täglich ca. 24 Titel (Budget 200, 8 Abrufe je Titel). Die 28 Titel vom 30.09. (ohne Marktkapitalisierung) werden über die Datenversion einmal neu abgerufen. Ein Volldurchlauf dauert ca. 3 Wochen.
- **Stand 05.10.2026 (in der Datenbank geprüft):** `securities.exchange` befüllt: 340 × NYSE, 159 × NASDAQ, 1 × CBOE, leer: AVB, EA, EQR, ISWD. In `screening_current` stehen 9 Titel (AAPL, AMZN, BA, BAC, ISWD, JNJ, KO, MSFT, NVDA), Ursache siehe Abschnitt 4, „Cron-Befund“.
- **Stichprobe 02.10. bestätigt (Kurs, Aktienzahl, Leasing, B1, B2, C1 gegen Börsenkurs und 10-K):** AAPL B1 2,94 % (Jahr) und 2,35 % (Quartal), B2 3,47 % / 3,51 %, C1 63,14 % / 61,77 %; MSFT B1 4,65 %, B2 4,08 %, C1 69,3 %. Beide Titel stehen wegen fehlender A2/B3-Prüfung auf „nicht geprüft“.

### Geplant / offen

**Datenanbieter (Entscheidung 05.10.2026):**
**Überholt am 18.10.2026, siehe 'Neuer Stand 18.10.2026'**
- FMP-Angebot „Builders Plan“ (599 $/Monat) abgelehnt, zu teuer für die Entwicklungsphase.
- Ziel: FMP ganz ersetzen (geplant, noch kein Code):
  - Bilanz, GuV, Quartale, Aktienzahl am Bilanzstichtag: **SEC** (XBRL, kostenlos, kommerziell nutzbar). SEC als Quelle nennen, keine SEC- oder EDGAR-Logos verwenden.
  - Kurse zum Stichtag (für die Marktkapitalisierung): **Tiingo Commercial** (50 $/Monat, nur interne Nutzung). Buchen, wenn der Tiingo-Adapter gebaut wird.
  - Anfrage an Tiingo läuft: ob Status und Prozent-Kennzahlen und ob die Marktkapitalisierung mit dem Commercial-Tarif angezeigt werden dürfen. Eine eigene Kursanzeige braucht die Anzeige-Lizenz (Startups 250 $/Monat).
  - **B1/B2-Werte dürfen ohne Redistribution-Lizenz nicht öffentlich mit Zahl erscheinen** (Antwort von Tiingo, 08.10.2026; Details und geplanter Mittelweg: Abschnitt 0, „Neu am 08.10.2026“).
  - Branche für A1: künftig SEC-Branchencode (SIC). Eine Zuordnung zu den Branchengruppen in `industryRules.js` wird nötig.
- Reihenfolge: 1. Pilot A2/B3. 2. SEC- und Tiingo-Adapter bauen, für die Pilotaktien parallel zu FMP laufen lassen. 3. Zahlen vergleichen. 4. SIC-Zuordnung. 5. FMP abschalten. Bis dahin bleibt FMP Free in Betrieb und dient als Gegenprobe.
- Die Adapter-Schicht (`providers/model.js`) ist dafür vorgesehen. `mapFmpProfile` und der Cron werden bis dahin nicht mehr erweitert.

**SEC-Adapter (08.10.2026, Branch `sec-adapter`, noch nicht aktiv):**
- Datei `src/screening/providers/sec.js` (`createSecProvider`), Tests `sec.test.js` mit gekürzten Beispielantworten (`providers/fixtures/sec-sample.json`, erfundenes Unternehmen, keine Netzaufrufe).
- Quelle: `company_tickers.json` (Ticker → CIK, 1× je Lauf; BRK-B = BRK.B = BRKB), `submissions/CIK….json` (Name, SIC, Geschäftsjahresende, Einreichungen), `api/xbrl/companyfacts/CIK….json` (Werte). 2 Abrufe je Titel, höchstens 8 Anfragen/s, bei 429/503 einmal warten und wiederholen. Jede Anfrage mit `User-Agent` = `SEC_USER_AGENT`.
- Feldzuordnung: Tabelle `CONCEPTS` am Anfang von `sec.js` (Reihenfolge = Vorrang, Abweichungen zu FMP dort kommentiert). Nur 10-K, 10-K/A, 10-Q, 10-Q/A; je Periode gilt der Wert aus der jüngsten Einreichung für genau diese Periode (Berichtigung schlägt Erstfassung). Quartale nur aus echten 3-Monats-Werten, nie aus kumulierten (6/9 Monate).
- Einreichungen, deren Werte noch nicht in companyfacts stehen (Verzögerung bei der SEC), werden übersprungen und als Hinweis gemeldet. Finanzschulden nur mit langfristigem Teil (`LongTermDebtNoncurrent`), sonst null statt Teilsumme (Schutz vor unterschätzten Schulden, Beispiel KO).
- Viertes Quartal: Jahreswert minus Q1–Q3 desselben Geschäftsjahres, nur wenn alle drei vorliegen (sonst null); gekennzeichnet als „abgeleitet aus Jahres- und Quartalswerten“. Bilanz Q4 = Bilanz des 10-K.
- Marktkapitalisierung und Kurs liefert die SEC nicht (null → B1/B2 „nicht geprüft“). Aktienzahl: Bestand zum Stichtag (`CommonStockSharesOutstanding`, `period_end`), sonst Deckblatt (`dei:EntityCommonStockSharesOutstanding`, `cover_page`, mit Datum `sharesAsOf`); mehrere Aktiengattungen werden addiert.
- Fundstellen: je Periode `sourceFiling` (Accession Number, Formular, Einreichungsdatum, Link ins EDGAR-Archiv) und je Feld `sourceConcepts` (Konzept, Einreichung), damit die Detailseite später „Quelle: 10-K vom …“ zeigen kann. Optionale Felder in `model.js` ergänzt (`sic`, `sicDescription`, `fiscalYearEnd`, `sharesAsOf`, `sourceFiling`, `sourceConcepts`); bestehende Felder unverändert.
- Profil: Branche (`industry`) bleibt null; A1 läuft seit 09.10.2026 über den SIC-Code (`classifySic` in `industryRules.js`, Branch `sic-zuordnung`). ISIN weiter von OpenFIGI.
- Umschalten: `SCREENING_FUNDAMENTALS_PROVIDER` = `fmp` (Standard, wie bisher), `sec` (nur SEC, kein Tageslimit, gedrosselt), `sec_fmp` (Zahlen von der SEC, Kurs und Marktkapitalisierung von FMP = Schlusskurs × SEC-Aktienzahl, Profil von FMP mit SIC; nur Entwicklung/Vergleich, `providers/secFmp.js`). Tagesbudget je Anbieter (`provider.usageKey`, `provider.callsPerTitle` im Runner). `SEC_USER_AGENT` Pflicht bei `sec` und `sec_fmp`.
- Vergleich: `node scripts/compare-sec-fmp.mjs [Ticker …]` (Standard AAPL, MSFT, KO; liest `SEC_USER_AGENT` und `FMP_API_KEY` aus `.env.local`). Tabelle Feld | FMP | SEC | Abweichung, über 2 % markiert; danach B3 (mit Annahme „keine verbotenen Segmente“) und C1 über die Engine.

**Festlegungen 08.10.2026 (Branch `sec-adapter`, Engine 1.5.0):**
- **Zinserträge zweistufig:** 1. aus den Finanzdaten; bei SEC Konzepte nach Vorrang (`CONCEPTS.interestIncome`): `InvestmentIncomeInterest`, `InterestIncomeOther`, `InvestmentIncomeInterestAndDividend`, `InterestAndOtherIncome`, `InvestmentIncomeNet`, `InterestAndDividendIncomeOperating`. Enthält das Konzept auch Dividenden oder andere Erträge, zählt es vollständig als verboten („vorsichtig vollständig gezählt“, Kennzeichnung `zinsertraege_vorsichtig`). Nie der positive Teil eines Saldos (`NonoperatingIncomeExpense`, `OtherNonoperatingIncomeExpense`). Geprüft: KO `InvestmentIncomeInterest`, GOOGL `InterestIncomeOther`, MSFT `InvestmentIncomeNet` (Zeile „Interest and dividends income“), AAPL keines. 2. Fehlt der Wert: „Zinserträge laut Anhang“ aus der B3-Prüfung (Spalte `manual_reviews.interest_income_notes`, je Periode Betrag und Fundstelle; Entwurfsfeld `interestIncomeNotes`, siehe `docs/BRIEFING-A2-B3.md`); Kennzeichnung `zinsertraege_aus_anhang`. Sonst B3 „nicht geprüft“.
- **Bilanz-Abgleich:** Fehlt einer der Posten Firmenwert, immaterielle Werte, kurz-/langfristige Anlagen, Vorräte, Forderungen, gilt er nur als 0, wenn die Summe aller gemeldeten Bilanzzeilen höchstens 1 % von Assets abweicht. Umsetzung (`applyBalanceReconciliation` in `sec.js`): Bilanzzeilen laut Rechenstruktur der Einreichung (Calculation Linkbase, `*_cal.xml` oder in der `.xsd`), jede Zeile muss bekannt sein (`LEAF_CLASS`), und Sammelzeilen („Other assets“, `CATCH_ALL`) zählen als ungeklärt, weil der fehlende Posten darin stecken kann (Beispiel AAPL: Firmenwert und immaterielle Werte in „Other non-current assets“, 27 % der Bilanzsumme). Vermerk „0 per Bilanz-Abgleich“, Kennzeichnung `posten_null_bilanzabgleich` an C1/B2. Bei AAPL, MSFT, KO und GOOGL greift der Abgleich nicht (Sammelzeilen 5,5–28 %).
- **KO-Konzepte aufgenommen:** Schulden `LongTermDebtAndCapitalLeaseObligations` (+ `…Current`) minus Finanzierungsleasing (falls getrennt gemeldet, sonst vorsichtig enthalten), dazu `OtherShortTermBorrowings`; kurzfristige Anlagen `OtherShortTermInvestments` + `MarketableSecurities` (getrennte Bilanzzeilen werden addiert); langfristig `EquityMethodInvestments` (nur ohne Gesamtzeile). KO: Schulden 45.492 Mio. (= FMP), C1 jetzt prüfbar.
- **AAPL immaterielle Werte (Quartal 27.06.2026):** SEC 25.417 Mio. ist richtig (Summe laut Anhang, Note 5 „Intangible Assets, Net“); davon 5.075 Mio. kurzfristig in „Other current assets“, 20.342 Mio. langfristig als Bilanzzeile. FMP übernimmt nur die Bilanzzeile. Keine Korrektur nötig.
- **FMP-Null-Absicherung:** Zinserträge = 0 von FMP gelten als null, wenn cash + kurzfristige + langfristige Anlagen > 0 (`guardFmpInterestIncome` in `fmp.js`, auch für gespeicherte Eingangsdaten im Runner). Am 08.10.2026 betroffen: AAPL, ADBE, CARR (schon „nicht geprüft“), BA (schon „nicht konform“). Kein Titel wechselt von „konform“ (konform sind JNJ und NVDA, beide mit Zinserträgen > 0).
- **B3-Nenner ohne fehlende sonstige Erträge:** Fehlt `otherIncome`, Gesamteinnahmen = Umsatz + Zinserträge (kleinerer Nenner, strenger; im TTM für alle vier Quartale, sobald eines fehlt). Quote < 5 % → bestanden, sonst „nicht geprüft“ mit Grund „Sonstige Erträge nicht ausgewiesen, Nenner vorsichtig ohne sie“, nie „nicht konform“. Kennzeichnung `nenner_ohne_sonstige_ertraege`; erklärt auf der Methodik-Seite unter „Wo die Daten vom Wortlaut abweichen“.
- **C1 ohne Sammelzeilen (nur C1, nicht B2, nicht Zakat):** Fehlen Posten für die normale Rechnung, zählen nur eindeutig belegte reale Werte (`balance.identifiedRealAssets` aus den Bilanzzeilen der Rechenstruktur: Sachanlagen, Vorräte, Forderungen, Rechte; Parameter für Forderungen/Rechte gelten). Sammelzeilen, unbekannte Zeilen und fehlende Posten zählen nicht, Nenner bleibt Assets. ≥ 33,3 % → bestanden mit Kennzeichnung `sammelzeilen_nicht_mitgezaehlt` („Sammelzeilen nicht mitgezählt (strenger)“), sonst „nicht geprüft“, nie „nicht konform“. Mit vollständigen Daten bleibt die normale Rechnung. Ergebnis 08.10.2026 (SEC-Daten): AAPL Jahr 35,8 %, Quartal 38,3 % → bestanden (nur belegte Werte); MSFT 69,3 %, KO 50,8 %/52,4 %, GOOGL 61,6 %/53,2 % (normale Rechnung, bestanden).
- **AAPL eigene Bilanzzeile (08.10.2026):** Apple meldet die immateriellen Werte in der Bilanz seit 2026 als eigenes Konzept `aapl:IntangibleAssetsNetExcludingGoodwillNoncurrent` (20.342 Mio.). Eigene Konzepte stehen nicht in companyfacts. Für C1 zählt deshalb der us-gaap-Gesamtwert `IntangibleAssetsNetExcludingGoodwill` (25.417 Mio. laut Anhang); keine Doppelzählung, weil der kurzfristige Teil (5.075 Mio.) in „Other current assets“ steckt und Sammelzeilen nicht zählen. Regel allgemein: eigene Zeile `<us-gaap-Posten>Noncurrent/Current` → Gesamtwert, höchstens einmal, nur wenn der Gesamtwert nicht selbst Bilanzzeile ist (`identifiedRealAssets`).
- **GOOGL Q4-Umsatz (08.10.2026):** GOOGL meldete Q1 2025 im eigenen 10-Q als `RevenueFromContractWithCustomerExcludingAssessedTax`, Q2, Q3 und das Jahr als `Revenues`. Die Q4-Ableitung braucht dasselbe Konzept; Q1 unter `Revenues` (90.234 Mio., gleicher Betrag) steht nur als Vergleichszahl im 10-Q vom 30.04.2026. Behoben: Fehlt das Konzept im Quartalsbericht, gilt die Vergleichszahl desselben Konzepts aus einer späteren Einreichung (nie ein anderes Konzept). GOOGL Q4 2025 = 113.828 Mio.; B3 1,07 %/1,13 % bestanden.
- **Rohdatenschutz (am 08.10.2026 ausgeführt):** Schema-Datei angeglichen (interne View, öffentliche View ohne Rohdaten, Spaltenrechte, `purification_amounts` nicht öffentlich). Tatsächlicher Ablauf: `supabase_protect_raw_inputs.sql` wurde am 08.10.2026 vor dem Merge von `sec-adapter` ausgeführt; der Cron auf `main` brach dadurch kurz ab ('column screening_current.inputs does not exist'), bis `sec-adapter` gemergt war. Künftig gilt für solche Schema-Änderungen: zuerst den Code mergen, der die neue Struktur liest, dann das SQL ausführen. `screening_current.inputs`/`screening_runs.inputs` (FMP-Rohzahlen) sind öffentlich lesbar, ebenso `purification_amounts` und drei Rohwerte im `result` (Kurs zum Stichtag bei Zakat, verbotene Einnahmen und Aktienzahl bei der Reinigung), die die Website nicht anzeigt. Vorschlag `supabase_protect_raw_inputs.sql` (noch nicht ausgeführt): interne View `screening_current_internal` nur für den Server (Cron liest sie, Rückfall auf `screening_current`), öffentliche View ohne `inputs`/`fingerprint` und ohne die drei Rohwerte, Spaltenrechte auf `screening_runs`, `purification_amounts` nicht mehr öffentlich. Danach Schema-Datei angleichen.

**Offene Punkte SEC-Adapter (Stand 08.10.2026):**
- ~~B3 mit SEC „nicht geprüft“ wegen sonstiger Erträge~~ entschieden 08.10.2026 (Nenner ohne sie, siehe Festlegungen). Ergebnis mit SEC-Daten und Annahme „keine verbotenen Segmente“: MSFT 0,98 %, KO 1,61 %/1,65 % bestanden; AAPL nicht geprüft (Zinserträge fehlen → Anhang); GOOGL 1,07 %/1,13 % bestanden (nach Behebung der Q4-Ableitung).
- ~~GOOGL: Q4 2025 Umsatz nicht ableitbar~~ behoben 08.10.2026 (Vergleichszahl desselben Konzepts).
- Immaterielle Werte: `FiniteLivedIntangibleAssetsNet` (MSFT) und `IndefiniteLivedTrademarks` (KO) nicht in `CONCEPTS` (für C1 nicht nötig).
- Vergleich SEC ↔ FMP am 08.10.2026 (FMP-Werte aus den gespeicherten Läufen in `screening_current.inputs`, abgerufen 02./04.10.; das Skript nimmt diese, wenn kein `FMP_API_KEY` gesetzt ist):
  - Gleiche Stichtage: alle gemeinsamen Werte (Umsatz, Gewinn, Bilanzsumme, Cash, Anlagen, Forderungen, Vorräte, Schulden, Leasing) bei AAPL, MSFT und KO (Jahr) auf 0,0 % gleich. Aktienzahl −0,0 bis −1,2 % (FMP: Periodendurchschnitt, SEC: Stichtag/Deckblatt).
  - Über 2 %: AAPL Quartal 27.06.2026 immaterielle Werte FMP 20.342 Mio. vs. SEC 25.417 Mio. (+24,9 %) → gegen den 10-Q prüfen. KO Quartal nicht vergleichbar (FMP 03.07.2026, SEC 03.04.2026).
  - Nur bei FMP vorhanden: Zinserträge (AAPL, MSFT), sonstige Erträge, immaterielle Werte (MSFT, KO), Firmenwert AAPL (FMP 0), KO Schulden (45.492 Mio.) und Anlagen. Folge mit SEC: B3 bei allen drei, C1 bei AAPL und KO „nicht geprüft“; mit FMP alle bestanden.
  - **Achtung FMP:** AAPL Zinserträge bei FMP = 0, obwohl Apple Zinserträge hat (nur im Saldo „Other income/(expense)“ ausgewiesen). B3 mit FMP daher 0 % → zu günstig (Punkt 2 in `fmp.js` bestätigt: 0 heißt bei FMP nicht „ausdrücklich null“).
  - Hinweis: `screening_current.inputs` (FMP-Rohzahlen) ist mit dem öffentlichen Schlüssel lesbar (Lizenzfrage FMP, vor dem Launch klären).
- Befunde aus den SEC-Daten:
  - KO: Schulden- und Anlagekonzepte am 08.10.2026 aufgenommen (siehe Festlegungen).
  - KO: 10-Q vom 29.07.2026 am 08.10. noch nicht in companyfacts (neuestes Quartal daher 03.04.2026).
  - AAPL: kein `Goodwill`, keine Zinserträge einzeln (`InvestmentIncomeInterest` fehlt, nur Saldo `NonoperatingIncomeExpense`) → B3 und C1 „nicht geprüft“. Immaterielle Werte im 10-K nicht getaggt (nur in 10-Q). MSFT: B3 „nicht geprüft“ (Zinserträge, sonstige Erträge), C1 69,3 % (bestanden).
- Bekannte Lücken: Fehlt ein Posten im XBRL (z. B. kein Firmenwert, keine kurzfristigen Anlagen), bleibt er null statt 0 → C1/B2 „nicht geprüft“. Zinserträge und sonstige Erträge (`OtherNonoperatingIncome`) werden oft nicht einzeln getaggt → B3 „nicht geprüft“. Ausschüttungen im Quartal meist null (10-Q-Cashflows nur kumuliert). Entscheidung nötig, wie damit umzugehen ist.
- ~~SIC → Branchengruppen (`industryRules.js`) zuordnen~~ erledigt 09.10.2026 (Branch `sic-zuordnung`), offene Einzelfragen in `docs/sic-check.md`.
- Umschalten auf `sec` (danach FMP abschalten).
- Kursquelle für B1/B2 offen (Tiingo-Rückfrage vom 08.10.2026).

**Offene Punkte (Stand 05.10.2026):**
- (12.10.2026) Obergrenzen-Regel umsetzen: `scripts/sec-fetch.mjs` um die 10-Q erweitern (Beträge für das Jahr und vier Quartale), B3 `fail` mit Beträgen je Periode (`prohibitedRevenueByPeriod`) ermöglichen. Danach MRK, ABT, TMO und CDNS (B3 unclear) neu bewerten.
- (12.10.2026) Methodik-Seite um die Festlegungen vom 12.10.2026 ergänzen (Zweckbindung, Obergrenzen-Regel, Leasing: Mietleasing erlaubt, Zinsanteil beim Finanzierungsleasing verboten; allgemeine Befugnisse bei A2), jeweils als „Unsere Festlegung (12.10.2026)“.
- (12.10.2026) Cron-Rückmeldung korrigieren: Die Neuberechnung `?limit=0` endete im ersten Aufruf wegen des Zeitlimits (bei NDAQ), meldete aber `stoppedEarly: false`. Auch die Neuberechnung aus gespeicherten Daten soll ein vorzeitiges Ende melden.
- (12.10.2026, vor dem Launch; Umfang siehe Abschnitt 0, „ETF ISWD als eigenes Thema“) ETF ISWD seit 12.10. „nicht konform“ (vorher „nicht geprüft“), vermutlich G1 Look-through: auslösende Titel ermitteln, klären, ob Auslegung oder Datenproblem; die ETF-Detailseite soll die auslösenden Titel nennen.
- (15.10.2026) **Codeänderung AXON (noch nicht umsetzen, erst nach Freigabe):** in `src/screening/industryRules.js` `MANUAL_OVERRIDES.AXON = { handling: "review", group: "defense", date: "2026-10-15", reason: "Gemischtes Geschäft (TASER, Bodycams, Software); Rüstungsausschluss in A1 nur bei Waffen als Kerngeschäft" }`. Nicht über `DEFENSE_REVIEW_TICKERS`: Laut `classifySic` hebt eine Ticker-Liste nie einen SIC-Ausschluss auf (SIC 3480 schließt vorher aus), nur `MANUAL_OVERRIDES` hat Vorrang vor allen Regeln (gilt nur bei SEC-Daten). Dazu: Test in `industryRules.test.js`, `docs/sic-check.md` neu erzeugen, Methodik-Seite („Unsere Festlegung (15.10.2026)“), Engine- oder Parameterversion erhöhen, damit der Cron neu rechnet (eine Änderung an `industryRules.js` allein löst laut `needsRescreen` keine Neuberechnung aus). Danach A1 für AXON manuell prüfen (`manual_reviews`, criterion `A1`, mit Zitat und Quelle), sonst bleibt A1 „nicht geprüft“.
- (15.10.2026) **ETF-Detailseite (noch nicht umsetzen):** die abweichenden Titel mit Gewicht und Grund nennen und die Summe ihres Gewichts (kein „x % konform“), dazu der Hinweis „Der Fonds folgt dem MSCI-Islamic-Index, der teils andere Grenzen und Bezugsgrößen nutzt als AAOIFI“ mit Link zur Methodik. ISWD Stand 15.10.2026: ADSK 0,16 % (C1), AXON 0,12 % (A1), DAL 0,05 % (B1), zusammen 0,33 %.
- (15.10.2026) Für die gelehrte Person: G1 Variante B (Toleranzgrenze mit Reinigung auf Fondsebene statt „jede Aktie konform“); C1 ohne Goodwill führt bei Software-Unternehmen mit großen Übernahmen (z. B. Autodesk) häufig zu „nicht konform“.
- (15.10.2026, für die 30 nachrangig, betrifft keine der 30) `scripts/sec-fetch.mjs` findet die Satzung bei manchen Aktien nicht oder holt falsche Dokumente (Paket 2: TER, STE, LIN, EMR, PTC, WAT) – verbessern. Ursachen: Verweis auf einen Proxy-Anhang statt eines Exhibits (TER), Exhibit nur in der Exhibit-Liste eines älteren 10-K (STE, LIN), Fusionsverträge statt Satzung ausgewählt (EMR), Zweckartikel nur als Bild (GIF) im Exhibit (PTC), Satzung von 1996 nicht elektronisch auf EDGAR (WAT).
- (15.10.2026) Für die gelehrte Person: APH zusammen mit ADI („ordnance and missile systems“ als Anwendung von Steckverbindern; nach Festlegung 15.10.2026, zweite Runde, Nr. 2 als pass gewertet).
- (15.10.2026) Für die gelehrte Person, eine gemeinsame Frage **„irische Standardklauseln“**: Machen Standard-Gegenstände in Satzungen irischer plc (Verleihen gegen Zinsen an Dritte, „business of financing“, Derivate-/Währungs-/Zinsgeschäfte „as an independent object“ bzw. „as a pursuit in itself“, zusammen mit „separate and distinct objects“) A2 unzulässig, auch wenn das Unternehmen solche Geschäfte tatsächlich nicht betreibt? Betroffen (A2 `unclear`, Festlegung 15.10.2026, dritte Runde): MDT, STE, LIN, ACN, ETN.
- (12.10.2026) Für die gelehrte Person: ADI, Luft- und Raumfahrt/Verteidigung als Teilmarkt des Endmarkts Industrial, Rüstungsanteil nicht getrennt ausgewiesen (nach Festlegung 12.10.2026, Zweckbindung, als pass gewertet).
- Cron: Ursache für die 9 Titel ist gefunden (Abschnitt 4, „Cron-Befund“). Lösung ist der Anbieterwechsel oben; im Code wurde nichts geändert.
- Das Repository auf GitHub ist **öffentlich** (am 05.10. geprüft). `docs/UEBERGABE-2026-10-04.md` enthält eine E-Mail-Adresse und die Vercel-Adresse (die Vercel-Adresse steht auch hier in Abschnitt 2). Entscheidung offen: privat stellen oder öffentlich lassen.
- Vor dem Launch: TradingView, die Akademie-Fragen (`academy_questions`), das Kontaktformular (`contact_messages`, Löschung nach 6 Monaten) und Resend (E-Mail-Versand) in die Datenschutzerklärung aufnehmen, schriftliche Bestätigung von Tiingo ablegen.
- Universum anpassen: AVB und EA delistet, EQR jetzt VMRK, PSKY jetzt SKYD, WBD übernommen → über `docs/universum-pruefung.xlsx` und `scripts/import-universum.mjs` (09.10.2026).

**Offene Punkte (Stand 06.10.2026, nach Commit `2ffc7a9` auf `ui-screening`):**
1. **SQL Editor (erledigt 06.10.2026):** `supabase_manual_reviews_verification.sql` ausgeführt (Spalten `verification` und `ai_draft`; Nachtrag `AMI`, `ai_draft = true`, `full` bei den sieben Pilot-Einträgen vom 04.10.; die Kontrollabfrage liegt bei der Nutzerin, mit dem öffentlichen Schlüssel ist die Tabelle nicht mehr lesbar). Eine neue `insert-reviews.sql` war nicht nötig.
2. **Vercel-Vorschau** von `ui-screening` ansehen: Detailseite („Geprüft von der Tazkiyah-Redaktion …“), Methodik-Seite (Festlegung Arzneimittel, Absatz zur KI-gestützten Auswertung).
3. **Keine Neuberechnung über die Vorschau-Adresse** (`?limit=0`): Die Vorschau rechnet mit Engine 1.4.0, der Cron auf `main` noch mit 1.3.0; beide würden die Ergebnisse täglich gegenseitig überschreiben, und `reviewer` käme zurück. Neuberechnung erst nach dem Merge auf `main`.
4. **Seitenangaben (entschieden 06.10.2026, Variante A):** Der Methodik-Satz lautet jetzt „Jede Auswertung nennt die genaue Fundstelle.“ statt „… enthält Seitenangaben“. Grund: Nur 5 der 20 Pilotprüfungen nennen eine Seite; A2 nennt den Artikel der Satzung, B3 teils nur Item oder Note. Seitenangaben sind keine Pflicht; `sourceNote` nennt Dokument und Abschnitt, die Seite, wenn das Dokument Seitenzahlen hat.
5. **Prüfer-Angabe und KI-Text nicht mehr öffentlich lesbar (erledigt 06.10.2026):** `supabase_manual_reviews_privacy.sql` ausgeführt: Lese-Policy auf `manual_reviews` entfernt, `anon`/`authenticated` dürfen `manual_reviews` und `manual_reviews_due` nicht mehr lesen, `reviewer` aus allen gespeicherten Ergebnissen entfernt (`criteria[].review` und `purification.fundInterestReview`, 39 Stellen). Das Schema ist angepasst, ein erneutes Ausführen bringt die Freigabe nicht zurück. Test mit dem öffentlichen Schlüssel am 06.10.2026: `manual_reviews` und `manual_reviews_due` abgewiesen („permission denied“), 0 Vorkommen von `reviewer`, „KI-Entwurf“ oder `ai_draft` in den 31 gespeicherten Läufen; `screening_current` und `securities` weiter lesbar, Detailseite lädt.
6. **Prüfdatum im Prüfkasten (entschieden 06.10.2026):** wird wieder angezeigt, nur Monat und Jahr, am Ende der Zeile nach der Quelle: „· geprüft im Oktober 2026“ (aus `reviewed_at`).

Stand der A2/B3-Prüfung, Auslegungen, FMP-Lizenzfrage und nächste Schritte: siehe docs/UEBERGABE-2026-10-04.md

**Screener (nächste Schritte, Stand 02.10. abends):**
**Überholt am 18.10.2026, siehe 'Neuer Stand 18.10.2026'**
1. `ui-screening` prüfen (Vorschau) und auf `main` mergen. Die Seite ist nicht gestartet.
2. ~~`CRON_SECRET` erneuern~~ erledigt 06.10.2026. Noch offen: `SCREENING_DAILY_CALL_BUDGET` = 200 prüfen, Redeploy.
3. **A2/B3-Pilot** mit zehn Aktien (NVDA, JNJ, AAPL, AMZN, GOOGL, DIS, BRK-B, MSFT, KO, HD): KI liest Satzung und Segmentangaben, liefert Entwurf mit wörtlichem Zitat und Link, die Nutzerin kontrolliert alle zehn. Details: `docs/BRIEFING-A2-B3.md`. Stand 05.10.: Pilot durchgeführt (Abschnitt 4). Als Nächstes die Kandidatenabfrage ausführen. Achtung: Die Abfrage in `docs/BRIEFING-A2-B3.md` filtert noch mit `status <> 'nicht_konform'` und damit auch nach B1/B2/C1. Für den Prüfumfang vom 05.10.2026 (Abschnitt 4) darf sie nur Titel ausschließen, die eindeutig an A1 scheitern (noch anzupassen). Offen: B3-Häufigkeit (jährlich, quartalsweise oder nur Aktien mit verbotenen Segmenten quartalsweise), Wortlaut der Prüfer-Angabe (entschieden 06.10.2026, Abschnitt 4, „Manuelle Prüfungen“). Methodik-Seite (seit 06.10.2026, ersetzt den Platzhalter „KI-gestützte Prüfung mit Stichprobenkontrolle“): „Satzung und Umsatzsegmente werten wir mit KI-Unterstützung aus den Jahresberichten aus. Jede Auswertung nennt die genaue Fundstelle. Bevor ein Titel als ‚konform‘ gilt, prüfen wir die zitierten Stellen selbst nach.“ Regel dazu: Abschnitt 4, „Gegenprüfung“.
4. **Entfällt (Neue Ausrichtung 15.10.2026):** ~~Großer Lauf für alle Aktien außer Titeln, die eindeutig an A1 scheitern (Prüfumfang vom 05.10.2026, siehe Abschnitt 4, „A2/B3-Prüfung (Planung)“; bis 04.10. galt: alle, die nicht schon an A1/B1/B2/C1 scheitern), danach Stichproben alle paar Tage (5–10 Aktien, gezielt). Kontrollseite für Entwürfe (Zitat, Link, „bestätigt/korrigieren“) statt Eintragen per SQL. Methodik-Seite (seit 06.10.2026, ersetzt den Platzhalter „KI-gestützte Prüfung mit Stichprobenkontrolle“): „Satzung und Umsatzsegmente werten wir mit KI-Unterstützung aus den Jahresberichten aus. Jede Auswertung nennt die genaue Fundstelle. Bevor ein Titel als ‚konform‘ gilt, prüfen wir die zitierten Stellen selbst nach.“ Prüfer-Angabe (seit 06.10.2026): intern Kürzel (`AMI`) und `ai_draft`, öffentlich „Geprüft von der Tazkiyah-Redaktion …“ (Abschnitt 4, „Manuelle Prüfungen“).~~
5. Kleinigkeiten: `todo`-Felder in `src/screening/explanations.js` (D2 Tamattu'-Aktien, C3/SS 59), alle Fundstellen gegen den Standardtext prüfen, SS 21, 3/4/8 zur Prüffrequenz nachlesen, Feld `metrics` im Ergebnis (Sortierung nach B1/B2 ohne Positionszugriff), OpenFIGI-Börsenkennungen prüfen (`providers/openfigi.js`), AAOIFI J5 (neuere Fassungen von SS 21/27/35?), `api/fundamentals.js` entfernen oder auf die Engine umbauen (wird von der Oberfläche nicht mehr benutzt).
6. **Vor dem Launch:** echte Kurse statt Beispielwerten (seit 05.10. über die TradingView-Widgets; eigene Kurse über Tiingo geplant), Datenanbieter siehe „Datenanbieter (Entscheidung 05.10.2026)“ (ersetzt die frühere Frage nach FMP-Tarif und Display-Lizenz), ~~Free/Pro-Umfang~~ (entfällt 15.10.2026), Transparenz (KI-gestützte Prüfung nennen), A2/B3 für die gefragtesten Titel.
7. **Danach (Schritt 3):** Portfolio mit eigenen Positionen und Reinheit, Watchlist-Hinweise bei Statuswechsel (Tabelle `user_notifications`), Vergleich/Sektoren/Kalender auf den neuen Stand, Reinigung und Zakat anzeigen (brauchen B3), ISWD vollständig (Universum um ausländische Titel erweitern, mit Bezahltarif).
- Offene Auslegungsfragen: B3-Prüffrequenz (jährlich oder pro Quartalsbericht), Behandlung unklarer Segmente (aktuell „nicht geprüft“), Operating-Leasing als Schuld (aktuell ja), Gültigkeit von A2 (aktuell jährlich).

**Vor dem öffentlichen Start:**
1. Fundstellen (Abschnittsnummern der AAOIFI-Standards SS 21, 27, 35) gegen den Standardtext prüfen.
2. Alle Auslegungsentscheidungen von einer fachkundigen Person gegenlesen lassen.
3. Wortlaut auf der Seite prüfen: nicht „AAOIFI-konform“ oder „halal“, sondern „geprüft nach den Kriterien von AAOIFI SS 21, mit offengelegten Auslegungen“, dazu der Hinweis, dass es keine Fatwa und keine Anlageberatung ist.
4. Methodik-Seite (`#/methodik`) nennt alle Auslegungen sichtbar.

**Übrige offene Punkte (unverändert):**
- Backup-Strategie (Supabase Free vs. Pro / `pg_dump`)
- E-Mail ändern mit Bestätigung, Versand-Provider (Supabase vs. Resend/Postmark), gebrandete E-Mail-Templates
- Wöchentlicher E-Mail-Bericht (Tabelle `weekly_reports` und Cron existieren, Logik offen; Stand und Plan: Abschnitt 0, „Neu am 06.10.2026 (abends)“, Punkt „Wochenbericht“)
- Lokalisierung, OAuth (Google/Apple), 2FA, aktive Sitzungen, Konto löschen (serverlose Funktion mit Service-Role-Key)
- Portfolio an echte Nutzerkonten koppeln
- Reale AGB/Datenschutzerklärung (aktuell Platzhalter)

**Design (beim Design-Überarbeiten mit angehen):**
- `src/index.css` ist noch die Vorlage aus dem Vite-Starter: zentriert Text (`#root { text-align: center }`), setzt Absatzabstände auf null und färbt `h1`/`h2` im hellen Systemmodus fast schwarz. Diese Regeln liegen außerhalb der Tailwind-Layer und überschreiben Tailwind-Klassen. Die Methodik-Seite ist dagegen abgesichert (Inline-Stile für Überschriften, `pt-*` statt `mt-*` bei Absätzen), andere Seiten vermutlich nicht.
- Auf dem Handy startet die Sidebar seit 02.10. eingeklappt (erledigt). Offen: Zeitraum-Knöpfe des Kurs-Charts stehen bei 375 px Breite 5 px über (entfällt seit 05.10., der alte Chart ist entfernt); weniger „KI-Look“ im Gesamtdesign.
- TradingView-Widgets bei 390 px: TradingView kürzt in den Finanzdaten die Beschriftungen („Mar…“), die Werte bleiben lesbar. Kein seitliches Scrollen.
- In `stocks.js` wurde beim ETF die Replikation korrigiert ("Physisch (laut Jahresbericht 2025: optimierte Auswahl)"). Der Jahresbericht führt den Fonds als "non-replicating"; die iShares-Produktseite sagt "Replicated".

---

## 2. Tech-Stack & Setup

**Frontend:** React + Vite, Tailwind CSS v4, Recharts (seit 05.10. nirgends mehr eingebunden, Abhängigkeit noch in `package.json`)

**Backend/Infrastruktur:**
- **Supabase** — Auth (E-Mail/Passwort) + Postgres. Projekt heißt im Dashboard noch **"Amanah"** (rein kosmetisch). Region `eu-central-1`. Tarif: Free.
- **Vercel** — Hosting + Serverless Functions + Cron. Projekt **"tazkiyah"**, Produktions-URL `https://tazkiyah-project-kohl.vercel.app`. Automatisches Deployment bei Push auf `main`.
  - Crons (`vercel.json`): `/api/run-screening` täglich 3:00 UTC (`maxDuration` 60 s), `/api/notify-questions` täglich 5:00 UTC; `/api/generate-weekly-report` (früher montags 6:00 UTC) abgeschaltet seit 06.10.2026
  - Umgebungsvariablen: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `CRON_SECRET`, `FMP_API_KEY`, optional `SCREENING_FUNDAMENTALS_PROVIDER` (`fmp` Standard, `sec`, `sec_fmp`) und `SEC_USER_AGENT` (Pflicht bei `sec`/`sec_fmp`), ~~`TWELVE_DATA_API_KEY`~~ (entfernt am 08.10.2026, in Vercel löschen), `RESEND_API_KEY` und `QUESTIONS_NOTIFY_EMAIL` (Akademie-Fragen, ab Branch `akademie-fragen`); optional `CONTACT_NOTIFY_EMAIL` und `CONTACT_FROM_EMAIL` (Kontaktformular; `CONTACT_FROM_EMAIL` erst nach eigener Domain bei Resend, schaltet die Eingangsbestätigung ein); optional `SCREENING_DAILY_CALL_BUDGET` (Standard 200) und `OPENFIGI_API_KEY`

**Externe APIs:**
- ~~Twelve Data~~: entfernt am 08.10.2026 (`api/price-history.js` gelöscht, keine Anzeigelizenz; war seit 05.10. von der Oberfläche nicht mehr benutzt)
- Financial Modeling Prep Stable API (Fundamentaldaten). **Free-Tarif nur für Entwicklung/Test** (250 Abrufe/Tag, geteilt mit dem Wochenbericht). Vor dem öffentlichen Launch Wechsel auf einen Tarif, der öffentliche Anzeige und kommerzielle Nutzung erlaubt. Anbieter ist über die Adapter-Schicht austauschbar.
- OpenFIGI (deutsche Handelsplätze per ISIN, kostenlos)
- SEC / EDGAR (kostenlos, User-Agent mit Name und E-Mail Pflicht): 10-K und Satzung für A2/B3 (`scripts/sec-fetch.mjs`), Börse je Aktie (`scripts/sec-exchanges.mjs`). Abschlüsse per XBRL: SEC-Adapter `providers/sec.js` (seit 08.10.2026 auf Branch `sec-adapter`, noch nicht aktiv; ersetzt später FMP).
- TradingView-Widgets (kostenlos, mit Branding, nur nach Klick): Kurs-Chart und Finanzdaten auf der Detailseite.
- Tiingo Commercial: geplant (Kurse zum Stichtag), noch nicht gebucht. — **Überholt am 18.10.2026, siehe 'Neuer Stand 18.10.2026'**

**GitHub:** `github.com/amaal48/tazkiyah-project`

**Ordnerstruktur (Ergänzungen seit 17.09.):**

```
src/
  screening/
    parameters.js        — EINZIGE Quelle für Grenzwerte, Auslegungsparameter,
                            Ableitungsregeln, Produktausschlüsse, Pflichthinweise
                            (je Parameter: value, method, rationale, alternative, source)
    industryRules.js     — Branchengruppen für A1/A3/C2 + Kategorien verbotener Einnahmen
    engine.js            — Prüfung A→B→C→D (ETFs: G) → H, Purification, Zakat; reine Funktion
    runner.js            — Ablauf eines Cron-Durchlaufs (Budget, Abruf, Neuberechnung, ETFs, Universum)
    supabaseRepo.js      — Datenbankzugriff des Runners (Service-Role-Key)
    holdingsCsv.js       — Parser für ETF-Holdings-CSV
    providers/
      model.js           — anbieterneutrales Datenmodell (die Engine kennt nur dieses)
      fmp.js             — FMP-Adapter
      sec.js             — SEC-Adapter (EDGAR XBRL), Feldzuordnung in CONCEPTS (08.10., noch nicht aktiv)
      secFmp.js          — Modus sec_fmp: SEC-Zahlen + FMP-Kurs (nur Entwicklung/Vergleich)
      fixtures/          — gekürzte Beispielantworten für die Tests
      openfigi.js        — Handelsplätze per ISIN
    *.test.js            — Tests (engine, runner, holdingsCsv)
    explanations.js      — Erklärtexte in einfachen Worten je Prüfung, Prüfstufen, Kennzeichnungstexte
  components/
    MethodikPage.jsx     — Methodik-Seite (Prüfstufen-Grafik, alle Regeln, „Daten und ihre Grenzen“)
    StartPage.jsx        — Startseite (Überblick mit Karten)
    PortfolioPage.jsx    — Portfolio-Seite (Hinweis „folgt“)
    TradingViewWidget.jsx — TradingView-Widget und Zustimmungs-Platzhalter (05.10.)
    screening/           — ScreenerPage, ScreeningList, ScreeningDetail, CriterionPage, SourceLink,
                            StageDiagram, StatusBadge, StatusLegend, BasisLine, format.js,
                            MarketData.jsx (Abschnitt „Kurs und Marktdaten“, 05.10.)
  lib/
    screeningData.js     — lädt Liste, Detail und Verlauf aus Supabase (nie die Spalte inputs laden)
    hashRoute.js         — Hash-Adressen: #/  #/screener  #/aktie/AAPL  #/kriterium/b1  #/methodik
    tradingView.js       — TradingView-Symbol aus Ticker und Börse (getestet)
    tradingViewClient.js — Zustimmung (nur Arbeitsspeicher) und Farben der Widgets
docs/
  UI-UMBAU-SCHRITT-1.md  — Anweisung Oberfläche (Status, Detailseite, Erklärseiten)
  UI-STARTSEITE.md       — Anweisung Startseite/Screener/Methodik (Schritt 1b)
  BRIEFING-A2-B3.md      — Briefing für die A2/B3-Prüfung (neuer Chat)
api/
  run-screening.js       — täglicher Screening-Cron (manuell: ?limit=2&dryRun=1 oder ?tickers=AAPL,MSFT&force=1, nur mit CRON_SECRET)
  notify-questions.js    — tägliche Sammel-Mail mit neuen Akademie-Fragen und nicht gemeldeten Kontaktnachrichten über Resend (manuell: ?dryRun=1, nur mit CRON_SECRET)
  contact.js             — Kontaktformular (nur POST): prüfen, drosseln, speichern, Benachrichtigung über Resend
scripts/
  import-etf-holdings.mjs — node scripts/import-etf-holdings.mjs <csv> [ETF-Ticker] [Stichtag]
  sec-exchanges.mjs      — Börse je Aktie aus der SEC-Liste → supabase_securities_exchange.sql (05.10.)
  compare-sec-fmp.mjs    — Vergleich SEC- gegen FMP-Adapter (AAPL, MSFT, KO), inkl. B3/C1 über die Engine (08.10.)
supabase_schema_screening.sql — Schema für den Screener (wiederholbar)
supabase_securities_exchange.sql — Spalte securities.exchange anlegen und leere Felder füllen (wiederholbar)
supabase_seed_securities.sql  — Titel aus stocks.js anlegen (wiederholbar)
```

**Tests:** `npm run test:screening` (124 Tests seit 08.10.: engine, runner, holdingsCsv, providers/fmp, providers/sec), `npm run test:scripts` (29 Tests: A2/B3-Skripte, Börsen-Skript), `npm run test:lib` (9 Tests auf diesem Branch: TradingView-Symbole, Akademie-Fragen-Mail). Stand 05.10.: alle bestanden.

**Wo der Code liegt:** Lokal auf dem MacBook der Nutzerin (`~/Desktop/Website`), zusätzlich auf GitHub. Notion nur für Planung/Dokumentation.

---

## 3. Workflow-Erklärung

**Grundprinzip:** Nutzerin bespricht Wünsche in einem separaten Claude-Chat. Dort liefert Claude Code als herunterladbare Dateien (einzeln oder als ZIP mit Projektpfaden). Diese müssen **aktiv heruntergeladen** werden.

**Danach** in Claude Code, z. B.:
```
Suche in ~/Downloads die neueste Datei, deren Name mit "tazkiyah-..." beginnt und auf ".zip" endet, und entpacke sie in ~/Desktop/Website (Ordnerstruktur beibehalten, vorhandene Dateien überschreiben).
```

**Besonderheiten:**
- Nutzerin ist Vollzeitstudentin, ca. 20 h/Woche fürs Projekt, unregelmäßig.
- Immer präzise, nummerierte Anleitungen geben, keine Abkürzungen voraussetzen; bei Unklarheit kurz Schritt für Schritt.
- Kurze kritische Werte in Vercel Environment Variables im Zweifel von Hand eintippen (Copy-Paste hat schon unsichtbare Zeichen eingeschleust). Nach Änderungen an Vercel Environment Variables manueller Redeploy nötig.
- Jede gelieferte Datei wird vor Auslieferung syntaktisch geprüft und, wo möglich, getestet.
- SQL (Schema, Seeds, Importe, manuelle Prüfungen) läuft **nicht** über Claude Code, sondern manuell im Supabase SQL Editor. In SQL-Beispielen keine Platzhalter wie `JJJJ-MM-TT`, sondern echte Werte.
- Git commit/push führt die Nutzerin selbst aus bzw. lässt Claude Code es tun, wenn explizit darum gebeten.
- Manuelle Prüfungen: Claude kann Entwürfe aus Jahresberichten vorbereiten (hochgeladene PDFs werden vollständig durchsucht), die Entscheidung trifft die Nutzerin. Ab 02.10. geplant: KI-Vorprüfung mit Quelle und wörtlichem Zitat, Stichprobenkontrolle (siehe `docs/BRIEFING-A2-B3.md`).
- Seit 02.10. läuft der Umbau der Oberfläche direkt in Claude Code auf einem Branch (`ui-screening`) mit Vercel-Vorschau; Anweisungen stehen in `docs/UI-*.md`. Gemergt wird erst nach der Prüfung der Vorschau.
- Anweisungen für Claude Code immer als kopierfertige Codeblöcke geben. Die Nutzerin ist keine Entwicklerin: einfache Worte, nummerierte Schritte, erklären, was ein Befehl tut.
- Befehle mit Geheimwörtern nur in der normalen Terminal-App ausführen (nicht in Claude Code, nicht im Chat), z. B. `read -s CRON_SECRET`, dann `curl -s -H "Authorization: Bearer $CRON_SECRET" "https://tazkiyah-project-kohl.vercel.app/api/run-screening?..."`.
- Wenn die Nutzerin einen Satz wie „alles klar, mach das“ schreibt, ist das die Freigabe für den zuletzt besprochenen Vorschlag, nicht für mehr.

---

## 4. Sharia-Screening-Logik

**Grundsatz (festgelegt):** Wortlaut des AAOIFI-Standards zuerst. Wo der Text Spielraum lässt, gilt die vorsichtigere Variante. Grenzwerte werden nicht strenger gemacht als im Standard (30 % / 30 % / 5 %). Alle Werte, Begründungen und Quellen stehen in `src/screening/parameters.js` und auf der Methodik-Seite. Die Abschnittsnummern wurden am 30.09. gegen die AAOIFI-Gesamtausgabe 2017 (englisch) geprüft.

**Status:** konform nach AAOIFI SS 21 / nicht konform / nicht geprüft. Rangfolge: belegtes Durchfallen → nicht konform (auch wenn andere Daten fehlen); sonst fehlende oder unklare Daten → nicht geprüft; sonst konform. Fehlende Daten führen nie zu "konform". "Grenzwertig" und der Score entfallen.

**Prüfstufen (Aktien):**
- **A Tätigkeit:** A1 Kerngeschäft (Branchengruppen in `industryRules.js`: Ausschluss / manuelle Prüfung / Prüfung über B3; FMP über Branche und Beschreibung, SEC über SIC-Code), A2 Unternehmenszweck laut Satzung (manuell), A3 Gold-/Silber-/Währungshandel (Ausschluss)
- **B Kennzahlen:** B1 zinstragende Schulden inkl. Leasing ≤ 30 % der Marktkapitalisierung zum Bilanzstichtag; B2 Cash und alle Anlagen ≤ 30 % (außer Daten belegen Unverzinslichkeit); B3 verbotene Einnahmen (Zinserträge + Segmente aus manueller Prüfung, nach Kategorien) ≤ 5 % der Gesamteinnahmen (Umsatz + Zinserträge + sonstige Erträge). B1/B2 auf letztem Jahresabschluss UND letztem Quartal; B3 auf letzten 4 Quartalen UND letztem Jahresabschluss.
- **C Vermögensstruktur:** C1 reale Vermögenswerte und Rechte ≥ 33,3 % der Gesamtaktiva (Buchwerte als Näherung für Marktwerte, Goodwill zählt nicht, immaterielle Werte zählen, Forderungen aus dem laufenden Geschäft zählen seit 01.10. nach SS 59, 8/1 mit), C2 keine Nur-Cash-Unternehmen/SPACs, C3 keine Nur-Forderungs-Unternehmen (belegt über C1, so in der Doku festgelegt; SS 21, 3/18; SS 59, 8/1 und 8/3)
- **D Wertpapierart:** keine Vorzugsaktien mit finanziellem Vorrang, keine Tamattu'-Aktien, keine Anleihen
- **H Produktausschlüsse:** Margin, Leerverkauf, Leihe, Futures, Optionen, Swaps, Index-Derivate, gehebelte/inverse ETFs usw.

**ETFs:** G1 Look-through (jede enthaltene Aktie muss konform sein), G2 keine synthetische Replikation, G3 keine Wertpapierleihe, G4 keine Derivate, G5 Purification als gewichtete Reinigungsquote je 1.000 € (Mindestabdeckung 95 %, fehlender Teil wird mit gewichteter Durchschnittsquote hochgerechnet) plus fondseigene Zinserträge. G-Regeln sind Ableitungen und abschaltbar. Universum: nur UCITS-ETFs mit Basisinformationsblatt.

**Purification:** quartalsweise, Stichtag Quartalsende, unabhängig von Dividende/Gewinn (SS 21, 3/4/6/1–6). Erst berechenbar, wenn eine gültige B3-Segmentprüfung vorliegt.

**Zakat:** zakatpflichtiges Vermögen je Aktie (Cash + netReceivables + Vorräte) ohne Abzug von Verbindlichkeiten, Wert mit Abzug als Info; Fallback Nettogewinn minus Ausschüttungen der Periode.

**Universum Aktien:** nur Titel mit mindestens einem deutschen Handelsplatz (Prüfung per ISIN über OpenFIGI), gespeichert mit ISIN, Handelsplätzen und Prüfdatum.

**Manuelle Prüfungen:** Tabelle `manual_reviews` (Kriterien A1, A2, A3, **B1_LEASE**, B3_SEGMENTS, G2, G3, G4, G5_FUND_INCOME) mit `result` (`pass`/`fail`/`unclear`), `details` (jsonb), `source_url` oder `source_note` (mindestens eins), `reviewer`, `reviewed_at` und `basis_annual_period_end`. **Eine Prüfung gilt nur, wenn `basis_annual_period_end` genau dem aktuellen Jahresabschluss der Aktie entspricht** (`screening_current.annual_period_end`); sonst gilt sie als abgelaufen. Sie laufen ab, sobald ein neuer Jahresabschluss vorliegt (ETFs: neuer Fonds-Jahresbericht in `securities.fund_annual_report_date`). Arbeitsliste: View `manual_reviews_due`. B3-Beträge in `details.prohibitedRevenueByPeriod` mit Schlüsseln `"annual:JJJJ-MM-TT"` bzw. `"quarter:JJJJ-MM-TT"` und Kategorien aus `PROHIBITED_INCOME_CATEGORIES`; Zinserträge aus der GuV-Zeile nicht eintragen (zählt die Engine selbst). **B3-Ergebnis:** `pass` = keine verbotenen Segmente (Beträge 0), `fail` = Beträge je Periode für den Jahresabschluss und jedes der letzten vier Quartale müssen vorliegen, `unclear` = Aktie bleibt „nicht geprüft“ (gemischte oder unklare Segmente, so festgelegt in `prohibitedIncomeSources`). **A2-Ergebnis:** `pass`, `fail` oder `unclear` (unklar oder fehlend = „nicht geprüft“). `B1_LEASE`: `details {quarterPeriodEnd, leaseLiabilities}`, nur nötig wenn B1 wegen einer Leasing-Schätzung „nicht geprüft“ ist. **Prüfer-Angabe (Entscheidung 06.10.2026):** intern `reviewer` = Kürzel der prüfenden Person (`AMI`) und `ai_draft` (boolean, `true` = es lag ein KI-Entwurf vor; für alle Einträge aus `review-work/`), dazu `verification` (`full`/`sample`). Öffentlich nur „Geprüft von der Tazkiyah-Redaktion · vollständig geprüft“ bzw. „· stichprobenartig geprüft“ (aus `verification`, entfällt ohne) „· Quelle: <Fundstelle>“ (aus `source_note`, verlinkt mit `source_url`) „· geprüft im <Monat Jahr>“ (aus `reviewed_at`, am Ende der Zeile). `reviewer` und `ai_draft` werden nirgends auf der Website angezeigt und nicht ins Prüfergebnis übernommen (Engine 1.4.0). Die KI-Unterstützung wird nur einmal auf der Methodik-Seite erklärt, kein Hinweis auf KI an den Ergebnissen. Der frühere Wortlaut „KI-Entwurf (Claude), kontrolliert von …“ gilt nicht mehr.

**Cron-Ablauf (`api/run-screening.js`):** täglich. Holt Finanzdaten für nie geprüfte Titel bzw. wenn ein neues Quartal zu erwarten ist (8 Abrufe je Titel: Profil, 6 Abschlüsse, Kursverlauf; Tagesbudget 200 → ca. 25 Titel/Tag, erster Volldurchlauf ca. 3 Wochen). Bis 01.10. war CALLS_PER_TITLE fälschlich 7 → Budget wurde um 1 Abruf je Titel unterschätzt.. Rechnet nach neuen manuellen Prüfungen oder Parameter-/Engine-Änderungen aus gespeicherten Daten neu (0 Abrufe). Speichert nur geänderte Ergebnisse (`screening_runs`, Historie; Statuswechsel per Trigger in `screening_status_changes`, Hinweise an Watchlist-Nutzer in `user_notifications`).

**Cron-Befund (05.10.2026, in der Datenbank geprüft, nichts geändert):** Der Cron läuft und ruft die Titel alphabetisch ab (am 05.10. waren es 24). Von 61 bisher abgerufenen Aktien hatten aber nur 8 Erfolg (AAPL, AMZN, BA, BAC, JNJ, KO, MSFT, NVDA). 44 scheiterten mit **FMP 402** („im Tarif nicht enthalten“) beim Jahresabschluss (GuV, Bilanz oder Cashflow), 9 am 30.09. mit 429 (Tageslimit, werden erneut versucht). Laut FMP-Preisseite enthält der Free-Tarif nur „Profile and Reference Data“, Jahresabschlüsse erst ab Starter. Dass es bei einigen bekannten Aktien klappt, spricht für eine kleine freigegebene Auswahl im Free-Tarif (Schlussfolgerung aus dem Muster, nicht von FMP bestätigt). Jeder gescheiterte Titel verbraucht trotzdem bis zu 8 Abrufe und ruht danach 7 Tage. Warten hilft also nicht; Lösung ist der Anbieterwechsel (Abschnitt 1, „Datenanbieter“). Ungeklärt: warum am 02. und 03.10. nur je 2 Titel abgerufen wurden (`screening_api_usage` ist mit dem öffentlichen Schlüssel nicht lesbar).

**Schutz des Crons (01.10.):** Sperre gegen gleichzeitige Läufe (Tabelle `screening_lock`, Funktionen `acquire_screening_lock`/`release_screening_lock`), Abrufe werden vor jedem Titel atomar über `add_api_usage` reserviert, FMP-Fehler haben eine Art (`limit`/`premium`/`other`). Bei „Limit Reach“ bricht der Abruf ab, ohne Titel als fehlerhaft zu markieren. Sind Quartale oder der Kursverlauf im Tarif gesperrt, wird mit den Jahreswerten weitergerechnet (betroffene Prüfungen „nicht geprüft“), und der Titel wird erst nach dem nächsten erwarteten Jahresabschluss erneut abgerufen.

**Oberfläche (Entscheidungen 02.10.):** Statt der alten Bewertung drei Status (konform / nicht konform / nicht geprüft), kein Score, kein Stern, kein „Grenzwertig“, keine Zählung „x von y bestanden“; bei „nicht geprüft“ steht in Worten, was fehlt. Ein vierter Status „noch nicht bearbeitet“ entfällt (zeigt „Wird demnächst geprüft“). Hauptseite: Kopf mit Grundlage AAOIFI SS 21/27/35 (kein AAOIFI-Logo, Satz zur fehlenden Verbindung), Prüfstufen-Grafik, Legende, Filter, Liste mit Begründungszeile. Detailseite: Kriterien mit Werten, Abstand zur Grenze, Kennzeichnungen, Quellen. **Jede Quelle ist ein Link auf eine eigene Erklärseite je Prüfung** (`#/kriterium/b1`), Texte zentral in `src/screening/explanations.js` und `parameters.js`. Free/Pro-Abgrenzung später. Arbeitsanweisung für Claude Code: `docs/UI-UMBAU-SCHRITT-1.md`, Umbau auf Branch `ui-screening` (umgesetzt, noch nicht auf `main`). Texte in Akademie, FAQ und Glossar sind auf die drei Status umgestellt; `stocks.js` ist von der alten Bewertung bereinigt. Engine 1.3.0 liefert `result.headline` (Kurzfassung für die Liste). **Prüfer-Angabe an Ergebnissen (06.10.2026):** Die Detailseite zeigt an jeder manuellen Prüfung „Geprüft von der Tazkiyah-Redaktion · vollständig geprüft“ bzw. „· stichprobenartig geprüft“ und „· Quelle: …“ (Link) und am Ende „· geprüft im <Monat Jahr>“ (seit 06.10.2026); ohne Prüfer-Kürzel und ohne KI-Hinweis. Die KI-Unterstützung steht einmal auf der Methodik-Seite („Daten und ihre Grenzen“). Offen: `todo`-Felder in explanations.js (D2 Tamattu', C3 SS 59), Fundstellen gegen den Standardtext prüfen.
**Überholt am 18.10.2026, siehe 'Neuer Stand 18.10.2026'**

**Seitenstruktur (Schritt 1b, 02.10.):** Die Seite hat drei Adressen: `#/` (Startseite), `#/screener` (Filter und Liste) und `#/methodik`. Die Startseite stellt Tazkiyah kurz vor und verlinkt auf Screener, Portfolio, Berichte, Watchlist, Akademie und Methodik; „So wird geprüft“ (Prüfstufen-Grafik und die drei Status) steht in der Methodik. Die AAOIFI-Grundlage (SS 21, 27, 35) bleibt als eine Zeile auf der Startseite, mit Link zur Methodik, „nicht mit der AAOIFI verbunden“ und „keine Anlageberatung, kein Rechtsgutachten (Fatwa)“. Arbeitsanweisung: `docs/UI-STARTSEITE.md`.
**Überholt am 18.10.2026, siehe 'Neuer Stand 18.10.2026'**

**A2/B3-Prüfung (Planung):** Vorprüfung durch KI mit Quelle und wörtlicher Textstelle, Kontrolle durch die Nutzerin nach der Regel „Gegenprüfung (06.10.2026)“ (unten in diesem Abschnitt); Grenzfälle werden gelistet und von ihr separat geprüft. A2 jährlich, B3 geplant nach jedem Quartalsbericht (Fundstelle SS 21, 3/4/8 noch prüfen). Methodik-Seite und Prüfer-Angabe: siehe „Gegenprüfung (06.10.2026)“ und „Manuelle Prüfungen“ (Prüfer-Angabe). **Entfällt (Neue Ausrichtung 15.10.2026):** ~~**Prüfumfang (Entscheidung 05.10.2026):** A2 und B3 für alle Aktien prüfen, außer Titeln, die eindeutig an A1 scheitern (Ausschlussbranchen laut `industryRules.js`). Kein Vorfilter nach B1, B2 oder C1, weil diese Kennzahlen je Quartal schwanken und die Prüfung dann schon vorliegen soll. Geschätzt fallen 60 bis 70 Titel raus (Banken, Versicherungen, Kreditgeber, Rüstung, Glücksspiel, Alkohol, Tabak, Schweinefleisch), es bleiben ca. 430 bis 440, darunter 25 bis 30 sonstige Finanzdienstleister mit besonders aufwändigem B3. (Bis 04.10. galt: Nur Titel prüfen, die nicht schon an A1/B1/B2/C1 scheitern.) Kontrollseite statt reiner Eingabemaske (Entwurf, Quelle, Textstelle, „bestätigt/korrigieren“).~~

**A2/B3-Vorprüfung (Skripte, 03.10.):** `scripts/sec-fetch.mjs` holt je Aktie das jüngste 10-K und die Satzung von der SEC (EDGAR) nach `review-work/<TICKER>/`. Claude Code liest diese Texte und schreibt den Entwurf der Prüfung nach `review-work/<TICKER>/draft.json`. `scripts/review-sheet.mjs` erzeugt daraus den Kontrollbogen `review-work/kontrollbogen.md`, und `scripts/review-to-sql.mjs` erzeugt aus den bestätigten Entwürfen (`"confirmed": true`, Ergebnis pass oder fail) die SQL-Datei `review-work/insert-reviews.sql` für `manual_reviews`, die die Nutzerin selbst im Supabase SQL Editor ausführt. `review-work/` steht in `.gitignore`. Tests: `npm run test:scripts`. Ablauf und Regeln stehen in `docs/REVIEW-PILOT.md`.

**A2-Auslegung (Entscheidung 04.10.2026):** A2 prüft, ob die Satzung verbotene Geschäfte ausdrücklich zum Zweck macht (z. B. Bank-, Versicherungs-, Glücksspiel- oder Alkoholgeschäft als genannter Unternehmenszweck). Eine allgemeine Zweckklausel („jede rechtmäßige Tätigkeit“) oder eine Aufzählung allgemeiner Befugnisse (z. B. Wertpapiere halten, Schuldtitel ausgeben, Herstellungsverben wie „destillieren“ in einer allgemeinen Warenliste) gilt als pass. Ob das Geschäft selbst erlaubt ist, prüfen die anderen Kriterien (A1, B1, B2, B3, C1). Kurzform: „Zweck statt Befugnisse“, Anlass war Coca-Cola. Daraus folgt für die Entwürfe (wie in `docs/REVIEW-PILOT.md`): `pass`, wenn kein verbotenes Geschäft ausdrücklich Unternehmenszweck ist; `fail`, wenn eines ausdrücklich als Zweck genannt ist; `unclear` nur, wenn die Satzung fehlt, nur eine Änderungsurkunde ohne Zweckklausel oder nur ein Verweis vorliegt, oder wenn nicht erkennbar ist, ob ein verbotenes Geschäft Zweck oder nur Befugnis ist.

**B3-Regel Stichwort-Treffer (Entscheidung 04.10.2026):** Behaupte nie, etwas stehe nicht im 10-K, ohne es mit keyword-hits.md oder grep geprüft zu haben. Jeder Treffer in keyword-hits.md ist vor einem B3 pass zu bewerten; betrifft er ein eigenes Geschäft des Unternehmens, ist das Ergebnis unclear (oder fail, wenn die Beträge vorliegen). Fund aus dem Pilot: Der KO-Entwurf behauptete fälschlich, Alkohol werde im 10-K nicht erwähnt. Werkzeug: `node scripts/keyword-scan.mjs` schreibt je Aktie `review-work/<TICKER>/keyword-hits.md`.

### B3-Linie: strenge Auslegung (Stand 04.10.2026)
- Entscheidung von Amaal Ibrahim. Auslegung, keine Fatwa.
- Regel: Betreibt ein Unternehmen laut 10-K ein eigenes Geschäft, das verbotene Erträge enthalten kann (Kundenkredit, Finanzierungs- oder Kartenprogramme, Alkohol, Musik usw.), und werden diese Erträge nicht ausgewiesen, ist B3 unclear. Eigene Zinserträge aus Geldanlagen zählt die Engine selbst, sie führen nicht zu unclear.
- ~~Nicht eingeführt: eine Obergrenzen-Regel~~ Seit 12.10.2026 gilt die Obergrenzen-Regel (Abschnitt 0, „Festlegungen vom 12.10.2026“, Punkt 3).
- Folge im Pilot: HD, MSFT, KO, AAPL, AMZN, GOOGL und DIS stehen bei B3 auf unclear.
- Bedeutung in `manual_reviews`: `B3_SEGMENTS` = `fail` heißt „verbotene Segmente vorhanden, Beträge je Periode eingetragen“ (Jahresabschluss und letzte 4 Quartale), nicht „durchgefallen“. Die 5-%-Rechnung macht die Engine.

**A2/B3-Pilot, Ergebnis (04.10.2026):** Pilot (10 Aktien, 20 Prüfungen): A2 ohne inhaltlichen Fehler, eine veraltete Quelle (HD, Satzung von 2026). B3: zwei falsche pass (KO: Alkoholgeschäft, HD: Kredit an Kunden), beide erst durch die Stichwort-Suche gefunden, auch die Zweitlesung hatte sie übersehen. Folge: Stichwort-Suche und Summenprüfung sind Pflicht vor jedem B3 pass. Stand nach der B3-Linie: Nur NVDA und JNJ sind bei A2 und B3 gelöst (je pass). Bei MSFT wurde das eigene Finanzierungsprogramm erst durch die Stichwort-Suche v3.4 sichtbar.

**Gegenprüfung (Regel vom 06.10.2026, Amaal Ibrahim):** Jedes Ergebnis, das zu „konform“ führen kann (`pass`), wird vor der Freigabe vollständig gegengeprüft. Ergebnisse, die zu „nicht konform“ führen, dürfen per Stichprobe gegengeprüft werden. Festgehalten in `manual_reviews.verification`.
- Spalte `manual_reviews.verification` (`full` = alle zitierten Stellen vollständig gegengeprüft, `sample` = Stichprobe, `null` = Altbestand), mit Prüfregel. In `supabase_schema_screening.sql` ergänzt und als eigene Datei `supabase_manual_reviews_verification.sql` (Stand 06.10.: noch im SQL Editor auszuführen).
- `draft.json` hat je Prüfung das Feld `verification`, das die Nutzerin beim Bestätigen setzt (nie die KI).
- `scripts/review-to-sql.mjs` übernimmt `verification` in die Spalte. `pass` nur mit `full`, sonst übersprungen („pass ohne vollständige Gegenprüfung“); `fail` mit `full` oder `sample`; fehlt `verification`, wird übersprungen. Ablauf: `docs/REVIEW-PILOT.md`, Abschnitt 5 und 6.
- Stand 06.10.: Bei den sieben bestätigten Prüfungen (A2: HD, JNJ, KO, MSFT, NVDA; B3: JNJ, NVDA) steht `verification: "full"`; die Nutzerin hat sie vollständig geprüft.
- Die Fundstelle (`sourceNote`) wird auf der Website wörtlich als „Quelle“ angezeigt und wird bei der Gegenprüfung mitgelesen (Dokument, Artikel/Item/Note, ggf. Seite).

**Arzneimittel (Festlegung vom 06.10.2026, Amaal Ibrahim):** Verschreibungspflichtige Arzneimittel, auch Betäubungsmittel für den medizinischen Einsatz, gelten als Arzneimittel und fallen nicht unter „Drogen“. Die Gruppe „Drogen“ meint Rauschmittel für den Freizeitgebrauch, einschließlich Freizeit-Cannabis. Gilt für alle Pharmaunternehmen. Hinterlegt in `src/screening/industryRules.js` (Gruppe `drugs`, Feld `decision`); die Methodik-Seite zeigt sie bei den Branchen als „Unsere Festlegung (06.10.2026)“. Reine Anzeige, die Prüflogik ändert sich nicht.

**Datenversion (02.10.):** `INPUT_DATA_VERSION` (runner.js) = Stand der Datenaufbereitung; Ergebnisse mit älterem Stand (`inputs.dataVersion`, ersatzweise Feld `multiClassIssuer` = Version 2) werden einmal neu abgerufen, auch innerhalb der 7-Tage-Sperre. Grund: die 28 Titel vom 30.09. hatten keine Marktkapitalisierung und wären sonst bis ca. Mitte November nicht neu abgerufen worden. Bei Änderungen, die gespeicherte Eingangsdaten entwerten, hochzählen.

**Manueller Lauf (02.10.):** `/api/run-screening?tickers=AAPL,MSFT&force=1` ruft nur diese Ticker ab (max. 20), auch wenn ihre Daten frisch sind (sonst gilt die 7-Tage-Sperre); Budget und Sperre gelten wie sonst, Universumsprüfung entfällt. Antwort enthält `unknownTickers`. Aufruf nur mit CRON_SECRET (Terminal: curl mit Authorization-Header auf die Production-Adresse).

**Marktkapitalisierung (02.10., von der Nutzerin bestätigt, Entwicklungsphase):** FMP Free liefert `historical-market-capitalization` nur für die letzten ca. 65 Handelstage (mit `from` gesperrt), `historical-price-eod/light` dagegen auch Jahre zurück (getestet für 2025). Deshalb: Marktkapitalisierung zum Stichtag = Schlusskurs am Stichtag (sonst letzter Handelstag davor, max. 7 Tage) × Aktienzahl. Aktienzahl: Bestand am Periodenende, wenn eine Quelle ihn liefert (Adapter-Parameter `sharesAtPeriodEnd`, bisher keine Quelle); sonst gewichteter Periodendurchschnitt, dann als `datenabweichung` gekennzeichnet. Snapshot-Feld `marketCapSource` (`price_x_weighted_avg_shares` / `price_x_period_end_shares`); Flag `marktkapitalisierung_aus_kurs` bei B1/B2. Mehrere Aktiengattungen: erkannt an gleicher CIK im Universum (`inputs.profile.cik`, Runner-Feld `multiClassIssuer`); da die Stückzahl je Gattung fehlt, gelten B1/B2 dann als „nicht geprüft“, solange die Marktkapitalisierung selbst gebildet ist. Grenze: Gattungen, die nicht im Universum stehen (z. B. BRK-A neben BRK-B), werden so nicht erkannt → Stichprobe nötig. Anbieterwert (Bezahltarif) hat Vorrang und ersetzt die Näherung. Parameter `marketCapFromPrice`, auf der Methodik-Seite unter „Daten und ihre Grenzen“ vermerkt.

**Leasing im Quartal (02.10., von der Nutzerin bestätigt):** Weist ein Quartal Leasing nicht gesondert aus (Feld 0 oder fehlt), übernimmt `applyLeaseEstimate` (fmp.js) den Wert des letzten Jahresabschlusses (`balance.leaseEstimate`), Flag `leasing_geschaetzt`. Keine Ergänzung bei Leasing im Quartal > 0, bei `debtFieldsIncludeLeases` oder wenn der Jahresabschluss Leasing erkennbar in den Schuldenposten enthält (`totalDebt` ≠ Schulden + Leasing → Doppelzählung vermeiden). Entscheidet die Schätzung (B1 mit Leasing > 30 %, ohne ≤ 30 %), ist B1 „nicht geprüft“ (`leasing_schaetzung_entscheidend`) und der 10-Q wird von Hand geprüft: manuelle Prüfung `B1_LEASE` mit `details {quarterPeriodEnd, leaseLiabilities}`, gültig nur für dieses Quartal und den aktuellen Jahresabschluss (Constraint im Schema ergänzt; Eingabemaske folgt). Parameter `leaseQuarterEstimate` (abschaltbar).

Offen: FMP-Tarifwahl und Display-Lizenz vor Launch. Stichprobe gegen 10-K/10-Q: Apple und Microsoft erledigt (Kurs, Aktienzahl, Leasing, B1, B2, C1 stimmen); offen sind eine Mehrgattungs-Firma (GOOGL/GOOG) und BRK-B. Hinweis: Microsofts Leasing (88,5 Mrd. $) besteht zu zwei Dritteln aus Finanzierungs-Leasing; die Einstellung `leaseLiabilitiesAsDebt` zählt alle Leasingverbindlichkeiten als Schuld (vorsichtige Lesart, Auslegungsfrage bei Operating-Leasing).

**Supabase-Tabellen des Screeners:** `securities` (seit 05.10. mit Spalte `exchange`), `screening_lock`, `screening_runs` (+ View `screening_current`), `screening_status_changes`, `user_notifications`, `manual_reviews` (+ View `manual_reviews_due`), `etf_holdings`, `purification_amounts`, `screening_api_usage`.

---

## 5. Konventionen & Design

**Design B2 „Das Muster, hell“ (seit 16.10.2026, auf `main` seit Merge `8050ffe`; ersetzt Design B vom 05.10.2026).** Vorlagen: `tazkiyah-design-b2-startseite.html` und `tazkiyah-design-b2-anmeldung.html` (Entwürfe aus dem Design-Tool, nicht im Repository). Helles Theme, kein Dark Mode. Farben nur über CSS-Variablen im `<style>`-Block von `App.jsx` (keine generischen Tailwind-Farben wie `slate`/`zinc`, keine Hex-Werte außerhalb von `:root`; Ausnahme: Rückfallwerte in `src/lib/tradingViewClient.js`). Navigation als Kopfleiste (`src/components/SiteHeader.jsx`) mit Menü fürs Handy, keine Seitenleiste. Kein „KI“-Branding. Radikale Ehrlichkeit bei Demo-/Platzhalterdaten: Fehlendes wird als „folgt“ gekennzeichnet. Neutrale Formulierungen (keine Fatwas, keine Handlungsanweisungen).

**Farben (Vorgabe B2)**

| Variable | Wert | Verwendung |
|---|---|---|
| `--paper` (= `--bg`) | #F6F1E4 | Papier, Seitenhintergrund |
| `--surface` | #FBF8F0 | Fläche: Karten, Eingabefelder |
| `--green-deep` | #14352A | Dunkelgrün: gefüllte Knöpfe, grüne Bänder, Spitzbogen, Fußzeile, Überschriften (`--heading`) |
| `--primary` | #1F5A43 | Link-Grün, Text „konform“, Fokus (Hover #123828) |
| `--gold-line` | #C9A45C | Gold-Linie: Rosette, Spitzbogen-Linie, Kante unter Knöpfen |
| `--gold` | #B08A3E | Gold: Fries, äußerer Manuskript-Rahmen, Sterne. **Nicht als Textfarbe** (2,8 : 1) |
| `--gold-soft` | #7A5B1F | Gold-Text: Kicker, Tage im Kalender, kursive Hervorhebung |
| `--gold-light` | #E7CF95 | Hellgold auf Grün: Links und Zahlen auf grünen Flächen (8,8 : 1) |
| `--text` | #1A2621 | Text |
| `--text-soft` | #3B4842 | Text gedämpft |
| `--muted` (= `--faint`) | #56625C | grau: Nebenangaben (5,7 : 1 auf Papier) |
| `--border` (= `--line`) | #D9CDB0 | Linien, innerer Manuskript-Rahmen |
| `--control-border` | #B9AC8C | Eingabe-Rand |
| `--red-soft` | #8E2F22 | Rot: „nicht konform“, Fehler |

Abgeleitet (mit * im Code markiert): `--bg-deep`/`--track` #EFE7D3 (Hover, Balken), Statusflächen `--ok-bg`, `--bad-bg`, `--none-bg`, `--tile`, Text auf Grün gedämpft `--on-green-soft` #DCE5DF. Alte Namen (`--emerald`, `--amber`, `--faint` …) zeigen auf die neuen Werte, damit bestehende Seiten ohne Umbau mitziehen.

**Schriften:** Cormorant Garamond 500/600 und kursiv 500 (Überschriften, Klasse `font-display`; wirkt kleiner als Fraunces, deshalb größere Grundgrößen in `H1_STYLE` 2,75 rem / `H2_STYLE` 1,75 rem), Source Sans 3 (Text, 17 px), IBM Plex Mono nur für Zahlen und Kürzel (Ticker, Prüfungs-IDs, Formulare wie 10-K, Datumsspalten). Kicker (`.kicker`): 13 px, Großbuchstaben, Sperrung 0,14 em, `--gold-soft` – die einzige Stelle mit Großbuchstaben. Nichts unter 13 px.

**Bausteine** (`src/components/ornaments.jsx`, alle inline SVG mit `aria-hidden`, keine Bilddateien, keine Emojis):
- `Frieze`: goldenes Rautenband, unter der Kopfzeile und über der Fußzeile.
- `RosetteOverlay` / `GreenBand`: Rosettenmuster auf grünen Flächen, Deckkraft ca. 18–22 %.
- `ArchFrame`: Spitzbogen (grün, Rosette, goldene Innenlinie, optional doppelt), dehnt sich mit dem Inhalt.
- `ManuscriptFrame` (CSS `.manuscript`): doppelter Rahmen, außen Gold, innen helle Linie.
- `StarMark` (Logo) und `StarNumber` (Nummern, z. B. Schritte, Lektionen): achtzackiger Stern.
- Knöpfe `.btn-primary` (gefüllt Dunkelgrün, optional `.btn-gold-edge` mit goldener Unterkante) und `.btn-secondary` (Umriss Dunkelgrün): eckig, ohne Schatten, mind. 48 px hoch. `.chip` (Filter) eckig.
- Eingabefelder `.field`: eckig, Rand `--control-border`, mind. 50 px hoch, sichtbares Label (`.field-label`).
- Status (`StatusBadge`): Farbe plus Linie und Symbol, kein gefülltes Etikett.

**Verbote:** keine abgerundeten Ecken (keine `rounded-*`-Klassen), keine Schatten, keine Farbverläufe, keine Symbole in Kreisen oder Kacheln, keine Emojis, keine Bilddateien für Muster. Ordnung über Linien, Rahmen und Typografie.

**Barrierefreiheit:** Text mind. 4,5 : 1 (3 : 1 ab 24 px bzw. 18,7 px fett); am 16.10.2026 automatisch auf allen Seiten gemessen (Startseite, Tazkiyah 30, Aktien, Aktienseiten, Methodik, Methodik 2, Lernen mit allen Reitern, Kontakt, Erklärseite, Kalender, Berichte, Anmeldung): keine Unterschreitung. Tippflächen mind. 44 × 44 px, Fokus immer sichtbar (2 px `--primary`, auf Grün `--gold-light`). Bekannt: Der vorgegebene Eingabe-Rand #B9AC8C erreicht auf Papier nur 2,0 : 1 (für Feldränder werden 3 : 1 empfohlen); Felder haben deshalb immer ein sichtbares Label. Handy (390 px): kein seitliches Scrollen (die Tabelle der Aktiensuche scrollt in ihrem eigenen Kasten).

Design B (05.10.2026, `docs/UI-DESIGN-B.md`) gilt nicht mehr.

## Kontaktseite überarbeitet (03.12.2026, Branch `kontakt-ausbau`)

- Zweispaltig ab Desktop (links „Schreib uns“ mit drei Hinweisen und Links zu Methodik/Akademie, rechts Formular), auf dem Handy untereinander.
- Thema als Auswahlknöpfe (Radio-Gruppe mit fieldset/legend, Pfeiltasten, 44 px hoch) statt Auswahlliste.
- Neues Thema `pruefung` („Prüfung wünschen“) im Formular und in der Benachrichtigung (Betreff „Kontakt (Prüfung wünschen): …“). Gespeichert wird es weiter als `sonstiges` (`storedTopic()` in `src/lib/contact.js`), damit `contact_messages` unverändert bleibt.
- Nach dem Senden: Bestätigung mit Fokus auf der Überschrift, Knöpfe „Zur Startseite“ und „Weitere Nachricht schreiben“ (E-Mail und Name bleiben stehen).
- Eigene Domain (03.12.2026): **tazkiyah.de** bei IONOS (Mail Basic 5, Domain inklusive, 12 Monate Mindestlaufzeit), Postfach **kontakt@tazkiyah.de**. Bei Resend eingetragen (Region eu-west-1, nur Senden: DKIM `resend._domainkey`, MX/TXT `send`; Empfang aus, damit das IONOS-Postfach unberührt bleibt).
- Absender aller Mails über neue Variable `RESEND_FROM_EMAIL` (api/contact.js, api/notify-questions.js, api/publish-weekly-report.js; ohne sie weiter onboarding@resend.dev). Eingangsbestätigung an, sobald in Vercel `CONTACT_FROM_EMAIL` gesetzt ist (beide: `Tazkiyah <kontakt@tazkiyah.de>`).

## Eingangsbestätigung gestaltet (04.12.2026, Branch `bestaetigungsmail`)

- `buildConfirmation()` in `src/lib/contact.js` liefert Betreff, Text- und HTML-Fassung (Tabellen-Layout mit Inline-Styles, Papierton/Grün/Gold, Logo als PNG `public/mail/logo.png`, Knopf „Zur Akademie“, Link Methodik, Hinweis keine Anlageberatung/Fatwas). Weiterhin ohne Name und Nachrichtentext des Absenders (Missbrauchsschutz); enthalten sind nur Thema, Eingangszeit und Vorgangsnummer.
- Vorgangsnummer `TZ-XXXXXX` aus der ID (`contactReference()`), steht auch in der Benachrichtigung an uns, damit Anfrage und Bestätigung zusammenpassen.
- Logo und Links nutzen `SITE_URL` (optional, nach Umzug auf die Domain `https://tazkiyah.de` setzen), sonst die Vercel-Produktionsadresse. Das Logo erscheint erst, wenn `public/mail/logo.png` auf Production liegt.
- `sendResendEmail()` nimmt jetzt optional `html` an.
- Getestet 04.12.2026: gestaltete Bestätigung kommt im Posteingang an (iCloud), Logo, Thema, Eingangszeit und Vorgangsnummer korrekt; Absender Tazkiyah über tazkiyah.de, „Antwort an“ kontakt@tazkiyah.de.
- Offen: `SITE_URL` = `https://tazkiyah.de` in Vercel setzen, sobald die Domain mit der Website verbunden ist. Verständlichere Meldung bei der Grenze „3 Nachrichten je Adresse in 24 h“ (bisher dieselbe Meldung wie bei der Gesamtgrenze). Zum Testen Gmail-Adressen mit „+“ nutzen (z. B. name+test1@gmail.com), damit die Grenze nicht greift.
- Antworten von kontakt@tazkiyah.de aus Gmail: „Senden als“ mit smtp.ionos.de, Port 587, TLS.

## Newsletter zum Wochenbericht (04.12.2026, Branch `newsletter`)

**Stand:** gebaut und getestet (Tests, Build, Mails und Seiten gerendert), **auf Production aus**. Live erst mit Datenschutzerklärung (Newsletter, Resend, Speicherdauer).

- **Anmelden:** jeder mit E-Mail, ohne Konto (Abo-Feld auf `#/berichte/wochenbericht`, Spam-Falle `website`), zusätzlich das Häkchen bei Registrierung und im Profil (Profil: An- und Abmelden über `action: "konto"` mit Supabase-Token, nur mit bestätigter Konto-Adresse).
- **Double-Opt-in:** Mail „Bitte bestätige dein Abo“ mit Link `#/newsletter/bestaetigen?t=…` (48 h gültig, höchstens eine Mail je Adresse in 10 Minuten, insgesamt höchstens 50 in 10 Minuten). Bestätigt wird erst per Klick auf der Seite (Virenscanner rufen Links automatisch auf). Danach Willkommensmail.
- **Abmelden:** Link in jeder Mail (`#/newsletter/abmelden?t=…`, Knopf) und Header `List-Unsubscribe` + `List-Unsubscribe-Post` (ein Klick in Gmail/Apple Mail, POST auf `api/newsletter?abmelden=…`). Abmelden **löscht** den Eintrag.
- **Versand:** im Montags-Cron (`api/publish-weekly-report.js` → `sendNewsletter` in `src/weekly/publish.js`), an alle bestätigten Abonnenten in Paketen zu 100 (Resend Batch). `newsletter_deliveries` verhindert doppelten Versand; Fehler gehen per Mail an die Redaktion.
- **Dateien:** `supabase_newsletter.sql` (Tabellen `newsletter_subscribers`, `newsletter_deliveries`, RLS ohne Policies, pg_cron löscht unbestätigte nach 7 Tagen), `api/newsletter.js`, `src/newsletter/service.js` (+ Tests), `src/lib/newsletter.js` (Mails), `src/lib/mailLayout.js` (gemeinsamer HTML-Rahmen), `src/lib/newsletterClient.js`, `src/components/NewsletterPage.jsx`.
- **Schalter:** `NEWSLETTER_ENABLED=true` (Server: Anmelden und Versand) und `VITE_NEWSLETTER_ENABLED=true` (zeigt das Formular). Zum Testen beide nur für **Preview** setzen.
- **Grenzen:** Resend-Tarif begrenzt Mails pro Tag/Monat (vor dem Launch prüfen). Abmelden per Link setzt das Profil-Häkchen nicht zurück (nur der Eintrag wird gelöscht).
- Logo `public/mail/logo.png` am 04.12. durch die richtige Fassung (Cormorant, 346 × 84) ersetzt.
