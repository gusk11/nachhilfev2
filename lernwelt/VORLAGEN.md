# Vorlage für Lernpfade

Mit Gustav festgelegt am 23.12.2026. Die einzige Vorlage für neue Pfade. Muster: `m6` (Mathe), Station `galvanische-zelle` in `c7` (Chemie).

1. **Ziel:** verstehen und Aufgaben lösen können. Was man dafür nicht braucht, fliegt raus, auch Herleitungen.
2. **Einstieg und roter Faden:** Jede Station beginnt mit einer einfachen Frage, wenn möglich aus dem Alltag. Die Station hangelt sich an dieser Frage entlang und beantwortet sie. Passt kein Alltag, dann eine Frage aus Bekanntem.
3. **Wechsel:** kurz erklären, dann gleich selbst machen. Viele einfache Rechnungen. Ein Gedanke je Karte, jede Rechnung auf einer eigenen Zeile.
4. **Visualisieren:** überall, wo sich etwas zeigen lässt. Lieber einmal zu oft als zu selten. Was sich bewegt oder entsteht (Graph, Fläche, Teilchen), wird animiert, sonst ein Regler oder Standbild. Die Zahl der Animationen ist nicht begrenzt, aber das einzelne Bild bleibt aufgeräumt. Technik und Stil: `ANIMATIONEN.md`.
5. **Rezept:** wenn ein Verfahren mehrere feste Schritte hat. Nicht für eine einzelne Formel. In Chemie vor allem Redoxgleichungen und pH-Rechnungen. Vorgänge in Chemie als Geschichte: Was passiert, was folgt daraus, wie heißt das?
6. **Abwechslung:** Fehler finden (Jonas rechnet so), „Welcher Weg passt?“ ohne Rechnen, Alltagsaufgaben. Nichts davon ist Pflicht.
7. **Länge:** 8 bis 11 Karten je Station, LK-Teile zusätzlich am Ende.
8. **Vorwissen:** kurz nennen, was man wirklich braucht, ohne eigene Wiederholung.
9. **Prüfungsaufgaben:** nur unter „Üben“, 3 bis 4 je Pfad. In der Station kleine Übungsaufgaben, ohne „Wie im Abi“.

Jede Frage hat Tipp und Erklärung und ist mit dem Vorherigen lösbar. Merksätze nur, wenn sie in `MERKSAETZE.md` frei sind.

**Reihenfolge:** Erst werden die Pfade fertig. Karteikarten entstehen danach aus den fertigen Inhalten (je Karte eine konkrete Frage, kurze Antwort).

**Fertig heißt:** Umfang passt zum Lehrplan, Zahlen sind nachgerechnet, `pruefe-pfade`, `tsc` und `eslint` laufen ohne neue Fehler, jede Station wurde am PC und in Handybreite durchgeklickt.

## Abnahme (festgelegt am 23.12.2026)
Gustav prüft nicht jede Frage, sondern alle Animationen und Bilder eines Pfads. Sie stehen gesammelt und nummeriert auf `/lernwelt-vorschau/abnahme/<id>` (A1, A2 … Animationen, B1, B2 … Bilder). Die Seite entsteht von selbst aus dem Pfad.

- Wer einen Pfad baut, schickt am Ende den Link zu dieser Seite auf der Vercel-Vorschau seines Branches.
- Fragen, Zahlen, Lösungen und Umfang prüfen die Agenten: erst der bauende, danach ein anderer (Auftrag G). Unsicheres kommt als kurze Liste zu Gustav.
- Die Abnahme der Bilder ersetzt diese Prüfung nicht. Auf `main` geht ein Pfad erst nach Gustavs Ja.
