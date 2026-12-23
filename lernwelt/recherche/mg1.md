# mg1 · Rechnen mit Termen (Grundlagen, GK = LK)

## 1. Umfang laut Lehrplan
- **Rein:** Klammern/Vorzeichen (Kl. 7 LB2, Kl. 8 LB1), binomische Formeln (Kl. 8 LB1), Brüche (Kl. 5 LB2, Kl. 6 LB1; Bruchterme nur einfach, Kl. 8 LB1), Potenzen (Kl. 5 LB1, Kl. 9 LB1), Wurzeln (Kl. 7 LB2, Kl. 9 LB1), Logarithmus (Kl. 10 LB4).
- **Draußen:** Herleitungen, Polynomdivision, Wurzelgleichungen, Nenner rational machen, Basiswechsel als eigenes Thema, Ungleichungen.
- Keine LK-Teile (Auftrag H in `UEBERGABE-LERNPFADE.md`). Das Potenzgesetz-Material bei simpleclub liegt laut `abgleich-mathe.md` nur auf Kl.-9-Niveau.

## 2. Stationen
Reihenfolge aus `themen.ts` passt: Klammern → Binome (brauchen Klammern) → Brüche → Potenzen → Wurzeln (Potenz mit Bruchhochzahl) → Logarithmus (Umkehrung der Potenz). Keine Änderung. „Klammern“ sollte das Ausklammern nur anreißen; ausführlich in mg2 Station Ausklammern. Kurz halten: je Station 4 Kernfragen; wer alle auf Anhieb schafft, ist schnell durch.

## 3. Je Station

### 3.1 Klammern und Vorzeichen
**Wofür im Abi:** jede Ableitung, Differenz f − g bei Flächen (M6), Ortsvektoren/Verbindungsvektoren (M3) · **Lehrplan:** Kl. 7 LB2 (rationale Zahlen), Kl. 8 LB1 (Terme ohne Hilfsmittel umformen)
**Einstiegsfrage:** Im Laden: 50 €, du kaufst ein Shirt für 20 € und bekommst darauf 5 € Rabatt. Ist „50 − 20 − 5“ oder „50 − (20 − 5)“ dein Restgeld?  
**Antwort:** 50 − (20 − 5) = 35 €. Der Rabatt steht in der Klammer mit Minus davor und kommt deshalb dazu: 50 − 20 + 5.
**Vorwissen:** Mit negativen Zahlen rechnen; Punkt vor Strich.
**Kleine Schritte** (je eine Karte, danach gleich eine Frage):
1. Minus vor einer Zahl und Minus mal Minus: (−3)·(−4) = 12.
2. −3² = −9, aber (−3)² = 9.
3. Plus vor der Klammer: Klammer einfach weglassen.
4. Minus vor der Klammer: jedes Vorzeichen in der Klammer dreht sich.
5. Zahl vor der Klammer: mit jedem Summanden malnehmen.
6. Klammer mal Klammer: jeder mit jedem (Rechteck mit 4 Feldern).
7. Zusammenfassen nur bei gleicher Art (x mit x, x² mit x²).

**Typische Fehler:** Minus nur auf den ersten Summanden; −3² = 9; beim Ausmultiplizieren nur erster Summand; x² + x = x³.  
**Jonas:** 5 − (x − 2) = 5 − x − 2 = 3 − x (richtig: 7 − x).

**Fragen** (richtig zuerst, dann falsche; V1 etwas leichter, V2 wie Original)

