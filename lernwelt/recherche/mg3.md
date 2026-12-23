# mg3 · Funktionen (Grundlagen, GK = LK)

## 1. Umfang laut Lehrplan
- **Rein:** lineare Funktionen (Kl. 8 LB3), quadratische und Potenzfunktionen samt Parametern c·f(x), f(x)+c, f(x+c) (Kl. 9 LB1), Exponential-, Sinus- und Logarithmusfunktion, f(c·x) (Kl. 10 LB1 und LB4), Grundfunktionen x, x², √x, 1/x, ln x, eˣ, sin x sicher ohne Hilfsmittel (Kl. 10 LB4).
- **Draußen:** Regression (kommt in m1), Folgen und Grenzwerte (m1), Umkehrfunktion als eigenes Thema, Parameterdarstellung, Polstellen bei allgemeinen Brüchen.

## 2. Stationen
Vorschlag, abweichend von `themen.ts`: **„Verschieben und Strecken“ vor „e-Funktion und ln“** (dann lassen sich e^(x−2) und a·sin(bx) direkt damit lesen). Also: Linear → Quadratisch → Potenz/Polynome (inkl. 1/x, √x) → Verschieben → e/ln → Sinus/Kosinus. Sinus braucht das Dreieck aus mg4: entweder mg4 Station 2 verlinken oder am Einheitskreis neu beginnen (empfohlen, ein Satz).

## 3. Je Station

### 3.1 Lineare Funktionen
**Wofür im Abi:** Tangentengleichung und Änderungsraten (M1), Geraden im Raum als Verwandte (M3) · **Lehrplan:** Kl. 8 LB3 (lineare Funktionen, Anstieg, Nullstellen, Gleichung aufstellen)
**Einstiegsfrage:** E-Scooter leihen: 1 € Start, dann 0,20 € je Minute. Was kosten 15 Minuten?  
**Antwort:** 4 €: y = 0,2x + 1.
**Vorwissen:** Koordinatensystem, lineare Gleichungen.
**Kleine Schritte** (je eine Karte, danach gleich eine Frage):
1. y = mx + n: n ist der Start (y-Achse).
2. m: um wie viel steigt y, wenn x um 1 wächst.
3. m aus zwei Punkten: Δy/Δx.
4. Negatives m: fällt.
5. Gerade aus Punkt und Steigung.
6. Nullstelle: y = 0 setzen.
7. Punktprobe.
8. Parallel (gleiches m), senkrecht m₁·m₂ = −1.

**Rezept:** m = Δy/Δx → einen Punkt einsetzen, n bestimmen → Probe mit zweitem Punkt

**Typische Fehler:** Δx/Δy; Punktreihenfolge gemischt; m und n vertauscht.  
**Jonas:** A(1|3), B(3|7): m = (3−1)/(7−3) = 0,5.

**Fragen** (richtig zuerst, dann falsche; V1 etwas leichter, V2 wie Original)

| Nr | Frage | richtig | falsch |
|---|---|---|---|
| 1 | Steigung durch (0∣1) und (2∣7) | 3 | 1/3 · 6 · 4 |
| 1 V1 | Steigung durch (0∣0) und (3∣6) | 2 | 1/2 · 6 · 3 |
| 1 V2 | Steigung durch (1∣5) und (4∣−1) | -2 | 2 · -1/2 · 4/3 |
| 2 | y = 3x − 6: Nullstelle | 2 | -6 · -2 · 3 |
| 2 V1 | y = 2x − 8: Nullstelle | 4 | -8 · -4 · 2 |
| 2 V2 | y = −0,5x + 3: Nullstelle | 6 | 3 · -6 · 1.5 |
| 3 | Steigung 2, durch (1∣5): n = ? | 3 | 5 · 7 · -9 |
| 3 V1 | Steigung 1, durch (2∣7): n = ? | 5 | 7 · 9 · -5 |
| 3 V2 | Steigung −3, durch (2∣1): n = ? | 7 | 1 · -5 · 5 |
| 4 | Liegt P(3∣8) auf y = 2x + 1? 1 = ja, 0 = nein | 0 | 1 |
| 4 V1 | Liegt P(2∣5) auf y = 2x + 1? 1 = ja, 0 = nein | 1 | 0 |
| 4 V2 | Liegt P(−1∣4) auf y = −2x + 2? 1 = ja, 0 = nein | 1 | 0 |

