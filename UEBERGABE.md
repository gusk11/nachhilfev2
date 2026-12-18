# Übergabe nachhilfev2 ("Learn Some") – Stand 18.12.2026

Repo: gusk11/nachhilfev2 · Next.js 16.2.6 (AGENTS.md beachten: Docs in node_modules/next/dist/docs lesen) · Vercel-Deploy von `main` · Postgres · https://nachhilfev2.vercel.app

## Zuletzt erledigt (Commit c7d91c9)
- Lernreise "Exponentialfunktionen: vom Reel zum Zinseszins" (Pfad `expo`, 31 Schritte, ~60 Min, Sachkontext Reel-Views → Zinseszins): `app/lernreise/expo.tsx`, Bausteine in `expo-ui.tsx` (QuickSet mit Lösungsweg unter jeder Antwort, Plot, ParamExplorer, FitGame, SparPlot, RuleCards). Registriert in `paths.ts` + `BUILDERS` in `Lernreise.tsx`.
- Lehrertipp entfernt (`StepDef.tip` → `solution`). Lehrer: Pause/Weiter (shared key `paused`, Schüler sehen Pausen-Overlay) und "Lösung"-Fenster (LaTeX, nur Lehrer; Erkennung via `GET /api/lernreise/lessons?me=1`).
- Lehrer-Dashboard mobil neu: Icon-Tabs, "Stunde starten" rechts, Monatskalender (Tap-Chip → Bearbeiten/Verschieben/Löschen, Drag&Drop am Desktop), Abmelden-Icon, "+ Schüler" ganz unten, Abhaken/Rechnungs-Struktur und Erklärtexte raus.
- Ladeanimation überall = tanzendes Maskottchen (`Loading` in `app/components/Logo.tsx`).
- Mascot-Bewegungen auf Login/Startseite (`LogoMark`, `reactLogo`), Eingabefelder lesbar (okto-skin.css), Startseite mit Icons.
- Learn Some mobil: weicheres Feed-Scrolling, Karteikarten per Wischen blättern; Schüler-Header kompakt.
- Test-User hat das Analysis-Deck (`content/learnsome/test/analysis.json`). Nico/Tilman: Decks in `content/learnsome/{nico,tilman}/` (Learn-Some-Tab, nicht Stundenauswahl).

## Offen / nächste Schritte
- Exponential-Stunde in Produktion einmal live testen: Dashboard → "Stunde starten" → Pfad wählen → Hannes + Justus → "Jetzt starten".
- Dashboard-Tabs nach den `!text-white`-Fixes (Heute-Punkt, aktives Tab-Icon) auf echtem Handy prüfen; Namens-Chips bei 390 px.
- Rechnungs-Tab bleibt; toter Code (`openSection==='schedule' && false`, Aktivitäts-/Anki-Modal) kann aufgeräumt werden.
- Weitere Mobile-Prüfung: Lernreise-Tafel, Schülerseite mit Daten.
- Vorbestehende ESLint-Fehler (2x "Cannot access variable before it is declared" in dashboard/quiz-Seiten) sind nicht von uns.

## Lokal testen (ohne Produktivdaten)
Postgres 16, Env: `POSTGRES_URL`, `TEACHER_PASSWORD`, `JWT_SECRET`; `npm run dev`; einmalig `/api/init` und `/api/init-files` aufrufen. Google Fonts nötig für Build (sonst in layout.tsx stubben, nicht committen).

## Regeln
Commits als Claude mit Co-Authored-By-Trailer; Passwörter nie eintragen; LearnSum-Artefakt nicht verändern.