| Nr | Frage | richtig | falsch |
|---|---|---|---|
| 1 | −3² = ? | -9 | 9 · -6 · 6 |
| 1 V1 | −2² = ? | -4 | 4 · -2 · 2 |
| 1 V2 | −5² = ? | -25 | 25 · -10 · 10 |
| 2 | 8 − (x − 3) | 11-x | 5-x · x+11 · 5+x |
| 2 V1 | 6 − (x − 1) | 7-x | 5-x · 7+x · x-7 |
| 2 V2 | 4 − (2x − 9) | 13-2x | -5-2x · 13+2x · 2x-13 |
| 3 | −2(x − 4) | -2x+8 | -2x-8 · -2x-4 · 2x-8 |
| 3 V1 | 3(x + 2) | 3x+6 | 3x+2 · x+6 · 3x+5 |
| 3 V2 | −3(2x − 5) | -6x+15 | -6x-15 · -6x-5 · 6x-15 |
| 4 | (x + 2)(x + 5) | x^2+7x+10 | x^2+10 · x^2+10x+7 · 2x+7 |
| 4 V1 | (x + 1)(x + 3) | x^2+4x+3 | x^2+3 · x^2+3x+4 · 2x+4 |
| 4 V2 | (x − 2)(x + 6) | x^2+4x-12 | x^2-12 · x^2+8x-12 · x^2-4x-12 |

**Ganze Aufgabe zum Schluss:** Ein Beet ist (x + 4) m lang und (x + 2) m breit. Davon geht ein Quadrat x · x ab (Teich). Wie groß ist der Rest als Term, und wie groß für x = 3?  
**Lösungsweg:** (x+4)(x+2) − x² = x² + 6x + 8 − x² = 6x + 8. Für x = 3: 26 m².

**Visualisierung**
- **Minus-Klammer als Kassenzettel** (Animation): Konto-Balken 50. Schritt 1 Balken 20 wird abgezogen, 2 ein Stück 5 springt zurück, 3 Term 50 − (20 − 5) daneben, 4 wird zu 50 − 20 + 5 = 35. Gold = was sich bewegt, Lila = Ergebnis.
- **Vier Felder** (Animation/Regler): Rechteck (x+2)(x+5), zerlegt in x², 5x, 2x, 10; je Feld ein Schritt, Farbe Seite = Farbe Feld; am Ende Regler x von 1 bis 5 mit Flächenwert.

### 3.2 Binomische Formeln
**Wofür im Abi:** Ausmultiplizieren vor dem Ableiten, Beträge und Abstände (M4), Scheitelform, Nullstellen wie x² − 9 = 0 · **Lehrplan:** Kl. 8 LB1 (binomische Formeln)
**Einstiegsfrage:** Ein quadratisches Zimmer 3 m × 3 m wird in beide Richtungen um 1 m größer. Kommt nur 1 m² dazu?  
**Antwort:** Nein, 7 m² (16 − 9): zwei Streifen 3·1 und ein Eckquadrat 1·1.
**Vorwissen:** Klammer mal Klammer.
**Kleine Schritte** (je eine Karte, danach gleich eine Frage):
1. (a + b)² heißt (a + b)(a + b).
2. Bild: a², zweimal ab, b².
3. Erste Formel üben mit Zahl: (x + 3)².
4. Zweite Formel: (a − b)², mittleres Glied negativ, b² bleibt positiv.
5. Dritte Formel: (a + b)(a − b) = a² − b².
6. Rückwärts: a² − b² wieder in Klammern zerlegen.
7. Mit Vorfaktor: (2x + 1)², der Faktor wird mitquadriert.

**Typische Fehler:** (a + b)² = a² + b²; (2x)² = 2x²; (a − b)² endet auf −b²; x² + 9 „zerlegt“.  
**Jonas:** (x + 5)² = x² + 25.

**Fragen** (richtig zuerst, dann falsche; V1 etwas leichter, V2 wie Original)