**Ganze Aufgabe zum Schluss:** Eine Kerze ist 20 cm lang und wird je Stunde 2,5 cm kürzer. (a) Gleichung. (b) Wann ist sie abgebrannt?  
**Lösungsweg:** h(t) = −2,5t + 20; h = 0 → t = 8 h. (Nur rechnen, nicht nachmachen.)

**Visualisierung**
- **Scooter** (Animation, A11): Scooter fährt, Kostenanzeige, Gerade entsteht; Start bei 1 € bleibt als Punkt, Steigungsdreieck „1 min → 0,20 €“.
- **Regler** m und n mit Gerade und Steigungsdreieck.

### 3.2 Quadratische Funktionen
**Wofür im Abi:** Kurvendiskussion, Extremwertprobleme (M1), Flächen zwischen Parabeln (M6) · **Lehrplan:** Kl. 9 LB1 (quadratische Funktionen, Parameter, Nullstellen)
**Einstiegsfrage:** Ein Basketball fliegt nach h(x) = −(x − 2)² + 6 (m). Wie hoch ist er höchstens und wo?  
**Antwort:** 6 m, bei x = 2 m.
**Vorwissen:** Binome, pq-Formel.
**Kleine Schritte** (je eine Karte, danach gleich eine Frage):
1. Normalparabel y = x².
2. Faktor a: Öffnung und Breite.
3. Scheitelform: a(x − d)² + e, Scheitel (d|e).
4. Vorzeichen in der Klammer dreht sich.
5. Aus Nullstellen den Scheitel: Mitte.
6. Scheitel ohne Scheitelform: x_S = −b/(2a).
7. Faktorform (x − x₁)(x − x₂).

**Typische Fehler:** Scheitel (−d|e); a = −1 vergessen; y-Wert des Scheitels nicht eingesetzt.  
**Jonas:** y = (x − 3)² + 1 → Scheitel (−3|1).

**Fragen** (richtig zuerst, dann falsche; V1 etwas leichter, V2 wie Original)

| Nr | Frage | richtig | falsch |
|---|---|---|---|
| 1 | x-Wert des Scheitels: y = (x − 3)² + 1 | 3 | -3 · 1 · 9 |
| 1 V1 | x-Wert des Scheitels: y = (x − 5)² | 5 | -5 · 0 · 25 |
| 1 V2 | x-Wert des Scheitels: y = 2(x + 4)² − 7 | -4 | 4 · -7 · 2 |
| 2 | y = −(x − 2)² + 6: größter Wert | 6 | 2 · -2 · -6 |
| 2 V1 | y = −x² + 9: größter Wert | 9 | 0 · 3 · -9 |
| 2 V2 | y = −2(x + 1)² + 8: größter Wert | 8 | -1 · -2 · 6 |
| 3 | x-Wert des Scheitels: Nullstellen 1 und 5 | 3 | 2 · 4 · 6 |
| 3 V1 | x-Wert des Scheitels: Nullstellen 0 und 8 | 4 | 8 · 2 · 0 |
| 3 V2 | x-Wert des Scheitels: Nullstellen −2 und 6 | 2 | 4 · -4 · 8 |
| 4 | x-Wert des Scheitels: y = x² − 8x + 3 | 4 | -4 · 8 · -8 |
| 4 V1 | x-Wert des Scheitels: y = x² − 6x | 3 | -3 · 6 · 0 |
| 4 V2 | x-Wert des Scheitels: y = 2x² + 8x − 1 | -2 | 2 · -4 · 4 |

**Ganze Aufgabe zum Schluss:** Mit 20 m Zaun wird an einer Hauswand ein Rechteck (3 Seiten) gebaut. A(x) = x(20 − 2x). Maximale Fläche?  
**Lösungsweg:** Nullstellen 0 und 10, Scheitel bei x = 5, A = 50 m².

**Visualisierung**
- **Ballwurf** (Animation): Spieler wirft, Ball zieht die Parabel, hält im Scheitel 1 s mit Höhe 6 m (Regel 22).
- **Zaun** (Regler x): Rechteck am Haus und Graph A(x) gleichzeitig; bei x = 5 lila Punkt.

