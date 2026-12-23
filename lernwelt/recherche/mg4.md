# mg4 · Geometrie und Prozente (Grundlagen, GK = LK)

## 1. Umfang laut Lehrplan
- **Rein:** Pythagoras und sin/cos/tan (Kl. 9 LB3), Flächen (Kl. 5 LB4, Kl. 6 LB3, Kl. 9 LB2), Körper (Kl. 5 LB4, Kl. 6 LB4, Kl. 7 LB3, Kl. 9 LB2/LB3), Prozent (Kl. 6 LB5, Kl. 7 LB2, Zinseszins Kl. 10 LB5), Einheiten (Kl. 5 LB4/LB5).
- **Draußen:** Höhen- und Kathetensatz, Sinus-/Kosinussatz (Kl. 10 LB3; im Abi löst man Winkel mit dem Skalarprodukt), Strahlensätze/Ähnlichkeit, Pyramidenstumpf, Zweitafelbild, Beweise.

## 2. Stationen
Vorschlag, abweichend von `themen.ts`: **„Einheiten umrechnen“ an den Anfang** (wird bei Körpern mit Litern gebraucht und ist leicht als Einstieg). Sonst wie gehabt: Pythagoras → sin/cos/tan → Flächen → Körper → Prozent. Die ids bleiben.

## 3. Je Station

### 3.1 Satz des Pythagoras
**Wofür im Abi:** Vektorlänge und Abstände (M4), Körperberechnungen, Extremwertaufgaben (M1) · **Lehrplan:** Kl. 9 LB3
**Einstiegsfrage:** Eine 5-m-Leiter lehnt an der Wand, der Fuß steht 3 m weg. Wie hoch reicht sie?  
**Antwort:** 4 m (3² + 4² = 5²).
**Vorwissen:** Quadratzahlen, Wurzel.
**Kleine Schritte** (je eine Karte, danach gleich eine Frage):
1. Rechten Winkel finden.
2. Hypotenuse liegt gegenüber.
3. a² + b² = c².
4. c gesucht: addieren.
5. Kathete gesucht: subtrahieren.
6. Ergebnis-Check: Hypotenuse ist längste Seite.
7. Im Koordinatensystem: Abstand zweier Punkte.
8. Im Raum: √(x² + y² + z²).

**Rezept:** rechten Winkel suchen → Hypotenuse benennen → einsetzen → Wurzel

**Typische Fehler:** a + b = c; Kathete addiert statt subtrahiert; Wurzel vergessen.  
**Jonas:** Leiter: h² = 25 + 9.

**Fragen** (richtig zuerst, dann falsche; V1 etwas leichter, V2 wie Original)

| Nr | Frage | richtig | falsch |
|---|---|---|---|
| 1 | a = 6, b = 8, c = ? | 10 | 14 · 100 · sqrt(28) |
| 1 V1 | a = 3, b = 4, c = ? | 5 | 7 · 25 · sqrt(7) |
| 1 V2 | a = 5, b = 12, c = ? | 13 | 17 · 169 · sqrt(119) |
| 2 | c = 13, a = 5, b = ? | 12 | 8 · 18 · sqrt(194) |
| 2 V1 | c = 10, a = 6, b = ? | 8 | 4 · 16 · sqrt(136) |
| 2 V2 | c = 17, a = 8, b = ? | 15 | 9 · 25 · sqrt(353) |
| 3 | Abstand (1∣1) und (4∣5) | 5 | 7 · 25 · sqrt(7) |
| 3 V1 | Abstand (0∣0) und (6∣8) | 10 | 14 · 100 · 2 |
| 3 V2 | Abstand (−2∣1) und (3∣13) | 13 | 17 · 7 · sqrt(17) |
| 4 | Länge des Vektors (1∣2∣2) | 3 | 5 · 9 · sqrt(5) |
| 4 V1 | Länge des Vektors (0∣3∣4) | 5 | 7 · 25 · 12 |
| 4 V2 | Länge des Vektors (2∣−3∣6) | 7 | 5 · 49 · 11 |