| Nr | Frage | richtig | falsch |
|---|---|---|---|
| 1 | (x + 4)² | x^2+8x+16 | x^2+16 · x^2+4x+16 · 2x+8 |
| 1 V1 | (x + 1)² | x^2+2x+1 | x^2+1 · x^2+x+1 · 2x+2 |
| 1 V2 | (x + 7)² | x^2+14x+49 | x^2+49 · x^2+7x+49 · 2x+14 |
| 2 | (x − 5)² | x^2-10x+25 | x^2-25 · x^2-10x-25 · x^2+25 |
| 2 V1 | (x − 2)² | x^2-4x+4 | x^2-4 · x^2-4x-4 · x^2+4 |
| 2 V2 | (2x − 3)² | 4x^2-12x+9 | 4x^2-9 · 2x^2-12x+9 · 4x^2-6x+9 |
| 3 | (x + 3)(x − 3) | x^2-9 | x^2+9 · x^2-6x-9 · x^2-6 |
| 3 V1 | (x + 2)(x − 2) | x^2-4 | x^2+4 · x^2-4x-4 · 2x |
| 3 V2 | (3x + 1)(3x − 1) | 9x^2-1 | 3x^2-1 · 9x^2+1 · 9x^2-6x-1 |
| 4 | x² − 16 als Produkt | (x-4)(x+4) | (x-4)^2 · (x-8)(x+8) · (x+4)^2 |
| 4 V1 | x² − 1 als Produkt | (x-1)(x+1) | (x-1)^2 · x(x-1) · (x+1)^2 |
| 4 V2 | 4x² − 25 als Produkt | (2x-5)(2x+5) | (2x-5)^2 · (4x-5)(4x+5) · (2x+5)^2 |

**Ganze Aufgabe zum Schluss:** Ein Quadrat mit Seite x wächst auf x + 2. Die Fläche wächst um 24 m². Wie lang war die Seite?  
**Lösungsweg:** (x + 2)² − x² = 24 → 4x + 4 = 24 → x = 5 m.

**Visualisierung**
- **Zimmer wächst** (Animation, Gegenstand = Zimmer mit Möbeln): 1 Quadrat 3×3, 2 rechter Streifen, 3 oberer Streifen, 4 Ecke leuchtet („die wird oft vergessen“), 5 9 + 3 + 3 + 1 = 16. Danach Regler a, b mit Term darunter.
- **Dritte Formel als Umbau** (Animation): aus a² ein b²-Eck ausschneiden, Reststreifen umlegen zum Rechteck (a+b) × (a−b), Zahlen 5 und 2: 21.

### 3.3 Bruchrechnung
**Wofür im Abi:** Quotientenregel (M1), Steigungen, Wahrscheinlichkeiten und Baumdiagramm (M5), Stammfunktionen mit Vorfaktoren (M6); hilfsmittelfreier Teil · **Lehrplan:** Kl. 5 LB2, Kl. 6 LB1 (gebrochene Zahlen)
**Einstiegsfrage:** Eine halbe Pizza und noch ein Drittel Pizza: Ist das 2/5 Pizza?  
**Antwort:** Nein, 5/6. Erst gleich große Stücke (Sechstel): 3/6 + 2/6.
**Vorwissen:** Kleines Einmaleins.
**Kleine Schritte** (je eine Karte, danach gleich eine Frage):
1. Zähler und Nenner: in wie viele Stücke, wie viele davon.
2. Kürzen und Erweitern: gleiche Menge, andere Stücke.
3. Addieren bei gleichem Nenner.
4. Addieren bei verschiedenem Nenner: erst gleichnamig.
5. Multiplizieren: oben mal oben, unten mal unten.
6. Dividieren: mit dem Kehrwert malnehmen.
7. Kürzen nur bei Faktoren, nie bei Summanden.
8. Brüche mit x: 1/x + 2/x, x-Werte, die den Nenner 0 machen, sind verboten.

**Typische Fehler:** 1/2 + 1/3 = 2/5; (x + 3)/3 „gekürzt“ zu x + 1 oder x; beim Teilen den falschen Bruch umdrehen.  
**Jonas:** (x + 6)/6 = x (richtig: x/6 + 1).

**Fragen** (richtig zuerst, dann falsche; V1 etwas leichter, V2 wie Original)