### 3.3 Potenzfunktionen und Polynome
**Wofür im Abi:** Verhalten im Unendlichen, Symmetrie, Skizzieren ohne CAS (M1); Grundfunktionen 1/x und √x · **Lehrplan:** Kl. 9 LB1 (Potenzfunktionen), Kl. 10 LB4 (Grundfunktionen sicher ohne Hilfsmittel)
**Einstiegsfrage:** Ein Würfel: Du verdoppelst die Kante. Wird das Volumen doppelt so groß?  
**Antwort:** Nein, achtmal: V = a³.
**Vorwissen:** Potenzen.
**Kleine Schritte** (je eine Karte, danach gleich eine Frage):
1. xⁿ gerade n: U-Form, beide Enden oben.
2. xⁿ ungerade n: unten links, oben rechts.
3. Achsensymmetrie f(−x) = f(x), Punktsymmetrie f(−x) = −f(x).
4. 1/x: zwei Äste, Asymptoten.
5. 1/x²: beide Äste oben.
6. √x: nur x ≥ 0.
7. Polynom: höchste Potenz bestimmt die Enden.
8. Nullstellen ablesen aus Faktorform, doppelte Nullstelle berührt.

**Typische Fehler:** Grad aus dem ersten statt höchsten Summanden; 1/x bei 0 mit Wert; x³ als achsensymmetrisch.  
**Jonas:** f(x) = 4 − x³ geht rechts nach oben, weil x³ nach oben geht.

**Fragen** (richtig zuerst, dann falsche; V1 etwas leichter, V2 wie Original)

| Nr | Frage | richtig | falsch |
|---|---|---|---|
| 1 | f(x) = x⁴: f(−2) = ? | 16 | -16 · -8 · 8 |
| 1 V1 | f(x) = x²: f(−3) = ? | 9 | -9 · -6 · 6 |
| 1 V2 | f(x) = x³: f(−2) = ? | -8 | 8 · -6 · 6 |
| 2 | f(x) = x⁴ + x²: 1 = achsensymmetrisch, 2 = punktsymmetrisch, 0 = keins | 1 | 2 · 0 |
| 2 V1 | f(x) = x³ − x: 1 = Achse, 2 = Punkt, 0 = keins | 2 | 1 · 0 |
| 2 V2 | f(x) = x³ + x²: 1 = Achse, 2 = Punkt, 0 = keins | 0 | 1 · 2 |
| 3 | f(x) = −2x⁴ + x: wohin für x → ∞? +1 = +∞, −1 = −∞ | -1 | 1 |
| 3 V1 | f(x) = x³ − 5: wohin für x → ∞? | 1 | -1 |
| 3 V2 | f(x) = 4 − x³: wohin für x → −∞? | 1 | -1 |
| 4 | f(x) = 1/x: f(4) = ? | 1/4 | 4 · -4 · 0 |
| 4 V1 | f(x) = √x: f(16) = ? | 4 | 8 · 256 · 16 |
| 4 V2 | f(x) = 1/x²: f(−2) = ? | 1/4 | -1/4 · -4 · 4 |

**Ganze Aufgabe zum Schluss:** f(x) = x³ − 4x. Nullstellen, Symmetrie, Verlauf für x → ±∞.  
**Lösungsweg:** x(x−2)(x+2): −2, 0, 2; punktsymmetrisch; links −∞, rechts +∞.

**Visualisierung**
- **Würfel wächst** (Animation): Kante 1→2, acht kleine Würfel füllen den großen; daneben y = x³ entsteht.
- **Regler n** von 1 bis 6: Graph xⁿ mit Punkt (1|1) und Symmetriehinweis.

