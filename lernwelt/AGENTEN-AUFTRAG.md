# Auftrag für einen Agenten: ein Pfad

Je Agent genau ein Pfad. `<id>`, `<ID>` und `<Titel>` ersetzen, Rest so übergeben.

---
Baue den Lernpfad `<id>` („<Titel>“) der LearnSum-Lernwelt fertig. Arbeite auf dem Branch `claude/lw-<id>`, Start siehe `lernwelt/UEBERGABE-LERNPFADE.md`. Sprache: Deutsch, du-Form.

**Zuerst lesen:** `docs/CODEX.md`, `lernwelt/VORLAGEN.md`, `lernwelt/MERKSAETZE.md`, den Abschnitt zu `<id>` in `lernwelt/THEMEN.md` und im Lehrplan unter `lernwelt/lehrplan/`. Als Muster `m6` (Mathe) oder `c7` (Chemie): Inhalte und Übungen. Andere Dateien in `lernwelt/` brauchst du nicht.

**Diese Dateien gehören dir:**
- `lib/lernwelt/inhalte/<id>-<name>.ts`, `lib/lernwelt/uebungen/<id>.ts` (Karteikarten kommen später, nicht anlegen)
- `app/components/animation/szenen/<id>.tsx`
- `app/components/lernpfad/Skizzen<ID>.tsx` (nur, wenn du feste Bilder brauchst)
- `lernwelt/pruefung/<id>.md`

**In gemeinsamen Dateien nur deine Zeile ergänzen:** `index.ts` von Inhalten und Übungen, `register.tsx` und `Skizzen.tsx`. Direkt vorher neu lesen. Sonst nichts ändern, auch nicht `themen.ts`, `Aufgaben.tsx`, `globals.css` oder fremde Pfade.

**Animationen:** ausdrücklich erwünscht. Erst in `app/components/animation/register.tsx` schauen, was es gibt, dann eigene Szenen bauen. Vorher `lernwelt/ANIMATIONEN.md` lesen, als Muster `szenen/hauptsatz.tsx` und `szenen/elektrochemie.tsx`. Jeden Schritt als Standbild ansehen.

**Regeln:** Nur auf den eigenen Branch committen und pushen, nie auf `main`. Teilen sich mehrere Agenten einen Ordner, committet nur die Hauptsitzung. Keine fremden Dev-Server stoppen. Nichts an Anmeldung, Datenbank oder `.env`. Keine fremden Texte übernehmen. Unsicheres nicht raten, sondern melden.

**Fertig** ist der Pfad erst, wenn „Fertig heißt“ aus der Vorlage stimmt.

**Antwort (höchstens 20 Zeilen):** zuerst der Link zur Abnahmeseite `/lernwelt-vorschau/abnahme/<id>` auf der Vercel-Vorschau des Branches, dann Stationen mit Anzahl der Elemente, Ergebnis der drei Prüfbefehle, was nicht geprüft ist, neue Animationen, offene Fragen und neue Merksatz-Vorschläge.

---
## Ablauf
1. Höchstens 3 bis 4 Pfade gleichzeitig, sonst kommt die Durchsicht nicht hinterher.
2. Danach liest die Hauptsitzung jeden Pfad gegen und rechnet Stichproben nach. Ein Agentenbericht ist kein Beweis.
3. Dabei alle neuen Animationen auf einheitlichen Stil ansehen.
4. Gustav nimmt den Pfad über die Abnahmeseite ab (siehe `VORLAGEN.md`, „Abnahme“). Erst nach seinem Ja geht etwas auf `main`.