**Ganze Aufgabe zum Schluss:** Ein Aufzugschacht ist 3 m × 4 m groß und 12 m hoch. Wie lang ist die längste gerade Strecke darin?  
**Lösungsweg:** √(3² + 4² + 12²) = √169 = 13 m.

**Visualisierung**
- **Leiter** (Animation): Leiter rutscht, Höhe und Abstand ändern sich, Quadrate über den Seiten ändern sich mit, Summe bleibt 25.
- **Zwei Schritte im Raum** (Raum3D): erst Bodendiagonale, dann Raumdiagonale.

### 3.2 Sinus, Kosinus, Tangens im Dreieck
**Wofür im Abi:** Schnittwinkel und Skalarprodukt (M4), Steigungswinkel von Tangenten (M1) · **Lehrplan:** Kl. 9 LB3; Kosinussatz Kl. 10 LB3 bleibt draußen
**Einstiegsfrage:** Eine barrierefreie Rampe darf höchstens 6 % steigen (DIN 18040-1). Welcher Winkel ist das?  
**Antwort:** tan α = 0,06 → α ≈ 3,4°.
**Vorwissen:** Verhältnisse, rechtwinkliges Dreieck.
**Kleine Schritte** (je eine Karte, danach gleich eine Frage):
1. Hypotenuse, Gegenkathete, Ankathete zum Winkel benennen.
2. sin = Gegen/Hypo.
3. cos = An/Hypo.
4. tan = Gegen/An (= Steigung).
5. Seite gesucht: umstellen.
6. Winkel gesucht: sin⁻¹, cos⁻¹, tan⁻¹.
7. Rechner auf Grad.
8. Werte bei 30°, 45°, 60°.

**Rezept:** Winkel markieren → Seiten benennen → passende Funktion wählen → umstellen, Rechner auf DEG

**Typische Fehler:** Gegen- und Ankathete zum falschen Winkel; Bogenmaß-Modus; sin⁻¹ als 1/sin; 6 % als 6°.  
**Jonas:** 6 % Steigung sind 6°.

**Fragen** (richtig zuerst, dann falsche; V1 etwas leichter, V2 wie Original)

| Nr | Frage | richtig | falsch |
|---|---|---|---|
| 1 | Gegen 3, Hypo 5: sin α | 3/5 | 4/5 · 3/4 · 5/3 |
| 1 V1 | Gegen 1, Hypo 2: sin α | 1/2 | 2 · 1/3 · sqrt(3)/2 |
| 1 V2 | Ankathete 12, Hypo 13: sin α (Gegen 5) | 5/13 | 12/13 · 5/12 · 13/5 |
| 2 | Hypo 10, α = 30°: Gegenkathete | 5 | 5*sqrt(3) · 20 · 10/3 |
| 2 V1 | Hypo 8, α = 30°: Gegenkathete | 4 | 4*sqrt(3) · 16 · 8/3 |
| 2 V2 | Hypo 12, α = 60°: Ankathete | 6 | 6*sqrt(3) · 24 · 4 |
| 3 | tan α = 1: α in Grad | 45 | 1 · 90 · 0.785 |
| 3 V1 | sin α = 0,5: α in Grad | 30 | 60 · 0.479 · 2 |
| 3 V2 | cos α = 0,5: α in Grad | 60 | 30 · 0.878 · 2 |
| 4 | Gerade mit Steigung 1: Winkel zur x-Achse | 45 | 1 · 90 · 30 |
| 4 V1 | Steigung √3: Winkel | 60 | 30 · 45 · 1.73 |
| 4 V2 | Steigung −1: Winkel zur x-Achse (−90° bis 90°) | -45 | 45 · 135 · -1 |

**Ganze Aufgabe zum Schluss:** Eine Rampe überwindet 30 cm Höhe mit 6 % Steigung. Wie lang ist die waagrechte Strecke, und wie groß ist der Winkel?  
**Lösungsweg:** 0,30 m / 0,06 = 5 m; α = arctan 0,06 ≈ 3,4°.

**Visualisierung**
- **Rampe mit Rollstuhl** (Animation): Steigungsdreieck, Winkel als Bogen, Regler Steigung in %, Warnrot über 6 %.
- **Winkel wandert** (Regler): Gegen-/An-/Hypo-Farben bleiben an den Seiten (Regel 8c).