### 3.4 Verschieben und Strecken
**Wofür im Abi:** Funktionsscharen (M1, M9), Wachstumsmodelle, Sinus-Modelle · **Lehrplan:** Kl. 9 LB1 (c·f(x), f(x)+c, f(x+c)), Kl. 10 LB1 (auch f(c·x))
**Einstiegsfrage:** Ein Aufzug-Fahrplan: Alles startet 2 Minuten später. Rutscht die Kurve nach links oder rechts?  
**Antwort:** Nach rechts: f(t − 2).
**Vorwissen:** Grundgraphen x², √x, 1/x.
**Kleine Schritte** (je eine Karte, danach gleich eine Frage):
1. f(x) + c: hoch oder runter.
2. f(x − c): nach rechts, f(x + c): nach links.
3. c·f(x): Höhe mal c, Nullstellen bleiben.
4. −f(x): Spiegeln an der x-Achse.
5. f(−x): an der y-Achse.
6. f(c·x): in x-Richtung um 1/c gestaucht.
7. Mehrere nacheinander: erst strecken oder spiegeln, dann verschieben (bei a·f(x − d) + e).

**Typische Fehler:** f(x + 2) nach rechts; f(2x) „doppelt so breit“; Reihenfolge Strecken/Verschieben.  
**Jonas:** g(x) = (x + 3)² liegt 3 rechts.

**Fragen** (richtig zuerst, dann falsche; V1 etwas leichter, V2 wie Original)

| Nr | Frage | richtig | falsch |
|---|---|---|---|
| 1 | (3∣9) auf x²: neuer Punkt für x² + 2, y = ? | 11 | 7 · 9 · 18 |
| 1 V1 | (2∣4) auf x²: y bei x² − 1 | 3 | 5 · 4 · 1 |
| 1 V2 | (2∣4) auf x²: y bei 3x² − 2 | 10 | 6 · 34 · 14 |
| 2 | Scheitel von (x − 4)²: x = ? | 4 | -4 · 0 · 16 |
| 2 V1 | Scheitel von (x + 1)²: x = ? | -1 | 1 · 0 · 2 |
| 2 V2 | Scheitel von (x + 6)² − 2: x = ? | -6 | 6 · -2 · 36 |
| 3 | f Nullstelle bei 6. Nullstelle von g(x) = f(2x)? | 3 | 12 · 8 · 6 |
| 3 V1 | f Nullstelle bei 4. g(x) = f(x − 1): Nullstelle? | 5 | 3 · 4 · -1 |
| 3 V2 | f Nullstelle bei 5. g(x) = f(x + 2)? | 3 | 7 · 5 · 10 |
| 4 | f(1) = 3. g(x) = −f(x): g(1) = ? | -3 | 3 · 1/3 · -1 |
| 4 V1 | f(2) = 5. g(x) = f(x) + 4: g(2) = ? | 9 | 5 · 1 · 20 |
| 4 V2 | f(2) = 5. g(x) = f(−x): g(−2) = ? | 5 | -5 · -2 · 1/5 |

**Ganze Aufgabe zum Schluss:** Die Normalparabel wird an der x-Achse gespiegelt, um 3 nach rechts und 4 nach oben verschoben. Gleichung und Nullstellen.  
**Lösungsweg:** g(x) = −(x − 3)² + 4; (x−3)² = 4 → x = 1 und 5.

**Visualisierung**
- **Regler** a, d, e auf y = a(x − d)² + e mit Ausgangsparabel blass.
- **Zeitverschiebung** (Animation): zwei Läufer auf einer Bahn, der zweite startet 2 s später; seine Weg-Zeit-Kurve liegt rechts.

### 3.5 e-Funktion und ln
**Wofür im Abi:** zentral in Analysis: Ableiten, Integrieren, Wachstum, Zerfall (M1, M6) · **Lehrplan:** Kl. 10 LB1 (Exponentialfunktionen), LB4 (Logarithmusfunktionen; eˣ, ln x sicher)
**Einstiegsfrage:** Ein Video wird geteilt: 100 Aufrufe, jede Stunde doppelt so viele. Wie viele nach 5 Stunden?  
**Antwort:** 3200 (100 · 2⁵).
**Vorwissen:** Potenzen, Logarithmus.
**Kleine Schritte** (je eine Karte, danach gleich eine Frage):
1. Wachstum: mal gleichem Faktor statt plus.
2. aˣ: a > 1 wächst, 0 < a < 1 fällt.
3. e ≈ 2,718 als besondere Basis.
4. Graph eˣ: (0|1), immer über 0, y = 0 Asymptote.
5. e^(−x): Spiegelung, Zerfall.
6. ln x: Umkehrung, (1|0), nur x > 0.
7. Modell N(t) = N₀·a^t = N₀·e^(kt) mit k = ln a.

