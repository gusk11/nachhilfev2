# Übergabe nachhilfev2 ("LearnSum") – Stand 18.12.2026

Repo: gusk11/nachhilfev2 · Next.js 16.2.6 (AGENTS.md beachten: Docs in node_modules/next/dist/docs lesen) · Vercel-Deploy von `main` · Postgres · https://nachhilfev2.vercel.app

## Zuletzt erledigt: Tafelbild-Archiv
- Tafel (`Board.tsx`, Prop `save`, nur Lehrer): Kamera-Knopf rechts exportiert die Tafel (`exportToBlob`, PNG bis 2400 px, sehr volle Tafel → JPEG) + Vorschaubild (JPEG 520 px).
- Speicher: Tabelle `tafelbilder` in Postgres (bewusst nicht Vercel Blob, das ist öffentlich). Stunde, Pfad und Schüler-IDs ergänzt der Server aus dem Raum (`lernreise_lessons`), Station = aktueller Stationstitel.
- API: `GET/POST /api/tafelbilder` (Lehrer alle + Schülernamen, Schüler nur eigene; Speichern nur Lehrer), `GET/PATCH/DELETE /api/tafelbilder/[id]` (Bild `?size=thumb|full`, `&download=1`; Notiz; Löschen). Fremde Bilder → 404.
- `app/components/TafelArchiv.tsx`: Suche, Schüler (nur Lehrer), Thema, Zeitraum (aufklappbar), Ordnen nach Datum/Schüler/Thema, Großansicht mit ←/→, Notiz, Herunterladen, Löschen. Eingebunden als Tab „Tafelbilder“ im Lehrer-Dashboard und Icon 🖼️ auf der Schülerseite.

## Davor: Login + Lernreise-Layout
- Login-Seiten (`AuthShell`): Logo oben verankert (steht auf /, /schueler, /lehrer an derselben Stelle), „← Zurück zur Auswahl“ unter dem Formular, Anmelden-Knopf `okto-dark` (weiße Schrift), „© 2026“ entfernt.
- Lernreise: Lernpfad links (`md:order-first`), Tafel rechts. `FitBox` passt jede Station per CSS-zoom ins Fenster (ab md, Intervallhalbierung, min. 70 %, darunter Scrollen). Regelkarten zweispaltig.
- Bei 760 px Fensterhöhe scrollen noch Stationen 3 (Regeln üben), 13 (Startwert a + Graph) und 24 (Zinseszins-Vergleich + Graph); bei 900 px nur noch 24.

## Davor: Lernreise → Karten
- Pro Lernpfad ein Kartendeck `content/learnsome/_pfade/<pfad>.json`, Items mit `step` = Stationstitel. Expo-Deck angelegt (23 Einträge).
- Lernreise speichert pro Station zusätzlich `res:<Titel>` (0/1) im Raum.
- `lib/learnsome-decks.ts`: Schüler bekommen das Pfad-Deck jeder Stunde, an der sie teilgenommen haben (Status live/ended); Karten von Stationen mit 0 Punkten = `weak` → in „Heute“ zuerst, außerhalb des Tageslimits („Aus der Stunde: nochmal üben“).
- Achtung: Ergebnis ist pro Raum, nicht pro Schüler (Gruppe teilt sich die Punkte). Alte Stunden ohne `res:`-Keys liefern keine schwachen Stationen.

## Davor: LearnSum mit FSRS-Wiederholung
- `lib/srs.ts`: FSRS über `ts-fsrs` (wie Next Level Cards: keine Lernschritte, Retention 0,9, Fuzz, Tageswechsel 04:00), binär Nochmal/Gewusst, 15 neue Karten pro Tag, Serie (🔥), Karten-Keys `<deck>/<key>` (sonst Inhalts-Hash).
- DB (`lib/lernreise-db.ts`): `learnsome_cards` (Stand pro Schüler und Karte) + `learnsome_reviews` (Protokoll, Basis für spätere Lehrer-Übersicht).
- API: `GET /api/learnsome` liefert zusätzlich `cards` und `reviews`; `POST /api/learnsome/review {key, rating:1|3}` rechnet serverseitig, nur Schüler, nur Karten aus eigenen Decks.
- LearnSum: „Heute“-Leiste + Wiederholsitzung über alle Decks (MC mit gemischten Antworten, Intervall-Vorschau, „Nochmal“ kommt in der Sitzung wieder). Feed/Karteikarten führen Karten nur ein (erste Bewertung), planen aber nicht neu.
- Schülerseite: Kasten „LearnSum · Heute“ mit Anzahl, neu, Serie → `/learnsome?heute=1`.

