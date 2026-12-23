# Übergabe Lernwelt „LearnSum Abi“ – Stand 23.12.2026

Branch: `claude/modest-archimedes-w4xoap` (alles gepusht). **Nichts davon ist auf `main`.** Merge nur nach Gustavs ausdrücklichem Ja:
`git fetch origin main && git merge-base --is-ancestor origin/main HEAD && git push origin HEAD:main`

## Was es gibt
- **Öffentliche Lernwelt** unter `/abi`, kostenlos, Mathe + Chemie, Abi Sachsen. Konzept `lernwelt/KONZEPT.md`, Themen 11/12 `lernwelt/THEMEN.md`.
- **Pfade mit Inhalt:** M1 Differentialrechnung (`lib/lernwelt/inhalte/m1-differential.ts`, Übungen + Karten), C5 Säuren/Basen (`c5-saeuren-basen.ts`). Fachprüfung: `lernwelt/pruefung/`.
- **Belohnung:** Karteikarten nur nach Lernzeit (keine Coins pro Karte); Sums für Zeit in Aufgaben mit Tagesmaximum; Stationsbonus bleibt. Kleine Startseite mit großem Sumi, Hinweisen, Motivation.
- **Datenbank:** eigene Postgres-DB über `LERNWELT_POSTGRES_URL` (`lib/lernwelt/db.ts`, Migrationen `lernwelt/supabase/migrations`).
- **Animationen:** Werkstatt `/lernwelt-vorschau/animationen` (`?nur=<id>` zeigt eine). Regeln und Stil in `lernwelt/ANIMATIONEN.md`.
  - Code: `app/components/animation/` – `Zeit.tsx` (Bühne, Schritte, `sanft`, `bahn`, KaTeX `K`/`Satz`/`tz`), `Raum3D.tsx` (SVG-3D mit Verdeckung), `stil.ts` (Farben), `szenen/` (analysis, vektoren, stochastik, chemie).
  - 17 Szenen: Sekante→Tangente, f′ entsteht, Riemann, Integralfunktion, Spurpunkte, Durchstoßpunkt, Schnittgerade, Spiegelung Punkt an Ebene, Gleichgewicht/Le Chatelier, Gesetz der großen Zahlen, Binomial σ, Galton-Brett.
  - **Stil entschieden:** hell, aber Farben und weiche Bewegung von 3Blue1Brown (manim-Palette, `smooth`-Übergänge, LaTeX). 3D-Stil `b3`. Keine Einzelfragen mehr zu Beispielen.
- **Lehrplan + simpleclub:** `lernwelt/lehrplan/` – Lehrpläne Mathe (Fassung 2004/2021) und Chemie (2025) aus dem Schulportal Sachsen, simpleclub-Themenlisten, Abgleich je Fach (`abgleich-mathe.md`, `abgleich-chemie.md`).
  - Vorbehalt: simpleclub.com ist im Cloud-Netz gesperrt; die Listen stammen aus Websuchen (Mathe Oberstufe ca. 70–90 %, Unterstufe 40–60 %; Chemie ca. 60–75 %). Für eine vollständige Liste simpleclub.com freigeben und die Sitemap auswerten.
  - Einzelne simpleclub-Seiten haben fachliche Fehler (laut Suchsnippets) – keine ungeprüfte Vorlage.
  - **Ergebnis Mathe:** Oberstufe 58 % passgenau bei simpleclub (82 % mit Teiltreffern), Sek I nur 40 % (62 %). Lücken = Chance für uns: Grenzwert/Stetigkeit, Hauptsatz und Integralfunktion, Normalverteilung (LK), Matrix·Matrix, Spiegelung an Ebene, Geradenscharen. Empfehlung: „Grundlagen-Pfad 0“ (Termumformung, Gleichungen, Potenzen, Funktionen, LGS, exp/ln) vor M1/M6.
  - **Ergebnis Chemie:** Sek I 54 % (83 %), GK 63 % (89 %), LK 57 % (84 %). Lücken: Komplexchemie (LK-Pflicht), Redoxgleichungen/Manganometrie, pH von Salzlösungen, Sulfat-/Ammonium-Nachweis, Amine, Chromatographie, Redoxreihe. Empfehlung: Vorstationen „Stoffmenge & Konzentration“ und „Redox als Elektronenübergang“; C2 (Oxidationszahlen) vor C7.

## Offen / nächste Schritte
1. **Gustav vor Go-live:** Supabase-GitHub-Integration (Arbeitsordner `lernwelt`), in Vercel `LERNWELT_POSTGRES_URL` selbst eintragen (nie im Chat), dann Merge auf `main` freigeben.
2. **Animationen:** restliche Szenen im festgelegten Stil entlang der Lehrpläne bauen (Vorschläge: Normalverteilung/Sigma-Regeln, Hauptsatz, Abstand Punkt–Ebene, Matrizen/Übergänge, Titration, galvanische Zelle, Energiediagramm). Dann in die Pfad-Stationen einbinden (bisher nur Werkstatt).
3. **Grundlagen nach simpleclub-Vorbild:** priorisierte Sek-I-Grundlagen aus den Abgleichen als Pfade/Stationen anlegen (siehe Abschnitt „Grundlagen, die wir zuerst brauchen“ in den Abgleich-Dateien).
4. **Weitere Abi-Pfade:** M6 Integral, C7 Elektrochemie; danach Einstufungstest, Shop, Domain.
5. **Entscheiden:** `THEMEN.md` führt in Pfad C10 Farbstoffe und Arzneimittel als Pflicht; laut Lehrplan sind das Wahlbereiche (LK 12, LBW 1/2).
6. Netz: simpleclub.com freigeben, um die ✗-Einträge zu prüfen (Sitemap).
7. Hydration-Warnung in `schnittgerade` trat einmal bei HMR auf – im Build prüfen.

## Lokal testen (ohne Produktivdaten)
Postgres lokal, DB `lw_test`:
`LERNWELT_POSTGRES_URL=postgres://postgres:lokal@127.0.0.1:5432/lw_test npx next dev -p 3100`
Animationen prüfen: Standbilder über `window.__animZeit(t)`, Rechenzeit ≤ 16 ms pro Bild, Formeln dürfen die Karte nicht sprengen (Regeln 8b, 21 in ANIMATIONEN.md).

## Regeln
- Commits als Claude mit Co-Authored-By-Trailer; Passwörter/Zugangsdaten nie eintragen; LearnSum-Artefakt nicht verändern.
- Nur auf eigenem Branch arbeiten; `main` nur nach Gustavs Ja. Codex: zuerst `docs/CODEX.md`.
- Beträge/Abrechnung nie auf der Website.