**Typische Fehler:** e⁰ = 0; ln x für x ≤ 0; linear statt exponentiell; e^(a+b) = e^a + e^b.  
**Jonas:** 100, dann 200, dann 300: „verdoppelt sich“.

**Fragen** (richtig zuerst, dann falsche; V1 etwas leichter, V2 wie Original)

| Nr | Frage | richtig | falsch |
|---|---|---|---|
| 1 | e⁰ = ? | 1 | 0 · e · -1 |
| 1 V1 | ln 1 = ? | 0 | 1 · e · -1 |
| 1 V2 | e^(ln 3) = ? | 3 | e^3 · ln(3) · 1 |
| 2 | y-Achsenschnitt von 5·eˣ | 5 | 1 · 5*e · 0 |
| 2 V1 | y-Achsenschnitt von eˣ + 2 | 3 | 2 · 1 · e+2 |
| 2 V2 | y-Achsenschnitt von 4·e^(−x) − 1 | 3 | 4 · -1 · 4/e-1 |
| 3 | 200 wächst um 10 % je Jahr: nach 2 Jahren | 242 | 240 · 220 · 400 |
| 3 V1 | 100 verdoppelt: nach 3 Schritten | 800 | 600 · 300 · 700 |
| 3 V2 | 800 halbiert sich je Tag: nach 3 Tagen | 100 | 200 · -400 · 267 |
| 4 | N(t) = 50·e^(kt), N(1) = 100: k = ? | ln(2) | 2 · ln(100) · 50 |
| 4 V1 | N(t) = e^(kt), N(1) = 3: k = ? | ln(3) | 3 · e^3 · 1/3 |
| 4 V2 | N(t) = 80·e^(kt), N(2) = 20: k = ? | ln(1/4)/2 | ln(1/4) · ln(4)/2 · -1/4 |

**Ganze Aufgabe zum Schluss:** Ein Guthaben von 500 € wächst um 4 % pro Jahr. Term, Stand nach 3 Jahren (gerundet).  
**Lösungsweg:** K(t) = 500·1,04ᵗ; K(3) ≈ 562,43 €.

**Visualisierung**
- **Teilen-Welle** (Animation): Handys leuchten der Reihe nach (1,2,4,8…), Graph entsteht, linearer Vergleich blass dahinter.
- **Regler** k in e^(kx): wachsen/fallen, Punkt (0|1) bleibt.
- **Spiegelung** eˣ ↔ ln x an y = x (falls nicht in mg1 gezeigt).

### 3.6 Sinus und Kosinus
**Wofür im Abi:** trigonometrische Ableitungen und Integrale, periodische Modelle (M1, M6) · **Lehrplan:** Kl. 10 LB1 (Sinusfunktion, Bogenmaß, Parameter)
**Einstiegsfrage:** Riesenrad, Radius 10 m, Mitte 12 m hoch, eine Runde in 8 min, Start unten. Wie hoch bist du nach 4 min?  
**Antwort:** 22 m (oben).
**Vorwissen:** Sinus im Dreieck (mg4), Kreisumfang.
**Kleine Schritte** (je eine Karte, danach gleich eine Frage):
1. Punkt dreht auf dem Einheitskreis: Höhe = sin.
2. Bogenmaß: 360° = 2π.
3. Sinuskurve aus der Drehung.
4. Werte merken bei 0, π/2, π, 3π/2, 2π.
5. Kosinus: um π/2 nach links verschobener Sinus.
6. a·sin x: Amplitude a.
7. sin x + d: Mittellinie.
8. sin(bx): Periode 2π/b.

**Typische Fehler:** Rechner im Gradmaß; Periode = b statt 2π/b; Amplitude = Differenz von Maximum und Minimum statt Hälfte.  
**Jonas:** sin(2x) hat Periode 4π.

**Fragen** (richtig zuerst, dann falsche; V1 etwas leichter, V2 wie Original)