## Davor (Commit c7d91c9)
- Lernreise "Exponentialfunktionen: vom Reel zum Zinseszins" (Pfad `expo`, 31 Schritte, ~60 Min, Sachkontext Reel-Views → Zinseszins): `app/lernreise/expo.tsx`, Bausteine in `expo-ui.tsx` (QuickSet mit Lösungsweg unter jeder Antwort, Plot, ParamExplorer, FitGame, SparPlot, RuleCards). Registriert in `paths.ts` + `BUILDERS` in `Lernreise.tsx`.
- Lehrertipp entfernt (`StepDef.tip` → `solution`). Lehrer: Pause/Weiter (shared key `paused`, Schüler sehen Pausen-Overlay) und "Lösung"-Fenster (LaTeX, nur Lehrer; Erkennung via `GET /api/lernreise/lessons?me=1`).
- Lehrer-Dashboard mobil neu: Icon-Tabs, "Stunde starten" rechts, Monatskalender (Tap-Chip → Bearbeiten/Verschieben/Löschen, Drag&Drop am Desktop), Abmelden-Icon, "+ Schüler" ganz unten, Abhaken/Rechnungs-Struktur und Erklärtexte raus.
- Ladeanimation überall = tanzendes Maskottchen (`Loading` in `app/components/Logo.tsx`).
- Mascot-Bewegungen auf Login/Startseite (`LogoMark`, `reactLogo`), Eingabefelder lesbar (okto-skin.css), Startseite mit Icons.
- LearnSum mobil: weicheres Feed-Scrolling, Karteikarten per Wischen blättern; Schüler-Header kompakt.
- Test-User hat das Analysis-Deck (`content/learnsome/test/analysis.json`). Nico/Tilman: Decks in `content/learnsome/{nico,tilman}/` (Learn-Some-Tab, nicht Stundenauswahl).

## Lernwelt „LearnSum Abi“
Liegt seit 23.12.2026 im eigenen Repo `gusk11/learnsum-lernpfade` (Vercel-Projekt `learnsum-lernpfade`). Hier nichts mehr dazu bauen.

## Offen / nächste Schritte
- Wünsche Gustav (18.12.), noch offen: (Pause und seitenweiter Laserpointer sind gebaut, im Browser noch nicht durchgetestet.)
- Lehrer-Dashboard: pro Schüler fällig/überfällig, Wissensstand pro Thema, schwächste Karten als Warm-up (Daten liegen in `learnsome_reviews`).
- Kartenformat an Next Level Cards angleichen (`key`, Gebiet), ein Generator für beide.
- Exponential-Stunde in Produktion einmal live testen: Dashboard → "Stunde starten" → Pfad wählen → Hannes + Justus → "Jetzt starten".
- Dashboard-Tabs nach den `!text-white`-Fixes (Heute-Punkt, aktives Tab-Icon) auf echtem Handy prüfen; Namens-Chips bei 390 px.
- Rechnungs-Tab bleibt; toter Code (`openSection==='schedule' && false`, Aktivitäts-/Anki-Modal) kann aufgeräumt werden.
- Weitere Mobile-Prüfung: Lernreise-Tafel, Schülerseite mit Daten.
- Vorbestehende ESLint-Fehler (2x "Cannot access variable before it is declared" in dashboard/quiz-Seiten) sind nicht von uns.

## Lokal testen (ohne Produktivdaten)
Postgres 16, Env: `POSTGRES_URL`, `TEACHER_PASSWORD`, `JWT_SECRET`; `npm run dev`; einmalig `/api/init` und `/api/init-files` aufrufen. Google Fonts nötig für Build (sonst in layout.tsx stubben, nicht committen).

## Regeln
Commits als Claude mit Co-Authored-By-Trailer; Passwörter nie eintragen; LearnSum-Artefakt nicht verändern.