| Nr | Frage | richtig | falsch |
|---|---|---|---|
| 1 | 1/2 + 1/5 | 7/10 | 2/7 · 1/10 · 2/10 |
| 1 V1 | 1/4 + 1/4 | 1/2 | 2/8 · 1/8 · 1/16 |
| 1 V2 | 2/3 + 1/4 | 11/12 | 3/7 · 3/12 · 2/12 |
| 2 | 3/4 · 2/9 | 1/6 | 5/13 · 27/8 · 35/36 |
| 2 V1 | 1/2 · 3/5 | 3/10 | 4/7 · 5/6 · 11/10 |
| 2 V2 | 5/6 · 9/10 | 3/4 | 14/16 · 25/27 · 26/15 |
| 3 | 2/3 : 4/5 | 5/6 | 8/15 · 6/5 · 2/15 |
| 3 V1 | 1/2 : 1/4 | 2 | 1/8 · 1/2 · 4 |
| 3 V2 | 3/8 : 9/4 | 1/6 | 27/32 · 6 · 3/2 |
| 4 | (3x + 6)/3 kürzen | x+2 | x+6 · 3x+2 · x+3 |
| 4 V1 | (2x + 4)/2 kürzen | x+2 | x+4 · 2x+2 · 4x |
| 4 V2 | (x² + 5x)/x kürzen (x ≠ 0) | x+5 | x^2+5 · 5x · 6x |

**Ganze Aufgabe zum Schluss:** Von einer Klasse fahren 2/3 mit dem Bus. Von diesen steigt 1/4 an der Schule A aus. Welcher Anteil ist das, und wie viele sind es bei 24 Personen? Welcher Anteil fährt nicht Bus?  
**Lösungsweg:** 2/3 · 1/4 = 1/6, also 4 Personen. Nicht Bus: 1 − 2/3 = 1/3. (Vorbereitung auf das Baumdiagramm.)

**Visualisierung**
- **Pizza** (Animation): 1 halbe Pizza, 2 Drittel daneben, 3 beide werden in Sechstel geschnitten, 4 Stücke rutschen zusammen: 5/6.
- **Mal = Anteil vom Anteil** (Standbild/Animation): Rechteck in 4 Spalten und 9 Zeilen, 3/4 gold, davon 2/9 lila, 6 von 36 Feldern = 1/6.

### 3.4 Potenzgesetze
**Wofür im Abi:** Potenzregel beim Ableiten und Integrieren (1/x² = x⁻²), e-Funktionen (M1, M6), Bernoulli-Formel (M5) · **Lehrplan:** Kl. 5 LB1 (Potenz als wiederholte Multiplikation), Kl. 9 LB1 (Potenzgesetze)
**Einstiegsfrage:** Ein Gerücht: Jede Person erzählt es jeden Tag einer neuen, die Zahl verdoppelt sich. Nach 3 Tagen und dann noch einmal 4 Tagen: mal wie viel?  
**Antwort:** 2³ · 2⁴ = 2⁷ = 128.
**Vorwissen:** Potenz als wiederholtes Malnehmen.
**Kleine Schritte** (je eine Karte, danach gleich eine Frage):
1. aⁿ ausschreiben.
2. Gleiche Basis mal: Hochzahlen addieren.
3. Gleiche Basis geteilt: subtrahieren.
4. Potenz hoch Zahl: multiplizieren.
5. Produkt hoch n: jeder Faktor bekommt n.
6. a⁰ = 1.
7. a⁻ⁿ = 1/aⁿ.
8. a^(1/n) ist die n-te Wurzel (Brücke zur nächsten Station).

**Typische Fehler:** 2³ · 2⁴ = 2¹² oder 4⁷; 2⁻³ = −8; a² + a³ = a⁵; (3x)² = 3x².  
**Jonas:** x⁻² = −x².

**Fragen** (richtig zuerst, dann falsche; V1 etwas leichter, V2 wie Original)