| Nr | Frage | richtig | falsch |
|---|---|---|---|
| 1 | 180° im Bogenmaß | pi | 2*pi · 180 · pi/2 |
| 1 V1 | 90° im Bogenmaß | pi/2 | pi · 90 · 2*pi |
| 1 V2 | 270° im Bogenmaß | 3*pi/2 | 2*pi/3 · 3*pi · 270 |
| 2 | sin(π/2) | 1 | 0 · -1 · pi/2 |
| 2 V1 | cos(0) | 1 | 0 · -1 · pi |
| 2 V2 | cos(π) | -1 | 1 · 0 · pi |
| 3 | Amplitude von 3·sin x | 3 | 6 · 1 · 2*pi |
| 3 V1 | Amplitude von 5·sin x + 2 | 5 | 7 · 10 · 2 |
| 3 V2 | Max 9, Min 1: Amplitude | 4 | 8 · 9 · 5 |
| 4 | Periode von sin(2x) | pi | 4*pi · 2 · 2*pi |
| 4 V1 | Periode von sin(4x) | pi/2 | 8*pi · 4 · pi |
| 4 V2 | Periode von sin(x/2) | 4*pi | pi · pi/2 · 2*pi |

**Ganze Aufgabe zum Schluss:** Zum Riesenrad: h(t) = 12 − 10·cos(π/4 · t). Höhe nach 0, 2, 4 min; Periode.  
**Lösungsweg:** 2 m, 12 m, 22 m; Periode 2π/(π/4) = 8 min.

**Visualisierung**
- **Riesenrad** (Animation, A11): Gondel dreht, rechts entsteht h(t) mit denselben Höhen; Halt bei unten, Mitte, oben.
- **Regler** a, b, d mit Amplitude, Periode, Mittellinie beschriftet.

## 4. Prüfungsaufgaben für „Üben“

**P1 Skizze ohne Hilfsmittel.** f(x) = (x − 1)² − 4. (a) Scheitel. (b) Nullstellen. (c) y-Achsenschnitt.  
*Lösung:* (a) (1|−4). (b) −1, 3. (c) −3.

**P2 Kostengerade und Nullstelle.** Ein Tank mit 60 l verliert gleichmäßig; nach 5 min sind es 45 l. (a) Gleichung. (b) Wann leer?  
*Lösung:* (a) V(t) = −3t + 60. (b) 20 min.

**P3 Zerfall.** N(t) = 200·e^(−kt), N(5) = 100. (a) k. (b) N(10).  
*Lösung:* (a) k = ln 2/5 ≈ 0,139. (b) 50.

**P4 Periodisches Modell.** T(t) = 15 + 8·sin(π/12 · t) (°C, t in h, Modell). (a) Maximum. (b) Periode. (c) erster Zeitpunkt des Maximums.  
*Lösung:* (a) 23 °C. (b) 24 h. (c) t = 6.

## 5. Werte und Fakten
Keine Stoffwerte. Zahlen in Alltagsbeispielen (Scooter, Riesenrad, Ball, Guthaben) sind erfunden. e ≈ 2,718. Lehrplanstellen aus `lehrplan-mathe.md`.

## 6. Unsicher / Fragen an Gustav
- Sechs Stationen, die letzten beiden sind dicht: e/ln und Sinus ggf. teilen?
- Ja/Nein- und Code-Fragen (1 = ja …) sind nur Kurzschreibweise; beim Bauen als `mc` mit Wörtern.
- Fehlermuster sind Unterrichtserfahrung, ohne Häufigkeitsbeleg.

**Geprüft** (Python/sympy): 72 Frage-Fassungen (Lösung stimmt, keine falsche Antwort stimmt zufällig), 21 Rechnungen der Schluss- und Prüfungsaufgaben. 0 Fassungen mit Textantwort nur von Hand. **Nicht geprüft:** Darstellung in der App, Animationen, Didaktik am Schüler; die Lösungswege als Text nur von Hand.

**Gegengeprüft (Hauptsitzung, 23.12.):** gelesen, Fragen mit eigenem Skript auf doppelte Antworten geprüft, Gleichungen und Umformungen teils unabhängig nachgerechnet. Beim Bauen beachten: Tipps und Erklärungen fehlen, 4 Fragen decken nicht alle kleinen Schritte ab (je Schritt eine Frage ergänzen). Reihenfolge der Stationen wie vorgeschlagen in `themen.ts` übernommen.