## Pause und Laserpointer (18.12.)
- Lehrer kann eine Live-Stunde „Unterbrechen“ (Lernreise oder LessonStarter): Status `paused`, Tafelbild wird automatisch gesichert, Station gemerkt (`pausedAt`). „Fortsetzen“ schaltet wieder live, Schüler sehen solange eine Pause-Seite.
- Laserpointer wirkt auch über dem Lernpfad-Panel (Punkte relativ zu `[data-station]`, Kennung `<id>_p`).
- Noch nicht im Browser durchgetestet.

## Icons, Bearbeitungsmodus, Supabase (18.12.)
- Schülerseite: Emojis durch Strich-Icons ersetzt (`app/components/Icons.tsx`, `GlassIconButton` nimmt `icon`).
- Bearbeitungsmodus: In Vercel-Vorschauen (oder lokal mit `EDIT_MODE=1`) zeigt die Startseite „Als Lehrer rein“ / „Als Schüler rein“ ohne Passwort. Schüler = `EDIT_MODE_STUDENT` (Standard „Test“, wird bei Bedarf angelegt). Auf Production nie aktiv; in der Vorschau abschalten mit `EDIT_MODE=0`. Vor dem Merge auf main wieder entfernen.
- `supabase/learnsum-tabellen.sql`: alle neuen Tabellen zum einmaligen Ausführen im Supabase SQL Editor.
- `/api/learnsome/review` liefert jetzt die Kartendateien mit (outputFileTracingIncludes); Archiv und LearnSum zeigen Fehler statt endlos zu laden.
- Datenbank: eine gemeinsame Verbindung für die ganze App (`lib/pg.ts`, max 3, Leerlauf 20 s, prepare aus), statt eigener Pools in `lib/db.ts` und `lib/lernreise-db.ts`. Vermutete Ursache der langen Ladezeiten auf Vercel: zu viele dauerhaft offene Verbindungen zum Supabase-Pooler. Tabellen-DDL läuft nur noch, wenn eine Tabelle fehlt.
- Stunden-Starter: Tab öffnet sofort beim Klick (kein Popup-Block mehr), Fehler werden angezeigt. Bearbeitungsmodus nimmt den vorhandenen Schüler „TEST“.

## Maskottchen mit Mimik, Sprechblasen, Feed-Einrasten (18.12.)
- `public/learnsum-mark.js` (aus Gustavs LearnSome-Mimik-Paket, unverändert) + `app/components/Mascot.tsx`: `<Mascot expression listen follow />`, `mascot('joy')`, `<MascotSay>` (Sprechblase). Alte `reactLogo('yes'|'no')`-Aufrufe werden automatisch zu joy/unsure.
- Einsatz: Login (schaut beim PIN-Tippen weg, joy bei Erfolg, unsure bei Fehler, Sprechblase statt Untertitel), Schüler-Dashboard (Sprechblasen in Stundenplan, Dokumente, Hochladen, Tafelbilder), LearnSum (Maskottchen neben dem Fortschritt reagiert auf Antworten, celebrate am Ende), Lernreise (tired bei Pause/Unterbrechung, curious/celebrate in Start/Finale des Expo-Pfads).
- LearnSum-Feed: `snap-mandatory`, jede Karte genau eine Höhe, ein Wisch = eine Karte; lange Karten scrollen in sich.
- Die Maskottchen-Tour (Prompt in `docs/prompt-maskottchen-tour.md`) ist noch nicht gebaut.

## Sumi und Taschenrechner (19.12.)
- Das Maskottchen heißt **Sumi**. In der LearnSum-Wiederholung steht Sumi groß unter der Karte und sagt Hinweise und Lösungen (inkl. `explain`) in einer Sprechblase; im Feed ebenso nach der Antwort.
- Tafel: Knopf „Taschenrechner“ öffnet LearnPad (`public/learn-pad.js`, aus Gustavs Quellen neu gebaut, byte-identisch, 27 Tests grün; Lizenzen in `public/learn-pad-LIZENZEN.txt`) als schwebendes Fenster (`app/lernreise/Rechner.tsx`): am Balken ziehen, Ecke unten rechts für die Größe, Lage pro Gerät gemerkt. Geteilt: offen/zu und jede in Main eingegebene Rechnung gelten für alle im Raum (kv `calc:open`, `calc:log`); Rechnungen über die Integral-/Ableitungs-Formulare bleiben lokal.
- Tafel: die Knöpfe + und − rechts sind entfernt (Zoom per Finger/Mausrad, 1:1 bleibt).

