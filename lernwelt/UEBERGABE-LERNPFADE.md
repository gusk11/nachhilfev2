# Übergabe: Lernpfade bauen (Stand 23.12.2026, abends)

Für einen neuen Claude-Account oder andere Agenten, ohne Kenntnis des bisherigen Chats. Mehrere Aufträge können gleichzeitig laufen.

## Starten
Basis ist der Branch `claude/modest-archimedes-w4xoap`, nicht `main`. Jeder Auftrag bekommt einen eigenen Arbeitsordner und einen eigenen Branch:

```
git fetch origin
git worktree add ../lw-<auftrag> -b claude/lw-<auftrag> origin/claude/modest-archimedes-w4xoap
cd ../lw-<auftrag> && npm install
npx next dev -p <freier Port, z. B. 3110, 3120>
```

In einer Cloud-Sitzung entfällt der Arbeitsordner, dort reicht der eigene Branch. Die Vorschau unter `/lernwelt-vorschau/pfad/<id>` braucht keine Datenbank und keine Anmeldung.

**Text zum Einfügen in jeden neuen Chat:**
> Lies `lernwelt/UEBERGABE-LERNPFADE.md` und `lernwelt/VORLAGEN.md`. Übernimm Auftrag <Buchstabe>. Arbeite auf dem Branch `claude/lw-<auftrag>`, ausgehend von `claude/modest-archimedes-w4xoap`. Committe und pushe nur dorthin, nie auf `main`.

## Was Gustav will
- Regeln stehen in `VORLAGEN.md` (gemeinsam festgelegt). Kurz: Alltagsfrage als roter Faden, viel visualisieren und animieren, viele einfache Rechnungen, Rezept nur bei mehreren festen Schritten, kein „Wie im Abi“ in der Station.
- Gefallen haben: Alltagsbeispiele und Bestandsaufgaben, Jonas' Rechenfehler, „Welcher Weg passt?“, die Merkliste der Stammfunktionen, Wurzeln und Brüche, der Aufbau mit der Tafel, das Zelldiagramm.
- Nicht gefallen haben: überladene Bilder, zu viele Zeichen auf Teilchen, abgeschnittene Bilder oder Scrollen, mehrere Formeln in einer Zeile, unnötige Herleitungen, starres Schema.
- Er nimmt je Pfad alle Animationen und Bilder ab, über `/lernwelt-vorschau/abnahme/<id>` (Regeln in `VORLAGEN.md`). Die Fragen prüfen die Agenten. Antworten an ihn: Deutsch, einfach, kurz.

## Stand
| Pfad | Stand |
|---|---|
| `m6` Integralrechnung | 7 Stationen, 4 Prüfungsaufgaben, Zahlen nachgerechnet. Auftrag A ist gebaut (roter Faden, 8 neue Animationen), die Animationen hat Gustav am 23.12. gutgeheißen. Danach kamen Auto, Häuser, Akku, Beet und Planschbecken ins Bild, das hat er noch nicht gesehen. Übersicht in `pruefung/m6.md`. |
| `c7` Elektrochemie | nur Station Galvanische Zelle, 1 Prüfungsaufgabe |
| `m1`, `c5` | Inhalte da, aber größtenteils älterer, zu schneller Aufbau |
| `ch9-1` | Testlauf Klasse 9, wartet auf Freigabe, einige Szenen fehlen |
| alle anderen | nur Titel und Stationen in `lib/lernwelt/themen.ts` |

**Im Browser geprüft:** m6 komplett am PC und in Handybreite. **Nicht angesehen:** neue Karteikarten und Prüfungsaufgaben. `pruefe-pfade`, `tsc` und `eslint` liefen am 23.12. ohne Fehler.

## Aufträge (unabhängig voneinander)
**A · m6 zum Muster machen (zuerst, die anderen orientieren sich daran).** Dateien: `inhalte/m6-integral.ts`, neu `szenen/integral.tsx`.
- Jede Station an einer Einstiegsfrage entlangführen. Bei „Bestand und Fläche“ zum Beispiel ein Wassertank von der ersten bis zur letzten Karte.
- Gewünschte Animationen: Tank füllt sich, während die Fläche unter der Rate wächst · Fläche zwischen zwei Graphen mit wanderndem Streifen · Fläche dreht sich um die x-Achse, eine Scheibe ist hervorgehoben · Graph von F verschiebt sich um C, die Steigung bleibt.
- Die Animation `riemann` (Ober- und Untersumme) wurde bewusst herausgenommen, Gustav fand sie dort fraglich.

**B · c7 Elektrochemie fertig bauen.** Fehlende Stationen siehe `themen.ts`. Elektrolyse mit Merksatz OPA, dabei der galvanischen Zelle gegenüberstellen. Auch prüfen: Eisenwert −0,44 V in `uebungen/c7.ts` hat noch keine Quelle.