### 3.3 Flächen und Umfang
**Wofür im Abi:** Flächen unter Graphen prüfen (M6), elementargeometrische Flächen (M9) · **Lehrplan:** Kl. 5 LB4, Kl. 6 LB3, Kl. 9 LB2 (Kreis)
**Einstiegsfrage:** Pizza: eine mit 30 cm Durchmesser oder zwei mit 20 cm? Wo ist mehr Belag?  
**Antwort:** Die große: π·15² = 225π gegen 2·π·10² = 200π.
**Vorwissen:** Malrechnen, Einheiten.
**Kleine Schritte** (je eine Karte, danach gleich eine Frage):
1. Umfang: Weg außen herum.
2. Fläche: Kästchen zählen.
3. Rechteck a·b.
4. Dreieck g·h/2 (Höhe senkrecht).
5. Trapez (a+c)/2·h.
6. Kreis u = 2πr, A = πr².
7. Zusammengesetzte Figuren: zerlegen oder abziehen.

**Typische Fehler:** Durchmesser statt Radius; Umfang und Fläche verwechselt; schräge Seite als Höhe; doppelte Länge = doppelte Fläche.  
**Jonas:** 20er-Pizzen: 2 · 20 = 40 > 30, also mehr.

**Fragen** (richtig zuerst, dann falsche; V1 etwas leichter, V2 wie Original)

| Nr | Frage | richtig | falsch |
|---|---|---|---|
| 1 | Dreieck g = 8, h = 5: A | 20 | 40 · 13 · 26 |
| 1 V1 | Dreieck g = 6, h = 4: A | 12 | 24 · 10 · 20 |
| 1 V2 | Dreieck g = 9, h = 8: A | 36 | 72 · 17 · 34 |
| 2 | Trapez a = 6, c = 4, h = 3: A | 15 | 30 · 72 · 13 |
| 2 V1 | Trapez a = 5, c = 3, h = 2: A | 8 | 16 · 30 · 10 |
| 2 V2 | Trapez a = 10, c = 4, h = 5: A | 35 | 70 · 200 · 19 |
| 3 | Kreis d = 10: A | 25*pi | 100*pi · 10*pi · 5*pi |
| 3 V1 | Kreis r = 3: A | 9*pi | 6*pi · 3*pi · 36*pi |
| 3 V2 | Kreis d = 8: A | 16*pi | 64*pi · 8*pi · 4*pi |
| 4 | Kreis r = 5: Umfang | 10*pi | 25*pi · 5*pi · 100*pi |
| 4 V1 | Kreis r = 4: Umfang | 8*pi | 16*pi · 4*pi · 64*pi |
| 4 V2 | Kreis d = 12: Umfang | 12*pi | 24*pi · 36*pi · 6*pi |

**Ganze Aufgabe zum Schluss:** Ein Fenster: Rechteck 2 m breit, 3 m hoch, darauf ein Halbkreis (r = 1 m). Fläche?  
**Lösungsweg:** 2·3 + π·1²/2 = 6 + π/2 ≈ 7,57 m².

**Visualisierung**
- **Pizzen übereinander** (Animation): zwei kleine werden auf die große gelegt, Rest bleibt frei.
- **Dreieck wird halbes Rechteck** (Animation): Spitze wandert auf der Parallelen, Fläche bleibt.

### 3.4 Körper
**Wofür im Abi:** Volumen und Oberfläche in Extremwertaufgaben (Dose, M1), Pyramiden im Raum (M4, M9) · **Lehrplan:** Kl. 5 LB4 (Quader), Kl. 6 LB4 (Prisma), Kl. 7 LB3 (Pyramide), Kl. 9 LB2 (Zylinder, Kugel) und LB3 (Kegel)
**Einstiegsfrage:** Passen 0,5 l in eine Dose mit 8 cm Durchmesser und 10 cm Höhe?  
**Antwort:** V = π·4²·10 ≈ 503 cm³ ≈ 0,5 l. Ja, ganz knapp.
**Vorwissen:** Flächen.
**Kleine Schritte** (je eine Karte, danach gleich eine Frage):
1. Prisma und Zylinder: Grundfläche mal Höhe.
2. Spitze Körper: ein Drittel davon.
3. Kugel 4/3·π·r³.
4. Oberfläche: Netz aufklappen.
5. Zylindermantel ist ein Rechteck (Umfang × Höhe).
6. 1 l = 1 dm³ = 1000 cm³.