## Landingpage (21.12., Branch `claude/landingpage`)
- Statische Seiten in `public/landing/`: `index.html` (unter `/landing`, Rewrite in `next.config.ts`), `impressum.html`, `datenschutz.html`. Bilder `duo/desk/avatar.webp`, Schriften selbst gehostet (`fonts.css`, `fonts/`), nutzt `/learnsum-mark.js` und `/film/*`.
- Kundenmeinungen (`#stimmen`): Kristian echt und wörtlich in der Mitte; Matthias, Hannes, Georg, Tim sind Beispieltexte, vor dem Livegang durch echte ersetzen.
- Aufbau (v4): Sale-Leiste + kleiner Sale-Hinweis unten links (max. 2× pro Besuch, auf dem Handy als einzeilige Pille), Hero (mobil: Bild zuerst, CTA direkt darunter), Idee mit aufklappbarer Leiste „Warum das funktioniert“ (3 Punkte + Vergessenskurve), LearnSum (3 Kernaspekte + Film), Demo mit einfachen Karten (Umdrehen + Antippen), Über mich, Stimmen, Sale-Angebot, Ablauf als Stationenpfad, Calendly-Erstgespräch (Fallback-Knopf), FAQ.
- Kontakt-E-Mail überall: nachhilfemitgustav@gmail.com; Geschäftsbezeichnung „Nachhilfe Gustav Kaufmann“; Kleinunternehmer (§ 19 UStG) im Impressum und in der Kosten-FAQ.
- Rechtstexte aus gustavkaufmannwebsite übernommen und auf Nachhilfe angepasst (Qualifikationen/Gewerbe, Kontaktformular, Linkseite, Social entfernt).
- Platzhalter: Rabatt −20 % und Bedingungen des Sales.

## Live-Stunde: schnellere Synchronisation, Folgen, Einblenden (25.12., Branch `claude/gallant-clarke-7at7y3`)
- Eine gemeinsame Abfrage (`shared.tsx`) holt Eingaben, Tafel und Laser: 300 ms, solange etwas passiert, sonst 1 s, im Hintergrund 4 s. Die Tafel (`Board.tsx`) hängt sich über `onScene`/`onLasers` an, eigene Abfragen gibt es dort nicht mehr.
- Server (`lib/lernreise-db.ts`): Schreiben in einer Anweisung; jede Abfrage liefert die letzten 4 s noch einmal mit (gleichzeitige Schreiber verlieren nichts mehr), `POST /api/lernreise` gibt die Zeitmarken zurück (eigene Eingaben werden nicht mehr von älteren Ständen überschrieben).
- Bilder, die per Strg+V oder Ziehen auf die Tafel kommen, werden jetzt hochgeladen (vorher sahen andere nur einen leeren Rahmen). Im Browser noch nicht getestet.
- „Alle zu mir“ ist ein Schalter: solange an, folgen alle der Ansicht des Lehrers (`board:follow`).
- Einblenden (`Einblendung.tsx`, Knopf an der Tafel, nur Lehrer): HTML/SVG-Code, Bild oder Link (Labor, Lernpfade) für alle in einem Fenster. kv `show`, `show:list`; Inhalt in `lernreise_files`. Adresse der Lernpfade-App: `NEXT_PUBLIC_LERNPFADE_URL` (Standard `https://learnsum-lernpfade.vercel.app`, bitte prüfen).
- Optional: `supabase/lernreise-index.sql`.
- Offen: echte Gleichzeitigkeit über Supabase Realtime; gemeinsamer Zustand in eingeblendeten Lernpfaden/Laboren (dafür muss die Lernpfade-App den Raum kennen).

## Echtzeit und wöchentliche Abrechnung (25.12.)
- Echtzeit (`app/lernreise/realtime.ts`, `shared.tsx`): mit `NEXT_PUBLIC_SUPABASE_URL` und `NEXT_PUBLIC_SUPABASE_ANON_KEY` (Vercel) gehen Eingaben, Tafel und Laser über Supabase Realtime (Broadcast, Kanal `lernreise:<raum>`) direkt an die anderen; Anzeige „● live · Echtzeit“. Ohne die Angaben oder bei Verbindungsproblemen läuft die Abfrage wie bisher. Gespeichert wird weiter über `/api/lernreise`. Getestet gegen einen lokalen Nachbau des Realtime-Servers, noch nicht gegen das echte Supabase.
- Abrechnung: geplante Claude-Aufgabe „Wöchentliche Nachhilfe-Abrechnung“ (sonntags 19:43, Umgebung `nachhilfev2`): holt `/api/abrechnung` der Woche, erstellt Rechnungen mit dem Skill `rechnungnachhilfe`, legt Gmail-Entwürfe an, sendet nie.