| Nr | Frage | richtig | falsch |
|---|---|---|---|
| 1 | x³ · x⁵ | x^8 | x^15 · 2x^8 · x^2 |
| 1 V1 | x² · x³ | x^5 | x^6 · 2x^5 · x |
| 1 V2 | x⁴ · x | x^5 | x^4 · 2x^5 · x^3 |
| 2 | (x³)⁴ | x^12 | x^7 · x^81 · 4x^3 |
| 2 V1 | (x²)³ | x^6 | x^5 · x^8 · 3x^2 |
| 2 V2 | (2x³)² | 4x^6 | 2x^6 · 4x^5 · 2x^5 |
| 3 | 2⁻³ | 1/8 | -8 · -6 · 8 |
| 3 V1 | 5⁻¹ | 1/5 | -5 · 5 · -1/5 |
| 3 V2 | 3⁻² | 1/9 | -9 · -6 · 9 |
| 4 | 1/x⁴ als Potenz | x^-4 | -x^4 · x^(1/4) · x^4 |
| 4 V1 | 1/x als Potenz | x^-1 | -x · x^0 · x |
| 4 V2 | 3/x² als Potenz | 3x^-2 | 1/(3x^2) · -3x^2 · 3x^2 |

**Ganze Aufgabe zum Schluss:** Eine Bakterienkultur hat 500 Bakterien und verdoppelt sich stündlich. (a) Wie viele sind es nach 3 h? (b) Wie viele sind es nach weiteren 2 h?  
**Lösungsweg:** 500 · 2³ = 4000. 2³ · 2² = 2⁵, also 500 · 32 = 16000.

**Visualisierung**
- **Faktoren zählen** (Animation): 2·2·2 und 2·2·2·2 als Kärtchen, rutschen zusammen: 7 Stück.
- **Treppe nach unten** (Animation): 2³=8, 2²=4, 2¹=2, dann weiter halbieren: 2⁰=1, 2⁻¹=1/2; Gerüchte-Figuren daneben verschwinden mit. Begründet a⁰ und a⁻ⁿ ohne Herleitung.

### 3.5 Wurzelgesetze
**Wofür im Abi:** Vektorlänge und Abstand (M4), pq-Formel, Standardabweichung (M5), Ableitung von √x · **Lehrplan:** Kl. 7 LB2 (Quadratwurzel), Kl. 9 LB1 (Radizieren, rationale Exponenten)
**Einstiegsfrage:** Ein quadratischer Garten hat 49 m². Wie lang ist eine Seite? Und bei doppelter Fläche: doppelt so lang?  
**Antwort:** 7 m. Bei 98 m² nur √98 = 7·√2 ≈ 9,9 m.
**Vorwissen:** Quadratzahlen bis 20².
**Kleine Schritte** (je eine Karte, danach gleich eine Frage):
1. √a: die nicht negative Zahl, deren Quadrat a ist.
2. Schätzen: √50 liegt zwischen 7 und 8.
3. √(a·b) = √a · √b.
4. Teilweise Wurzel ziehen: √50 = 5√2.
5. √(a/b) = √a/√b.
6. Nie bei Plus: √(9 + 16) = 5, nicht 7.
7. √x = x^(1/2), 1/√x = x^(−1/2).
8. √(x²) = |x|; aber x² = 9 hat zwei Lösungen.

**Typische Fehler:** √(a² + b²) = a + b; √9 = ±3; √50 = 25.  
**Jonas:** √(36 + 64) = 6 + 8 = 14.

**Fragen** (richtig zuerst, dann falsche; V1 etwas leichter, V2 wie Original)