**Typische Fehler:** 1/3 vergessen; d statt r; Mantel statt ganzer Oberfläche.  
**Jonas:** Pyramide: V = G·h.

**Fragen** (richtig zuerst, dann falsche; V1 etwas leichter, V2 wie Original)

| Nr | Frage | richtig | falsch |
|---|---|---|---|
| 1 | Quader 3×4×5: V | 60 | 12 · 94 · 20 |
| 1 V1 | Quader 2×3×4: V | 24 | 9 · 52 · 12 |
| 1 V2 | Würfel a = 3: Oberfläche | 54 | 27 · 36 · 9 |
| 2 | Zylinder r = 2, h = 5: V | 20*pi | 10*pi · 50*pi · 28*pi |
| 2 V1 | Zylinder r = 1, h = 7: V | 7*pi | 14*pi · 49*pi · 16*pi |
| 2 V2 | Zylinder d = 6, h = 4: V | 36*pi | 144*pi · 24*pi · 42*pi |
| 3 | Pyramide G = 36, h = 5: V | 60 | 180 · 90 · 41 |
| 3 V1 | Pyramide G = 9, h = 4: V | 12 | 36 · 18 · 13 |
| 3 V2 | Kegel r = 3, h = 4: V | 12*pi | 36*pi · 4*pi · 24*pi |
| 4 | Zylinder r = 3, h = 2: Mantel | 12*pi | 18*pi · 30*pi · 6*pi |
| 4 V1 | Zylinder r = 1, h = 5: Mantel | 10*pi | 5*pi · 12*pi · 2*pi |
| 4 V2 | Zylinder d = 8, h = 10: Mantel | 80*pi | 160*pi · 40*pi · 112*pi |

**Ganze Aufgabe zum Schluss:** Ein Becken 4 m × 2 m wird 1,5 m hoch gefüllt. Wie viele Liter?  
**Lösungsweg:** 12 m³ = 12 000 l.

**Visualisierung**
- **Umfüllen** (Animation): drei Pyramidenfüllungen ergeben ein Prisma.
- **Dose abrollen** (Animation): Etikett rollt zum Rechteck mit Breite 2πr.

### 3.5 Prozentrechnung
**Wofür im Abi:** Wahrscheinlichkeiten und Signifikanzniveau (M5, M8), Wachstumsfaktoren (e-Funktion) · **Lehrplan:** Kl. 6 LB5 (Anteile), Kl. 7 LB2 (Prozent, „um“ und „auf“), Kl. 10 LB5 (Zinseszins)
**Einstiegsfrage:** Jacke: 100 €, erst 20 % teurer, dann 20 % Rabatt. Wieder 100 €?  
**Antwort:** Nein, 96 €: 100 · 1,2 · 0,8.
**Vorwissen:** Brüche, Dezimalzahlen.
**Kleine Schritte** (je eine Karte, danach gleich eine Frage):
1. Prozent = Hundertstel.
2. Prozentwert = Prozentsatz mal Grundwert.
3. Grundwert erkennen: „von was?“.
4. Grundwert gesucht: teilen.
5. „um 20 %“ → Faktor 1,2 oder 0,8.
6. „auf 80 %“ → Faktor 0,8.
7. Zweimal: Faktoren malnehmen.
8. Prozent und Prozentpunkte.

**Rezept:** Grundwert bestimmen → Faktor bilden → malnehmen oder teilen

**Typische Fehler:** Grundwert verwechselt; Prozente addiert; 19 % herausrechnen als minus 19 % vom Bruttopreis.  
**Jonas:** 119 € brutto, netto = 119 − 19 % = 96,39 € (richtig 100 €).