## Lernpfade-App eingebunden: Proxy, Konten, automatische Anmeldung, gemeinsames Fenster (25.12.)
- **Proxy** (`next.config.ts`, afterFiles-Rewrites): `/labor`, `/abi/*`, `/api/abi/*`, `/lernwelt-vorschau/*`, fehlende Dateien unter `/learnsum/*`, `/lernwelt/*` und `/_next/static/*` kommen von der Lernpfade-App (`LERNPFADE_URL`, wird beim Build gelesen; Standard `https://learnsum-lernpfade.vercel.app`). Eigene Seiten und Dateien haben immer Vorrang; deren `/` und `/test` sind nicht eingebunden. Am Repo `learnsum-lernpfade` wurde nichts geändert.
- **Konten** (`lib/lernpfade-bruecke.ts`, Tabelle `lernpfade_konten`, SQL in `supabase/lernpfade-konten.sql`): je Schüler Name + PIN des Kontos dort (0 = Beispielkonto des Lehrers), PIN mit AES-256-GCM verschlüsselt (Schlüssel aus `JWT_SECRET`; ändert sich der, müssen die PINs neu eingetragen werden). `GET/POST/DELETE /api/lernpfade/konto` (Lehrer; `?me=1` für jeden). Beim Speichern wird einmal geprüft; scheitert die Anmeldung, steht der Grund in `fehler` und es wird nicht erneut versucht (sonst sperrt die Lernpfade-App das Konto nach 5 Versuchen für 15 Minuten).
- **Anmeldung**: `GET /api/lernpfade/anmelden?weiter=/abi/…` (bzw. `POST` für die Live-Stunde) meldet serverseitig dort an und setzt deren Cookie `lw_sitzung` auf unserer Adresse, dazu `lw_bruecke` (wem die Sitzung gehört). Angelegt wird dort nie etwas. Nutzerwechsel am selben Gerät: Abmelden beendet die Sitzung (`app/api/auth/logout/route.ts`), außerdem räumen die Schülerseite und die Anmelde-Route eine fremde Sitzung weg.
- **Oberfläche**: Schülerseite mit Icons „Lernpfade“ (nur mit Konto) und „Labor“ (neuer Tab). Lehrer: `app/components/LernpfadeKonten.tsx` (ohne Props nutzbar, optional `students`), **noch nicht im Dashboard eingehängt**.
- **Live-Stunde** (`Einblendung.tsx`, neu `LernpfadFenster.tsx`): Auswahl Fach → Pfad → Station und Animationen aus `lib/lernpfade-liste.ts` (neu erzeugen: `node scripts/lernpfade-liste.mjs <Klon von learnsum-lernpfade>`). „Station/Pfad einblenden“ zeigt allen die Vorschau (Station gleich offen), „Im eigenen Konto öffnen“ öffnet `/abi/pfade/<id>` je Teilnehmer im eigenen Konto (ohne passendes Konto: Vorschau). Im Fenster des Lehrers: „Alle folgen mir“ (Adresse + Scrollstand, kv `show:follow`, `show:nav`, `show:scroll`) und „Zeiger“ (roter Punkt, kv `show:zeiger`).
- **Grenzen**: Was innerhalb einer Seite der Lernpfade-App passiert (offene Station, Antworten, 3D-Labor), wird nicht gespiegelt; dafür müsste die Lernpfade-App selbst den Raum kennen. Der Zeiger stimmt nur bei ähnlicher Fensterbreite genau (die Seiten brechen je nach Breite anders um).
- **Lokal testen**: Lernpfade-App mit eigener Datenbank auf Port 3100 als Produktions-Build starten (`next build && next start -p 3100`, im Dev-Modus überschneiden sich die Namen der Skriptdateien), hier `LERNPFADE_URL=http://localhost:3100` in `.env.local`.
- **Auf Vercel noch zu prüfen**: ob die `/_next/static`-Dateien und `/_next/image` der Lernpfade-App über die Rewrites ankommen (lokal mit `next build && next start` geht beides).
