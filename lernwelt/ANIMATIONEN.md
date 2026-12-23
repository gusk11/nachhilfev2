# Regeln für Animationen (LearnSum Abi)

Diese Regeln sind beim Bauen und Selbsttesten entstanden: Animation bauen, Standbilder bei mehreren Zeitpunkten ansehen, Fehler finden, Regel aufschreiben, wenn möglich automatisch prüfen.

Werkstatt: `/lernwelt-vorschau/animationen` (nicht verlinkt, `?nur=<id>` zeigt eine einzelne Animation).
Bausteine: `app/components/animation/Zeit.tsx` (Bühne, Zeitsteuerung) und `Raum3D.tsx` (3D mit Verdeckung).

## Allgemein
1. **Jede Animation erzählt in Schritten.** Unter dem Bild steht immer der aktuelle Schritt in einem Satz (nummeriert). Text und Bild wechseln gleichzeitig.
2. **Eine Bewegung zur Zeit.** Was sich gerade bewegt, ist das, worüber der Satz spricht. Alles andere steht still.
3. **Schleife mit Pause am Ende.** Das Ergebnis bleibt mindestens 2,5 s stehen, bevor es von vorn beginnt.
4. **Abspielleiste.** Pausieren und Zurückspulen gehen immer, Ziehen am Bild dreht in 3D.
5. **Weniger Bewegung:** Bei `prefers-reduced-motion` erscheint ein aussagekräftiges Standbild (`standbild`), das Abspielen ist dann eine bewusste Entscheidung.
6. **Nur sichtbare Animationen laufen** (IntersectionObserver), damit das Handy nicht heiß wird.
7. **Koordinaten und Formeln brechen nie um**, z. B. P(3|−1|4) bleibt zusammen.
8a. **Formeln in LaTeX.** Schritt-Texte schreiben Formeln in `$…$`, die Bühne setzt sie mit KaTeX. Messwerte unter dem Bild laufen über `<K tex=…/>`, Zahlen über `tz()` (Dezimalkomma `{,}`, echtes Minus). Vektoren als Spalten (`smallmatrix`), Punkte als P(3 | −1 | 4). Nur Beschriftungen *im* SVG bleiben einfache Schrift.
    *Gefunden:* Ableitungsstriche (f') brechen einfache Anführungszeichen im Code. `tz` darf nur auf Zahlen angewandt werden, sonst wird `\,` zerstört.
8b. **Breitenprüfung automatisch:** `breite.js` spult jede Animation in 0,5-s-Schritten durch und meldet jede Formel, die aus der Karte ragt.
8. **Beschriftungen bleiben im Bild** und überdecken sich nicht. Labels haben einen Rand in der Hintergrundfarbe.

## Farben haben eine Bedeutung (in allen Stilen gleich)
| Farbe | Bedeutung |
|---|---|
| Petrol | Gegebenes: Ebene, Gerade, Graph |
| Gold | Ausgangspunkt, das, was sich bewegt |
| Lila | Ergebnis, Bildpunkt (P′) |
| Grün | Normalen- und Richtungsvektoren |
| Rot | Fehler, Ablehnungsbereich, Warnung |
| Grau gestrichelt | Hilfslinien (Lot, Projektion) |

## 3D (Vektorgeometrie)
9. **Hauptrichtung quer zum Blick.** Die wichtigste Bewegung (z. B. das Lot) darf höchstens 60° aus der Bildebene zeigen (|cos| ≤ 0,5), sonst schrumpft sie zu einem Punkt. `Raum3D` prüft das über `pruefe`.
   *Gefunden:* Bei E: 2x₁ + 2x₂ + x₃ = 8 lagen P, F und P′ übereinander, weil n fast genau zum Betrachter zeigte.
10. **Ebenen nicht von der Kante.** Der Normalenvektor einer wichtigen Ebene soll 30 bis 70° zur Blickrichtung stehen (0,3 ≤ |cos| ≤ 0,85). `pruefeEbene` warnt sonst. Regel 9 und 10 zusammen: n etwa 55 bis 65° zur Blickrichtung.
11. **Ebenen der Grundposition sehen fast frontal aus.** Liegen alle Koordinaten von n im Positiven, zeigt n in der üblichen Ansicht zum Betrachter. Dann Blickwinkel anpassen oder eine Ebene mit gemischten Vorzeichen wählen.
12. **Ebene als Ausschnitt um das Geschehen.** Spurdreieck nur, wenn Spurpunkte das Thema sind.
13. **Verdecktes sieht verdeckt aus:** Linien hinter einer Ebene gestrichelt und blasser, wie im Schulbuch. Durchstoßpunkte teilen Linien automatisch.
14. **Nie zwei Farben auf derselben Linie.** Liegt ein Vektor auf einer Bahn, die gleich gezeichnet wird (n auf dem Lot), rutscht er vorher zur Seite.
15. **Sanftes Pendeln (±8°) statt Drehen.** Bewegung macht die Tiefe sichtbar, aber die Beschriftungen bleiben lesbar.
16. **Glatte Zahlen.** Aufgaben so wählen, dass Lotfußpunkt, Spiegelpunkt und Abstand ganzzahlig sind (z. B. |n| = 3).

17a. **Rechter-Winkel-Zeichen nur bei 90°**, sonst Bogen. `Raum3D` entscheidet das selbst.
17b. **Den gemeinten Winkel zeigen, nicht den Nebenwinkel.** Schenkel so richten, dass ihr Skalarprodukt positiv ist.
    *Gefunden:* Bei der Schnittgeraden zeigten die Schenkel 103,6° statt α ≈ 76,4°, und es stand das Zeichen für den rechten Winkel daran.
17c. **Hilfslinien liegen auf der Seite zum Betrachter**, sonst werden sie gestrichelt und gehen unter.
17d. **Aufgaben passend zur Ansicht wählen.** Bei zwei Ebenen muss es einen Blickwinkel geben, der für beide Regel 10 und für die Schnittgerade Regel 9 erfüllt. Das per Gittersuche prüfen.
    *Gefunden:* Für E₁: x₁ − 2x₂ + 2x₃ = 4 mit E₂: x₁ + x₃ = 4 gibt es keinen solchen Blickwinkel, mit E₂: x₁ + x₂ = 3 schon (drehung −20°, neigung 50°).

## Stochastik
17. **Zufall mit festem Startwert.** Jede Schleife zeigt dasselbe, damit man vergleichen kann.
18. **Die Stichprobe ist typisch.** Startwert per Chi²-Test wählen: nah an der Theorie, aber nicht perfekt, gern mit einem seltenen Ausreißer.
    *Gefunden:* Startwert 7 lieferte 42 statt erwarteter 22 Kugeln in Fach 5, das hätte ein falsches Bild vermittelt.
19. **Theorie über die Stichprobe legen.** Die erwartete Verteilung kommt am Ende gestrichelt dazu, damit der Vergleich sichtbar wird.
20. **Alles passt ins Bild:** Stapelhöhe aus der erwarteten Höchstzahl mit 30 % Reserve berechnen.

## Leistung und Zeitablauf
21. **Ein Bild höchstens 16 ms Rechenzeit.** Gemessen mit `window.__animZeit(t)`.
    *Gefunden:* Das Bodengitter als 200 Einzellinien mit Verdeckungsprüfung kostete 15 ms. Ein einziger Pfad ganz hinten braucht unter 5 ms.
22. **An wichtigen Stellen anhalten.** Über `bahn(t, [[zeit, wert], …])` bleibt der Punkt am Hochpunkt, Tiefpunkt oder an der Wendestelle eine Sekunde stehen. Der Schritt-Text hängt an denselben Zeiten, damit Bild und Satz nie auseinanderlaufen.
    *Gefunden:* Vorher stand „Hochpunkt“ im Text, während der Punkt schon weitergefahren war.
23. **Flächen ohne Nähte:** Aneinanderliegende Rechtecke deckend tönen statt halbtransparent, sonst entstehen dunkle Streifen (Riemann bei n = 60).
24. **Kein „−0“.** Zahlen werden gerundet, bevor das Vorzeichen bestimmt wird. Werte nahe 0 sind lila (Sonderstelle).

## Allgemeiner Stil (entschieden)
Gustav: „heller Stil, aber Farben und Smoothness von 3Blue1Brown“. Keine Einzelfragen mehr zu Beispielen; neue Szenen folgen einfach diesem Stil.
- **Grund hell** (weiß bzw. `#fbfaf7` in 3D). Ein dunkler manim-Stil liegt als Alternative bereit (`STIL = 'manim'` in `animation/stil.ts`), ist aber nicht Standard.
- **Farben aus manim**, für hellen Grund leicht abgedunkelt, mit fester Bedeutung (zentral in `app/components/animation/stil.ts`, `farben()`):
  blau `#1F9CC0` = Gegebenes/Funktion · gelb `#E39B1B` = Bewegtes/Gesuchtes · grün `#5E9E45` = Vektoren, Steigung, Ableitung · rot `#E0533F` = negativ/Fehler · lila `#8E5FC0` = Ergebnis/Sonderstelle.
  Bunte Reihen (Galton-Fächer, Würfel) nutzen den manim-Regenbogen `BUNT`.
- **Bewegung wie manim:** `sanft()` ist die manim-Funktion `smooth` (Sigmoid, langsamer Anfang und langsames Ende). Jeder Übergang läuft darüber.
- **3D-Stil `b3`** (Standard): Perspektive und Bodengitter wie „Tiefe“, Flächen flach getönt mit klarer Kante, Gitter hellblau, Beschriftungen in LaTeX-Schrift (KaTeX_Math kursiv).
- **Formeln immer LaTeX** (Regel 8a), eine Idee pro Schritt, kurze Sätze.
- Galton-Brett: Variante „bunt“ mit manim-Regenbogen ist Standard (die Farbfrage ist damit erledigt).

## Entschieden (früher)
- 3D-Stil: **Tiefe** – abgelöst durch `b3`, das die Tiefenwirkung übernimmt.