**C · m1 überarbeiten.** Die drei Grenzwert-Stationen sind neu, die übrigen nach `VORLAGEN.md` umbauen. Bekannte Fehler: sieben Ableitungsregeln auf einer Karte, die Tangentengleichung wird nie erklärt, Übungen zu Änderungsraten brauchen spätere Ableitungsregeln, bei Stetigkeit kommt „differenzierbar“ zu früh, Tipps verraten die Rechnung, Steckbrief und Extremwert sind zu kurz, bei der Funktionsuntersuchung fehlt eine ganze Aufgabe.

**D · c5 überarbeiten.** Nach `VORLAGEN.md`. Animation `titration` gibt es schon, Gustav mag sie. Es fehlt die Titration einer schwachen Säure.

**E · Fehlende Szenen für ch9-1.** Liste und Beschreibung in `UEBERGABE-ANIMATIONEN.md`. `ph-zehn` gibt es schon.

**F · Neue Pfade Oberstufe.** Je Agent ein Pfad mit `AGENTEN-AUFTRAG.md`. Mathe: m2 Matrizen, m3 Vektoren, m4 Abstände und Winkel, m5 Wahrscheinlichkeit, m7 Normalverteilung (LK), m8 Beurteilende Statistik, m9 Weitere Anwendungen. Chemie: c1 Atombau, c2 Redox, c3 Komplexe, c4 Gleichgewicht, c6 Energetik, c8 Organik, c9 Kunst- und Naturstoffe, c10. Vorschlag für den Anfang: m3, m5, c2, c4. Klasse 7 bis 10 vorerst nicht (Gustav, 23.12.).

**H · Grundlagen fürs Abi.** Mathe `mg1` bis `mg4`, Chemie `cg1` bis `cg3`. Kurz auffrischen, was man oft vergisst (Potenzgesetze, Wurzeln, Pythagoras, pq-Formel, Formeln, Stoffmenge). Für GK und LK gleich, keine LK-Teile. Jede Station sagt, wofür man es im Abi braucht.

**G · Validieren.** Fertige Pfade fachlich gegenlesen: Zahlen auf zweitem Weg rechnen, Fakten mit Quelle, Umfang gegen den Lehrplan, falsche Antworten plausibel. Fehler melden und nur klare Fehler selbst beheben. Nicht denselben Pfad prüfen, den man gebaut hat.

## Damit sich nichts in die Quere kommt
- Je Auftrag nur die eigenen Pfad-Dateien. In `inhalte/index.ts`, `uebungen/index.ts`, `register.tsx` und `Skizzen.tsx` nur eigene Zeilen ergänzen.
- `Aufgaben.tsx`, `StationAnsicht.tsx`, `Zeit.tsx`, `globals.css`, `themen.ts`: nicht nebenbei ändern, sondern als Wunsch melden.
- Höchstens 3 bis 4 Bau-Aufträge gleichzeitig.
- Zusammengeführt wird nacheinander in `claude/modest-archimedes-w4xoap`, danach jeweils `pruefe-pfade`, `tsc` und `eslint`. Auf `main` erst nach Gustavs ausdrücklichem Ja, denn das geht live.

## Prüfen
```
node scripts/pruefe-pfade.mjs
npx tsc --noEmit -p .
npx eslint <geänderte Dateien>
```
Das Prüfskript kontrolliert auch alle Formeln, fehlende Erklärungen und fehlende Animationen. Animationen als Standbild ansehen: `/lernwelt-vorschau/animationen?nur=<id>`, dann `window.__animZeit(t)` zweimal aufrufen, der Tab muss vorn sein.

## Später
- Karteikarten aus den fertigen Pfaden erzeugen. Die vorhandenen Karten für m6 und c7 sind ein erster Stand.
- Animation, wenn man das Artefakt am Pfadende bekommt. Gustav will sie sich vorher ansehen.
- Ruckeln prüfen: Formeln werden zwischengespeichert, ein Weichzeichner ist raus. Bestätigung von Gustav fehlt.
- Nachhilfe-Hinweise ganz am Ende entfernen (`heute/Start.tsx`, `PfadSeite.tsx`, `Katalog.tsx`, `AufgabeAnsicht.tsx`, `Teile.tsx`, `app/lernwelt-vorschau/page.tsx`).
- Technische offene Punkte der App (Datenbank, Go-live, Shop): `UEBERGABE.md`.

## Quellen und Grenzen
Auswertung von 88 Erklärvideos: `lehrplan/kanaele-auswertung.md`, nur Muster in eigenen Worten. Keine Texte aus Videos oder von simpleclub übernehmen. Das Tool ist kostenlos und nicht kommerziell. Keine Passwörter oder Schlüssel ins Repo.
