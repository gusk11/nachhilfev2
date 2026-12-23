# Übergabe: Animationen der Lernwelt (Stand 23.12.2026)

Auftrag für einen eigenen Chat, der **nur an den Animationen** arbeitet. Ein zweiter Chat baut gleichzeitig Aufgaben, Layout, Karten und Pfadansicht.

## Worum es geht
LearnSum ist eine kostenlose Lernwelt für Mathe und Chemie (Gymnasium Sachsen, Kl. 7–12) mit Lernpfaden aus Stationen. Der Testpfad ist `ch9-1` „Saure, basische und neutrale Lösungen“ (Chemie Kl. 9). An ihm legt Gustav fest, wie alle späteren Pfade aussehen. Deshalb sollen die Animationen hier richtig gut werden, bevor weitere Pfade entstehen.

## Arbeitsweise
- Ordner `D:\ClaudeCode\nachhilfev2`, Branch `claude/modest-archimedes-w4xoap`. **In genau diesem Ordner arbeiten, kein neuer Worktree:** Der Umbau ist noch nicht committet und fehlt dort.
- **Deine Dateien:** `app/components/animation/**` und `lernwelt/ANIMATIONEN.md`. Alles andere gehört dem anderen Chat, auch `lib/lernwelt/**`, `app/components/lernpfad/**` und `app/globals.css`.
- Nicht den Branch wechseln, kein `stash`, kein `reset`. Commit und Push erst, wenn Gustav es sagt, und dann nur die eigenen Dateien.
- Zuerst lesen: `AGENTS.md`, `lernwelt/ANIMATIONEN.md` (Stil und Regeln). Die Regeln 3 bis 5 dort (Schleife, Abspielleiste, Standbild) sind durch die Schrittsteuerung unten überholt, bitte anpassen.

## Referenzanimationen
Ansehen unter `http://localhost:3100/lernwelt-vorschau/animationen`, einzeln mit `?nur=<id>`. Läuft kein Server: `npx next dev -p 3100`.

| id | Datei | Wofür Vorbild |
|---|---|---|
| `naoh-loesen` | `szenen/chemie9.tsx` | Teilchen sauber gezeigt, Messgeräte erscheinen erst, wenn es um sie geht |
| `neutralisation` | `szenen/chemie9.tsx` | Vorgang im Glas, pH-Wert, Wärme und Leitfähigkeit nacheinander |
| `ph-skala` | `szenen/chemie9.tsx` | gerade neu: nur Skala und ein Glas, ein Gedanke je Schritt |

Gustav gefallen Stil und Bewegung („sauber, clean, sehr schön“). Der Stil bleibt: heller Grund, Farben von 3Blue1Brown.

## Was Gustav will
1. **Wenig auf einmal.** Das Auge muss wissen, wohin. Ein Gedanke je Schritt, Neues erst einblenden, wenn der Satz davon spricht.
2. **Nichts zeigen, was noch nicht eingeführt ist.** Beispiel: In der alten pH-Skala standen Konzentrationen, obwohl sie nie erklärt wurden.
3. **Aktiv weiterklicken.** Jeder Schritt läuft einmal und hält an, „Weiter“ wird hervorgehoben, „Zurück“ geht immer.
4. **Zeigen statt schreiben.** Merktexte werden zu Bildern: weißer Feststoff, zieht Wasser an, ätzend mit Gefahrensymbol.
5. **Handy und Desktop** müssen beide funktionieren.

## Technik
`Buehne` in `Zeit.tsx` bekommt `dauer` und `schritte: { ab, text }[]`. Ein Schritt läuft ab `ab` und hält kurz vor dem nächsten an, der letzte bei `dauer`. Bewegung also immer **zwischen** `ab` und dem nächsten `ab` unterbringen, sonst passt das angehaltene Bild nicht zum Satz. Sind alle Schritte gesehen, gibt der Lernpfad „Verstanden“ frei (`AnimFertig`). Neue Szenen in `register.tsx` eintragen. `window.__animZeit(t)` springt für Standbilder zu einer Zeit.

## Aufgaben
**1. Die drei Referenzen mit Gustav verfeinern.** Er hat noch kleine Wünsche dazu, also zuerst fragen, was ihn stört.