**Fragen** (richtig zuerst, dann falsche; V1 etwas leichter, V2 wie Original)

| Nr | Frage | richtig | falsch |
|---|---|---|---|
| 1 | 15 % von 80 | 12 | 15 · 65 · 1200 |
| 1 V1 | 10 % von 70 | 7 | 10 · 60 · 700 |
| 1 V2 | 35 % von 240 | 84 | 35 · 156 · 8400 |
| 2 | 200 € um 25 % teurer | 250 | 225 · 50 · 150 |
| 2 V1 | 50 € um 10 % billiger | 45 | 40 · 5 · 55 |
| 2 V2 | 80 € um 15 % billiger | 68 | 65 · 12 · 92 |
| 3 | 30 sind 20 % von … | 150 | 6 · 36 · 600 |
| 3 V1 | 5 sind 10 % von … | 50 | 0.5 · 5.5 · 500 |
| 3 V2 | 119 € sind mit 19 % MwSt: netto | 100 | 96.39 · 138 · 141.61 |
| 4 | Anteil steigt von 40 % auf 50 %: um wie viel Prozent? | 25 | 10 · 20 · 90 |
| 4 V1 | Von 20 % auf 30 %: um wie viel Prozent? | 50 | 10 · 33 · 60 |
| 4 V2 | Von 8 % auf 6 %: um wie viel Prozent gesunken? | 25 | 2 · 33 · 75 |

**Ganze Aufgabe zum Schluss:** 1000 € liegen 2 Jahre zu 3 % mit Zinseszins (Beispiel). Endbetrag?  
**Lösungsweg:** 1000 · 1,03² = 1060,90 €.

**Visualisierung**
- **Preisschild** (Animation): Balken 100 → +20 % (von 100) → −20 % (von 120!), Lücke 4 € leuchtet.
- **Hunderterfeld** (Regler): Prozentwert und Grundwert färben.

### 3.6 Einheiten umrechnen
**Wofür im Abi:** Sachaufgaben: Änderungsraten (M1), Bestände (M6), Volumen · **Lehrplan:** Kl. 5 LB4 und LB5 (Größen umrechnen)
**Einstiegsfrage:** Du fährst 50 km/h. Wie viele Meter sind das in einer Sekunde?  
**Antwort:** 50 : 3,6 ≈ 13,9 m.
**Vorwissen:** Mal und geteilt mit Zehnerpotenzen.
**Kleine Schritte** (je eine Karte, danach gleich eine Frage):
1. Länge: Faktor 10/1000.
2. Fläche: Faktor hoch 2 (1 m² = 10 000 cm²).
3. Volumen: Faktor hoch 3; 1 l = 1 dm³.
4. Zeit: 60, nicht 100.
5. km/h ↔ m/s: Faktor 3,6.
6. Einheit mitschreiben und prüfen: macht die Zahl Sinn?

**Typische Fehler:** 1 m² = 100 cm²; 1,5 h = 1 h 50 min; bei km/h → m/s mal 3,6.  
**Jonas:** 2,5 h sind 2 h 50 min.

**Fragen** (richtig zuerst, dann falsche; V1 etwas leichter, V2 wie Original)

| Nr | Frage | richtig | falsch |
|---|---|---|---|
| 1 | 2 m² in cm² | 20000 | 200 · 2000 · 2000000 |
| 1 V1 | 3 m in cm | 300 | 30 · 3000 · 0.03 |
| 1 V2 | 1,5 m³ in Liter | 1500 | 150 · 15 · 1500000 |
| 2 | 2,5 h in min | 150 | 170 · 250 · 125 |
| 2 V1 | 1,5 h in min | 90 | 110 · 150 · 65 |
| 2 V2 | 105 min in h | 1.75 | 1.05 · 1.45 · 1.5 |
| 3 | 72 km/h in m/s | 20 | 259.2 · 72 · 7.2 |
| 3 V1 | 36 km/h in m/s | 10 | 129.6 · 3.6 · 36 |
| 3 V2 | 20 m/s in km/h | 72 | 20/3.6 · 200 · 7.2 |
| 4 | 500 ml in l | 0.5 | 5 · 0.05 · 50 |
| 4 V1 | 2000 g in kg | 2 | 20 · 0.2 · 200 |
| 4 V2 | 0,3 l in cm³ | 300 | 30 · 3 · 3000 |

