# Lernpfade: Ideen und Entscheidungen

Sammelstelle für Gustavs Ideen zu den Lernpfaden. Hier wird erst festgehalten, gebaut wird später.
Status: **offen** (Idee) · **entschieden** (so machen wir es) · **gebaut** (im Code).

## Aufbau (entschieden)
- Jede Station: erst erklären (Merke / Entdecken mit Reglern) → leichte Aufgaben → schwerer → am Ende Erkenntnisse kombinieren.
- Schwerpunkt Visualisierung: Graphen und 3D-Szenen zum Selbstverschieben, Drehen, Anpassen.
- Kleinschrittig, Schüler dauerhaft beteiligt: zwischen den Erklärschritten immer kurze Fragen.
- Unter jeder Aufgabe eine Schreibtafel. (gebaut)

## Ideen
### Kurze Wiederholung vergangener Themen (offen)
Am Anfang einer Station 1–3 kurze Fragen zu früheren Stationen oder Pfaden, z. B. vor „Ebenen“ eine Frage zu Geraden, vor „Kurvendiskussion“ eine zur Ableitung.
Vorschlag zur Umsetzung:
- Jede Station bekommt optional `wiederholung: ['<stationsId>', …]`.
- Die Station zieht daraus zufällig 1–2 gewertete Aufgaben (keine Info-Karten) und stellt sie mit dem Hinweis „Kurz wiederholen“ an den Anfang.
- Bevorzugt Stationen, die der Schüler schwach abgeschlossen hat (unter 80 % auf Anhieb) oder die lange her sind.
- Später: an die LearnSum-Wiederholung (FSRS) anbinden, damit falsch beantwortete Pfad-Aufgaben auch im Feed auftauchen.

### Weitere (offen)
- Lösungsweg anzeigen nach dem zweiten Fehlversuch (statt nur Tipp)?
- Stand serverseitig speichern statt nur im Browser.
- Lehrer sieht pro Schüler, welche Stationen wie gut geschafft sind.

## Pfade
- Analysis (Abi): Kapitel 1 „Funktionen verstehen“ gebaut (Beispiel). Geplant: Ableitung, Kurvendiskussion, Anwendungen (Extremwert, Steckbrief, Scharen), Integral.
- Vektoren · Grundlagen: Beispiel gebaut (Punkte, Vektoren, Geraden, Ebenen, Lagebeziehungen G–G, G–E, E–E).
