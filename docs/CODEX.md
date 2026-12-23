# Übergabe für Codex (und andere Agenten)

Stand 23.12.2026. Diese Datei liest jeder Agent zuerst, dazu `AGENTS.md` und `UEBERGABE.md`.

## Projekt in drei Sätzen
LearnSum ist die Nachhilfe-Plattform von Gustav (Next.js 16.2.6, App Router, Postgres über postgres.js, Deploy auf Vercel aus `main` → https://nachhilfev2.vercel.app).
Maskottchen ist „Sumi“ (ein Σ mit Augen); seine Items aus dem Shop trägt er überall (globaler Skin, `lib/sumi-skin.ts`, `useDeko`).
Sprache der Oberfläche und der Kommunikation: Deutsch.

## Zusammenarbeit (wichtig)
- **Nie direkt auf `main` pushen.** Arbeite auf einem eigenen Branch `codex/<thema>` und pushe nur dort.
- Claude arbeitet parallel auf `claude/...`-Branches. Claude holt deinen Branch, testet lokal und übernimmt ihn erst nach Gustavs Ja nach `main`.
- Kleine, abgeschlossene Commits mit klarer deutscher Nachricht. Kein Umformatieren ganzer Dateien (große Diffs erschweren das Zusammenführen).
- Keine Passwörter, Schlüssel oder Tokens ins Repo. Keine Abrechnungsbeträge auf der Website.
- Nichts an `.env`, `middleware.ts`, Auth (`lib/auth*`, `app/api/auth*`) oder Datenbankschema ändern, ohne dass Gustav es ausdrücklich will. Neue Tabellen/Spalten: erst fragen, SQL separat liefern.
- Next.js 16 weicht von älteren Versionen ab: vor Code die passende Anleitung in `node_modules/next/dist/docs/` lesen.

## Prüfen vor dem Push
```bash
npx tsc --noEmit -p .
npx eslint <geänderte Dateien>
```
Vorbestehende ESLint-Fehler (z. B. `fetchData` vor Deklaration in `app/student/[id]/page.tsx`) sind bekannt, nicht deine.
Lokal starten: `npm install`, `npm run dev`. Für die Schülerseiten ohne Datenbank kann man `/api/**` im Browser-Test mocken und ein Cookie `auth_token` setzen.

## Wo was liegt
| Bereich | Dateien |
|---|---|
| Schüler-Dashboard + Tutorial (SumiTour) | `app/student/[id]/page.tsx` |
| LearnSum (Feed, Karten, Shop, Kisten) | `app/student/[id]/learnsome/page.tsx`, `lib/learnsome-shop.ts`, `app/api/learnsome/*` |
| Feed-Cache im Browser | `lib/ls-feed-cache.ts` |
| Sumi-Items (Bilder) | `public/learnsum/items/<id>.webp`, Platzierung in `lib/learnsome-shop.ts` (`place`) |
| Münze, Kisten, Rahmen | `public/learnsum/shop/` |
| Fokus-Timer (Web Component) | `public/fokus-timer/fokus-timer.js`, Seite `app/student/[id]/fokus/page.tsx` |
| Lernpfad-Prototyp | `app/student/[id]/lernpfad/page.tsx`, `app/components/lernpfad/*`, `lib/lernpfad-analysis.ts` |
| Glas-Icons | `app/components/GlassEffect.tsx`, Stile in `app/globals.css` (`.glass-ico`) |
| Lernreise (Live-Stunde) | `app/lernreise/*` |

## Offene Punkte (Auswahl, Gustav entscheidet die Reihenfolge)
- Items und Sums-Münze werden mit ChatGPT neu gezeichnet (Stil „weich-flach“, dünne Kontur `#1f4f5f`, Palette Petrol `#2f6f84`, Gold `#d69a35`, Off-White `#f6f3ec`). Neue PNGs → `.webp` mit transparentem Rand in `public/learnsum/items/`, Dateinamen unverändert; ggf. `place` nachjustieren.
- Kisten im gleichen Stil neu.
- Fokus-Zeit als Lernzeit/Sums zählen? (Vorschlag: alle ~30 s `POST /api/learnsome/time {day, sec:30}` während einer Fokus-Phase.) **Noch nicht entschieden – nicht bauen.**
- Lernpfad: weitere Pfade nach dem Muster von `lib/lernpfad-analysis.ts`; Fortschritt liegt bisher nur im localStorage.
- Lehrer-Übersicht aus `learnsome_reviews` (fällig, Wissensstand pro Thema).

## Wenn du fertig bist
Pushe den Branch und schreibe in die Commit-Nachricht oder in `docs/CODEX-LOG.md` kurz: was geändert, was getestet, was offen ist.
