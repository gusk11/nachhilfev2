# Vorlage für Lernpfade

Mit Gustav festgelegt am 23.12.2026. Die einzige Vorlage für neue Pfade. Muster: `m6` (Mathe), Station `galvanische-zelle` in `c7` (Chemie).

1. **Ziel:** verstehen und Aufgaben lösen können. Was man dafür nicht braucht, fliegt raus, auch Herleitungen.
2. **Einstieg und roter Faden:** Jede Station beginnt mit einer einfachen Frage, wenn möglich aus dem Alltag. Die Station hangelt sich an dieser Frage entlang und beantwortet sie. Passt kein Alltag, dann eine Frage aus Bekanntem.
3. **Wechsel:** kurz erklären, dann gleich selbst machen. Viele einfache Rechnungen. Eine Idee je Karte, jede Rechnung auf einer eigenen Zeile. Mehrere Regeln kommen nacheinander: Regel 1 zeigen, Regel 1 üben, dann Regel 2. Nie mehrere Regeln auf einer Erklärkarte.
4. **Visualisieren:** überall, wo sich etwas zeigen lässt. Lieber einmal zu oft als zu selten. Was sich bewegt oder entsteht (Graph, Fläche, Teilchen), wird animiert, sonst ein Regler oder Standbild. Die Zahl der Animationen ist nicht begrenzt, aber das einzelne Bild bleibt aufgeräumt. Technik und Stil: `ANIMATIONEN.md`. **Kommt eine Sache aus dem Alltag vor, ist sie auch im Bild:** Sie bewegt sich neben dem Graphen mit (Auto fährt an der Ampel los, während der Graph entsteht). Nur im Text reicht nicht.
5. **Rezept:** wenn ein Verfahren mehrere feste Schritte hat. Nicht für eine einzelne Formel. In Chemie vor allem Redoxgleichungen und pH-Rechnungen. Vorgänge in Chemie als Geschichte: Was passiert, was folgt daraus, wie heißt das?
6. **Abwechslung:** Fehler finden (Jonas rechnet so), „Welcher Weg passt?“ ohne Rechnen, Alltagsaufgaben. Nichts davon ist Pflicht.
7. **Länge:** keine feste Kartenzahl. Es zählt, dass jeder Schritt klein und leicht ist. Lieber mehr einfache Karten als wenige volle. Wird eine Station zu lang, einen Teilungsvorschlag melden. LK-Teile am Ende.
   **Ablauf als Gerüst, nicht starr:** Alltagsfrage oder Animation, selbst ausprobieren, kurzer Merksatz, zwei bis drei leichte Fragen, Rezept (nur bei festen Schritten), am Schluss eine ganze Aufgabe.
   **Abschluss:** Jede Station endet mit einer ganzen Aufgabe zum Selberrechnen: einfach, mit glatten Zahlen, nur mit Stoff der Station. Sie beantwortet möglichst die Einstiegsfrage.
   **Varianten:** Jede einfache Frage (`mc`, `eingabe`, `zuordnung`) bekommt im Feld `varianten` zwei Fassungen mit anderen Zahlen oder Stoffen, die erste etwas leichter. Sie kommen nacheinander, wenn die Frage nicht auf Anhieb klappte. Erklärkarten bekommen keine.
8. **Vorwissen:** kurz nennen, was man wirklich braucht, ohne eigene Wiederholung.
9. **Prüfungsaufgaben:** nur unter „Üben“, 3 bis 4 je Pfad. In der Station kleine Übungsaufgaben, ohne „Wie im Abi“.
10. **Kein Taschenrechner und kein Tafelwerk in der App (Gustav, 23.12.).** Zahlen so wählen, dass sie im Kopf oder kurz schriftlich gehen. Unvermeidbare Werte (molare Massen, Potenziale, Tabellenwerte, sin/ln/binomCdf) stehen direkt in der Aufgabe. Keine Rechnerbefehle. Regression mit Reglern zeigen.
11. **Konstruktionen macht man im Heft (Gustav, 23.12.).** Die App zeigt die Schritte, danach hakt man selbst ab.

Jede Frage hat Tipp und Erklärung und ist mit dem Vorherigen lösbar, auch die Prüfungsaufgaben zur Station. Der Tipp gibt nur einen Denkanstoß und nie die Rechnung oder das Ergebnis. Auch die Karte davor verrät die Lösung nicht. Merksätze nur, wenn sie in `MERKSAETZE.md` frei sind.

**Reihenfolge:** Erst werden die Pfade fertig. Karteikarten entstehen danach aus den fertigen Inhalten (je Karte eine konkrete Frage, kurze Antwort).

**Fertig heißt:** Umfang passt zum Lehrplan, Zahlen sind nachgerechnet, `pruefe-pfade`, `tsc` und `eslint` laufen ohne neue Fehler, jede Station wurde am PC und in Handybreite durchgeklickt.

## Abnahme (festgelegt am 23.12.2026)
Gustav prüft nicht jede Frage, sondern nach den automatischen Läufen alle Animationen und Bilder eines Pfads, Station für Station. Die Seite entsteht von selbst aus dem Pfad.

- `/lernwelt-vorschau/abnahme`: alle fertigen Pfade nach Klassen. `/lernwelt-vorschau/abnahme/<id>`: ein Pfad, je Station alle Grafiken (3.2 = Station 3, zweite Grafik).
- Unter jeder Grafik wählt er „Passt“ oder „Ändern“ mit Text. Die Notizen liegen nur in seinem Browser. „Für den Chat kopieren“ gibt alles als Text aus, den er dem Agenten schickt.
- Wer einen Pfad baut, schickt am Ende den Link zu dieser Seite auf der Vercel-Vorschau seines Branches.
- Fragen, Zahlen, Lösungen und Umfang prüfen die Agenten: erst der bauende, danach ein anderer (Auftrag G). Unsicheres kommt als kurze Liste zu Gustav.
- Die Abnahme der Bilder ersetzt diese Prüfung nicht. Auf `main` geht ein Pfad erst nach Gustavs Ja.