| Nr | Frage | richtig | falsch |
|---|---|---|---|
| 1 | √(9 + 16) | 5 | 7 · 25 · 12.5 |
| 1 V1 | √(16 + 9) + 1 | 6 | 8 · 26 · 13.5 |
| 1 V2 | √(36 + 64) | 10 | 14 · 100 · 50 |
| 2 | √50 vereinfachen | 5*sqrt(2) | 25 · 2*sqrt(5) · 10*sqrt(5) |
| 2 V1 | √12 vereinfachen | 2*sqrt(3) | 6 · 3*sqrt(2) · 4*sqrt(3) |
| 2 V2 | √72 vereinfachen | 6*sqrt(2) | 36 · 2*sqrt(6) · 36*sqrt(2) |
| 3 | √2 · √18 | 6 | sqrt(20) · 36 · 18 |
| 3 V1 | √2 · √8 | 4 | sqrt(10) · 16 · 8 |
| 3 V2 | √75 / √3 | 5 | sqrt(72) · 25 · sqrt(5) |
| 4 | √x als Potenz | x^(1/2) | x^-2 · x^-1 · x^2 |
| 4 V1 | ³√x als Potenz | x^(1/3) | x^-3 · x^3 · x/3 |
| 4 V2 | 1/√x als Potenz | x^(-1/2) | x^(1/2) · x^-2 · -x^(1/2) |

**Ganze Aufgabe zum Schluss:** Ein Bildschirm ist 48 cm breit und 36 cm hoch. Wie lang ist die Diagonale?  
**Lösungsweg:** √(48² + 36²) = √(2304 + 1296) = √3600 = 60 cm.

**Visualisierung**
- **Garten mit Seitenlänge** (Regler): Fläche einstellen, Quadrat wächst, Seite √A wird angezeigt; Markierung: doppelte Fläche ergibt 1,41-fache Seite.
- **√(9+16) gegen 3+4** (Standbild): drei Quadrate 9, 16, 25 und zwei Strecken 5 und 7 untereinander.

### 3.6 Logarithmus
**Wofür im Abi:** Nullstellen und Schnittpunkte bei e-Funktionen, Wachstum und Zerfall, Mindestanzahl n bei Bernoulli-Ketten (M5) · **Lehrplan:** Kl. 10 LB4 (Logarithmus als Umkehrung, aˣ = b)
**Einstiegsfrage:** Ein neues Konto hat 1 Follower. Die Zahl verdoppelt sich jeden Tag. Nach wie vielen Tagen sind es 64?  
**Antwort:** 6 Tage, denn 2⁶ = 64, also log₂ 64 = 6.
**Vorwissen:** Potenzen mit natürlichen und negativen Hochzahlen.
**Kleine Schritte** (je eine Karte, danach gleich eine Frage):
1. Frage „2 hoch wie viel ist 8?“ heißt log₂ 8.
2. Zehnerlogarithmus lg: Nullen zählen.
3. ln ist der Logarithmus zur Basis e ≈ 2,718.
4. ln(1) = 0, ln(e) = 1, ln(e^x) = x, e^(ln x) = x.
5. Nur positive Zahlen haben einen Logarithmus.
6. ln(a·b) = ln a + ln b.
7. ln(a/b) = ln a − ln b.
8. ln(a^n) = n · ln a (holt x aus der Hochzahl).

**Typische Fehler:** log₂ 8 = 4; ln(a + b) = ln a + ln b; ln(0) = 0; ln(a)/ln(b) = ln(a − b).  
**Jonas:** ln(x + 2) = ln x + ln 2.

**Fragen** (richtig zuerst, dann falsche; V1 etwas leichter, V2 wie Original)

| Nr | Frage | richtig | falsch |
|---|---|---|---|
| 1 | log₂ 32 | 5 | 16 · 6 · 64 |
| 1 V1 | log₂ 8 | 3 | 4 · 6 · 16 |
| 1 V2 | log₃ 81 | 4 | 27 · 3 · 243 |
| 2 | lg 1000 | 3 | 100 · 10 · 4 |
| 2 V1 | lg 100 | 2 | 10 · 50 · 3 |
| 2 V2 | lg 0,01 | -2 | 2 · -100 · 0 |
| 3 | ln(e⁴) | 4 | e^4 · 4e · 1 |
| 3 V1 | ln(e) | 1 | e · 0 · -1 |
| 3 V2 | e^(ln 7) | 7 | e^7 · ln(7) · 1 |
| 4 | ln 2 + ln 5 | ln(10) | ln(7) · ln(32) · ln(2.5) |
| 4 V1 | ln 3 + ln 4 | ln(12) | ln(7) · ln(81) · ln(3/4) |
| 4 V2 | 3 · ln 2 | ln(8) | ln(6) · ln(5) · ln(9) |