**2. Diese Szenen neu bauen.** Die ids bitte genau so übernehmen, der andere Chat bindet sie damit in den Pfad ein:

| id | Inhalt |
|---|---|
| `indikator-farben` | Drei farblose Lösungen (Essig, Wasser, Seifenlauge), je ein Tropfen Universalindikator, dann ein Glas nach dem anderen: orange, grün, blau |
| `ph-teilchen` | Reines Wasser: gleich viele H₃O⁺ und OH⁻. Sauer: mehr H₃O⁺. Basisch: mehr OH⁻ |
| `ph-zehn` | Ein pH-Schritt = Faktor 10: 1, 10, 100 Punkte bei pH 3, 2, 1 |
| `naoh-stoff` | Weiße Plätzchen, ziehen Wasser aus der Luft an und zerfließen, stark ätzend (GHS05), Schutzbrille und Handschuhe |
| `hydroxide` | NaOH, KOH, Ca(OH)₂: Ladungen gleichen sich aus, in Wasser trennen sich die Ionen, immer bleibt OH⁻ |
| `protonenuebergang` | Nahaufnahme: H⁺ springt von H₃O⁺ zu OH⁻, es entstehen zwei H₂O, Wärme wird frei |
| `salz-eindampfen` | Na⁺ und Cl⁻ in Lösung, Wasser verdampft, Ionen ordnen sich zum Kristall |
| `salznamen` | Säure → Säurerest → Name: Chlorid, Sulfat, Nitrat, Phosphat, eine Zeile je Schritt |

**Neue Wünsche von Gustav (23.12., abends)**
- `ph-zehn` als **einfaches Balkendiagramm**: je Säule ein pH-Wert, Höhe = Menge H₃O⁺ (linear, nicht gestaucht), gern als wachsender Stapel. Der Sprung mal 10 soll ins Auge fallen.
- Neue Szene `leitfaehigkeit`: **Warum leitet H₃O⁺ so viel besser?** Erst zeigen, wie viel (Säulen, gerundet in S·cm²/mol: H₃O⁺ 350, OH⁻ 199, Cl⁻ 76, Na⁺ 50, also H₃O⁺ etwa 7-mal Na⁺). Dann warum: Na⁺ muss selbst durchs Wasser wandern, beim H₃O⁺ wird nur ein Proton von Molekül zu Molekül weitergereicht. Ist im Pfad (Station Neutralisation) schon eingebunden, bis dahin steht dort eine Skizze.
- Hydratation (`naoh-loesen`): genauer zeigen, wer wen umhüllt. Wasser nicht als Punkt, sondern als Molekül in passender Größe: O zeigt zu Na⁺, H zeigt zu OH⁻. Teilladungen δ+ und δ− erst in der Oberstufe, in Kl. 9 reicht die Ausrichtung.
- **Gefahrstoffe immer mit den echten GHS-Piktogrammen**, nicht nachzeichnen: `public/lernwelt/ghs/ghs01.svg` bis `ghs09.svg`, in der Szene `<image href="/lernwelt/ghs/ghs05.svg" … />`. Betrifft hier `naoh-stoff`.
- Allgemein: „Immer visualisieren“ steht im Vordergrund. Das Durchklicken mit „Weiter“ gefällt ihm.

Hinweis: In `Zeit.tsx` wurden um 18:36 zwei Fehler behoben: Text ragte am Handy aus der Karte, und `text-white` wird von `.okto-skin` dunkel gefärbt (deshalb `text-[#fff]`).

**3. Die übrigen 12 Szenen** (Analysis, Vektoren, Stochastik, Gleichgewicht) laufen jetzt auch in Schritten, wurden so aber noch nicht angesehen. Prüfen, ob Bild und Satz an jedem Haltepunkt zusammenpassen.

**Später, noch nicht bauen:** Titration mit zwei Bildern, links das Geschehen in der Lösung, rechts entsteht die Kurve. Das will Gustav einzeln besprechen.

## Fertig heißt
Jeder Haltepunkt am Desktop und bei 375 px Breite angesehen, keine Formel ragt heraus, Fakten stimmen mit `lernwelt/pruefung/ch9-1.md` überein (neue dort nicht eintragen, sondern Gustav nennen), `npx tsc --noEmit -p .` und `npx eslint app/components/animation` ohne neue Fehler.