**Ganze Aufgabe zum Schluss:** Ein Wasserhahn gibt 9 l je Minute. Wie lange dauert es, ein 0,18-m³-Becken zu füllen (Rechenbeispiel)?  
**Lösungsweg:** 0,18 m³ = 180 l; 180 : 9 = 20 min.

**Visualisierung**
- **Quadratmeter füllen** (Animation): 1 m² wird in 100 Streifen und 100 × 100 cm² zerlegt.
- **Tacho** (Animation): Auto fährt 1 s, Maßstab zeigt 13,9 m (mit Haus als Vergleich).

## 4. Prüfungsaufgaben für „Üben“

**P1 Dose.** Zylinder mit V = 500 cm³ und r = 4 cm. (a) Höhe. (b) Mantel.  
*Lösung:* (a) h = 500/(16π) ≈ 9,95 cm. (b) 2πrh = 250 cm².

**P2 Pyramide im Koordinatensystem.** Grundfläche Quadrat mit (0|0|0), (6|0|0), (6|6|0), (0|6|0), Spitze (3|3|4). (a) Volumen. (b) Seitenkante. (c) Höhe einer Seitenfläche.  
*Lösung:* (a) 48. (b) √34. (c) 5.

**P3 Neigung eines Dachs.** Halbe Hausbreite 4 m, Dachhöhe 3 m. (a) Sparrenlänge. (b) Neigungswinkel.  
*Lösung:* (a) 5 m. (b) arctan 0,75 ≈ 36,9°.

**P4 Rabattkette.** Preis 250 €, erst 30 % Rabatt, dann 10 % auf den neuen Preis. (a) Endpreis. (b) Gesamtrabatt in %.  
*Lösung:* (a) 157,50 €. (b) 37 %.

## 5. Werte und Fakten
| Wert | Einheit / Bedingung | Quelle |
|---|---|---|
| Rampe max. 6 % Längsneigung | barrierefrei, DIN 18040-1 (Norm selbst nicht geöffnet) | Suchergebnis: https://dguv.de/barrierefrei/bau_gestaltung/gebaeude/rampen/index.jsp und https://www.baunetzwissen.de/treppen/fachwissen/treppenformen/rampen-3375221 |
| Umsatzsteuer 19 % (ermäßigt 7 %) | § 12 UStG | Suchergebnis: https://www.gesetze-im-internet.de/ustg_1980/__12.html |
| 1 l = 1 dm³ = 1000 cm³; 1 km/h = 1/3,6 m/s | Definition, selbst rechenbar | keine |

Alle übrigen Zahlen (Leiter, Pizza, Dose, Becken) sind erfundene Rechenbeispiele.

## 6. Unsicher / Fragen an Gustav
- Reihenfolge ändern (Einheiten zuerst)?
- Die Station „Körper“ und „Flächen“ sind breit; ggf. Kreis als eigene Station.
- Formeln für Kegel, Kugel, Zylinder stehen in `tafelwerk.ts`, Pyramide und Trapez nicht.

**Geprüft** (Python/sympy): 72 Frage-Fassungen (Lösung stimmt, keine falsche Antwort stimmt zufällig), 16 Rechnungen der Schluss- und Prüfungsaufgaben. 0 Fassungen mit Textantwort nur von Hand. **Nicht geprüft:** Darstellung in der App, Animationen, Didaktik am Schüler; die Lösungswege als Text nur von Hand.

**Gegengeprüft (Hauptsitzung, 23.12.):** gelesen, Fragen mit eigenem Skript auf doppelte Antworten geprüft, Gleichungen und Umformungen teils unabhängig nachgerechnet. Beim Bauen beachten: Tipps und Erklärungen fehlen, 4 Fragen decken nicht alle kleinen Schritte ab (je Schritt eine Frage ergänzen). Reihenfolge der Stationen wie vorgeschlagen in `themen.ts` übernommen.