**Ganze Aufgabe zum Schluss:** 100 € verdoppeln sich (Rechenbeispiel) alle 10 Jahre. Nach wie vielen Jahren sind es 1600 €?  
**Lösungsweg:** 100 · 2^n = 1600 → 2^n = 16 → n = log₂ 16 = 4 Verdopplungen → 40 Jahre.

**Visualisierung**
- **Vorwärts und rückwärts** (Animation): Kästchen 1→2→4→…→64, Zähler „Tage“; dann Frage rückwärts: Ziel 64, Zähler läuft, Pfeil beschriftet log₂.
- **Spiegelbild** (Animation): Graph eˣ, Punkt (1|e) wird an y = x gespiegelt, ln entsteht Stück für Stück.

## 4. Prüfungsaufgaben für „Üben“

**P1 Term vor dem Ableiten.** f(x) = (x − 2)² · x. (a) Ausmultiplizieren. (b) Bestimme f(3).  
*Lösung:* (a) x³ − 4x² + 4x. (b) 3.

**P2 Umschreiben in Potenzen.** g(x) = 3/x² + √x (x > 0). (a) Als Potenzen schreiben. (b) g(1) und g(4).  
*Lösung:* (a) 3x⁻² + x^(1/2). (b) g(1) = 4, g(4) = 3/16 + 2 = 35/16.

**P3 Abstand im Raum.** A(1|2|2), B(3|5|8). (a) Verbindungsvektor. (b) Länge.  
*Lösung:* (a) (2|3|6). (b) √(4+9+36) = 7.

**P4 Wirkstoffabbau.** Von 80 mg bleibt jede Stunde die Hälfte. (a) Nach 3 h? (b) Wann sind es 5 mg?  
*Lösung:* (a) 80 · 2⁻³ = 10 mg. (b) 2⁻ⁿ = 1/16, n = 4 h.

## 5. Werte und Fakten
Keine Stoffwerte. e ≈ 2,71828 (selbst rechenbar). Alle Alltagszahlen sind erfundene Rechenbeispiele. Lehrplanstellen aus `lernwelt/lehrplan/lehrplan-mathe.md`; die Zuordnung „wofür im Abi“ ist eigene Einschätzung aus den Lernbereichen 11/12.

## 6. Unsicher / Fragen an Gustav
- Die typischen Fehler sind Unterrichtserfahrung, nicht mit Häufigkeiten belegt (die passenden Hochschulquellen waren gesperrt: tu-dresden.de, mint-kolleg.kit.edu; nur Suchausschnitte gesehen).
- Soll vor jeder Station ein 2-Fragen-Check stehen, der bei Erfolg die Station überspringen lässt? (Für Abiturienten sinnvoll, braucht App-Funktion.)
- Merksätze: keiner aus `MERKSAETZE.md` passt; keine neuen verwendet.

**Geprüft** (Python/sympy): 72 Frage-Fassungen (Lösung stimmt, keine falsche Antwort stimmt zufällig), 17 Rechnungen der Schluss- und Prüfungsaufgaben. 0 Fassungen mit Textantwort nur von Hand. **Nicht geprüft:** Darstellung in der App, Animationen, Didaktik am Schüler; die Lösungswege als Text nur von Hand.

**Gegengeprüft (Hauptsitzung, 23.12.):** gelesen, Fragen mit eigenem Skript auf doppelte Antworten geprüft, Gleichungen und Umformungen teils unabhängig nachgerechnet. Beim Bauen beachten: Tipps und Erklärungen fehlen, 4 Fragen decken nicht alle kleinen Schritte ab (je Schritt eine Frage ergänzen).
