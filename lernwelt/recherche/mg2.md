# mg2 · Gleichungen lösen (Grundlagen, GK = LK)

## 1. Umfang laut Lehrplan
- **Rein:** lineare Gleichungen und Formeln umstellen (Kl. 5/6 inhaltlich, Kl. 7 LB2 Äquivalenzumformungen), quadratische Gleichungen mit Lösungsformel und Diskriminante (Kl. 9 LB1), Exponentialgleichungen aˣ = b (Kl. 10 LB4), LGS 2×2 mit Lösbarkeit (Kl. 8 LB3).
- **Ergänzend (nicht ausdrücklich im Lehrplan):** Ausklammern + Nullprodukt als eigene Station, Substitution.
- **Draußen:** abc-Formel und quadratische Ergänzung (eine Formel reicht), Ungleichungen, Wurzel- und Bruchgleichungen, Polynomdivision.

## 2. Stationen
Vorschlag, abweichend von `themen.ts`: **Ausklammern und Nullprodukt vor pq-Formel** (einfacher, und die häufigste Falle „durch x teilen“ kommt früh). Also: Umstellen → Ausklammern/Nullprodukt → pq → Substitution → Exponential → Gleichungssysteme. Substitution braucht pq, Exponential braucht mg1-Logarithmus. ids in `themen.ts` bleiben gleich, nur Reihenfolge.
Alternativ könnte Gleichungssysteme direkt nach Umstellen stehen (keine Abhängigkeit zur pq).

## 3. Je Station

### 3.1 Gleichungen umstellen
**Wofür im Abi:** Schnittpunkte, Parameter bestimmen (M1 Steckbrief), Formeln in Sachaufgaben · **Lehrplan:** Kl. 5/6 (Gleichungen inhaltlich), Kl. 7 LB2 (Äquivalenzumformungen, Formeln umstellen)
**Einstiegsfrage:** Taxi: 4 € Grundpreis, 2 € je km. Du hast 18 €. Wie weit kommst du?  
**Antwort:** 4 + 2x = 18 → x = 7 km.
**Vorwissen:** Gegenrechenarten; Klammern auflösen.
**Kleine Schritte** (je eine Karte, danach gleich eine Frage):
1. Gleichung = Waage, beide Seiten gleich.
2. Plus/Minus rückgängig machen.
3. Mal/Geteilt rückgängig machen.
4. x auf beiden Seiten: erst auf eine Seite bringen.
5. Klammern zuerst auflösen.
6. Brüche: mit dem Nenner malnehmen.
7. Formel nach einer Größe umstellen (v = s/t).
8. Probe durch Einsetzen.

**Rezept:** Klammern und Brüche weg → x nach links, Zahlen nach rechts → durch den Faktor teilen → Probe

**Typische Fehler:** Vorzeichen beim Rüberbringen; nur einen Summanden teilen; bei −x = 3 bleibt x = 3.  
**Jonas:** 2x + 4 = 18 → x + 4 = 9 → x = 5.

**Fragen** (richtig zuerst, dann falsche; V1 etwas leichter, V2 wie Original)

| Nr | Frage | richtig | falsch |
|---|---|---|---|
| 1 | 3x + 5 = 20 | 5 | 25/3 · 15 · 18 |
| 1 V1 | 2x + 1 = 9 | 4 | 5 · 8 · 16 |
| 1 V2 | 4x − 7 = 21 | 7 | 7/2 · 28 · 32 |
| 2 | 5x − 4 = 2x + 8 | 4 | 4/3 · 12/7 · 12 |
| 2 V1 | 3x = x + 10 | 5 | 10/3 · 5/2 · 20 |
| 2 V2 | 7x + 2 = 3x − 10 | -3 | -2 · -12/10 · 3 |
| 3 | 2(x − 3) = 10 | 8 | 13/2 · 2 · 7 |
| 3 V1 | 3(x + 1) = 12 | 3 | 11/3 · 4 · 5 |
| 3 V2 | 5 − (x − 2) = 3 | 4 | 0 · 6 · -4 |
| 4 | Stelle s = v · t nach t um | s/v | s*v · v/s · s-v |
| 4 V1 | Stelle U = 4a nach a um | U/4 | 4U · U-4 · 4/U |
| 4 V2 | Stelle A = a·h/2 nach h um | 2A/a | A*a/2 · A/(2a) · 2a/A |

**Ganze Aufgabe zum Schluss:** Zwei Handytarife: A kostet 10 € plus 2 € je GB, B kostet 22 € plus 0,50 € je GB. Bei wie vielen GB sind sie gleich teuer?  
**Lösungsweg:** 10 + 2x = 22 + 0,5x → 1,5x = 12 → x = 8 GB (beide 26 €).

**Visualisierung**
- **Waage** (Animation): 4 € Gewicht + Pakete x auf links, 18 rechts; je Schritt wird beidseitig etwas heruntergenommen, die Waage bleibt gerade.
- **Taxi** (Animation): Taxi fährt auf einer Kilometerleiste, Preisanzeige zählt mit, hält bei 18 € an km 7.

### 3.2 Ausklammern und Nullprodukt
**Wofür im Abi:** Nullstellen und Extremstellen ohne Hilfsmittel (M1), besonders bei x³ − 4x und (x − 2)·eˣ · **Lehrplan:** Kl. 8 LB1 (Terme umformen), Kl. 9 LB1 (Nullstellen ohne Hilfsmittel bei einfachen Zahlen)
**Einstiegsfrage:** Du und eine Freundin: Das Produkt eurer beiden Zahlen ist 0. Was weißt du sicher?  
**Antwort:** Mindestens eine der beiden Zahlen ist 0.
**Vorwissen:** Ausmultiplizieren; lineare Gleichungen.
**Kleine Schritte** (je eine Karte, danach gleich eine Frage):
1. Ein Produkt ist 0, wenn ein Faktor 0 ist.
2. Klammern lesen: (x − 3)(x + 2) = 0.
3. Gemeinsamen Faktor x finden.
4. Ausklammern: x² − 5x = x(x − 5).
5. Höhere Potenz ausklammern: x³ − 4x² = x²(x − 4).
6. Jeden Faktor einzeln null setzen.
7. Nie durch x teilen: Lösung x = 0 geht verloren.
8. e^x wird nie 0.

**Rezept:** rechts 0 → ausklammern → jeden Faktor = 0 → alle Lösungen aufschreiben

**Typische Fehler:** durch x teilen; aus (x − 3)(x + 2) = 6 auf x − 3 = 6 schließen; Vorzeichen der Lösung falsch (x + 2 = 0 → x = 2).  
**Jonas:** x² = 5x → „geteilt durch x“ → nur x = 5.

**Fragen** (richtig zuerst, dann falsche; V1 etwas leichter, V2 wie Original)

| Nr | Frage | richtig | falsch |
|---|---|---|---|
| 1 | (x − 3)(x + 2) = 0 | 3;-2 | -3;2 · 3;2 · 3 |
| 1 V1 | (x − 1)(x − 4) = 0 | 1;4 | -1;-4 · 4 · 5 |
| 1 V2 | (2x − 6)(x + 5) = 0 | 3;-5 | 6;-5 · -3;5 · 3;5 |
| 2 | x² − 5x = 0 | 0;5 | 5 · 0;-5 · 0;sqrt(5) |
| 2 V1 | x² − 2x = 0 | 0;2 | 2 · 0;-2 · -2;2 |
| 2 V2 | x² + 7x = 0 | 0;-7 | -7 · 0;7 · 7 |
| 3 | 2x³ − 8x² = 0 | 0;4 | 4 · 0;-4 · 0;2;4 |
| 3 V1 | x³ − 3x² = 0 | 0;3 | 3 · 0;-3 · 0;1;3 |
| 3 V2 | x³ − 4x = 0 | -2;0;2 | 0;2 · -2;2 · 0;4 |
| 4 | (x − 2)·eˣ = 0 | 2 | 0;2 · -2 · 1;2 |
| 4 V1 | (x − 1)·eˣ = 0 | 1 | 0;1 · -1 · 0 |
| 4 V2 | (x + 3)·eˣ = 0 | -3 | 3 · -3;0 · 0 |

**Ganze Aufgabe zum Schluss:** Ein Ball fliegt nach h(t) = 20t − 5t² (t in s, h in m; ohne Luft). Wann liegt er wieder am Boden?  
**Lösungsweg:** 5t(4 − t) = 0 → t = 0 (Abschlag) oder t = 4 s.

**Visualisierung**
- **Ballflug** (Animation, A11): Fußball fliegt, Graph h(t) entsteht; die zwei Nullstellen bleiben als Punkte stehen; darunter 5t·(4 − t), der aktive Faktor leuchtet, wenn er 0 wird.
- **Faktor-Lampen** (Regler): x schieben, zwei Balken (x−3), (x+2) und Produkt; Produkt ist 0, wenn ein Balken verschwindet.

### 3.3 pq-Formel
**Wofür im Abi:** Extrem- und Wendestellen bei Polynomen vom Grad 3 und 4, Schnittpunkte Parabel–Gerade, Grenzen bei Flächen (M6) · **Lehrplan:** Kl. 9 LB1 (Lösungsformel mit Diskriminante)
**Einstiegsfrage:** Ein rechteckiges Beet ist 2 m länger als breit und 15 m² groß. Wie breit ist es?  
**Antwort:** 3 m: x(x + 2) = 15 → x = 3 (x = −5 geht nicht als Länge).
**Vorwissen:** Wurzeln; Brüche.
**Kleine Schritte** (je eine Karte, danach gleich eine Frage):
1. Gleichung auf „… = 0“ bringen.
2. Vor x² muss 1 stehen: durch die Zahl teilen.
3. p und q mit Vorzeichen ablesen.
4. −p/2 ausrechnen.
5. Diskriminante (p/2)² − q.
6. Wurzel ziehen, plus und minus.
7. Diskriminante 0: eine Lösung, negativ: keine.
8. Lösung zum Sachproblem prüfen.

**Rezept:** = 0 und Normalform → p, q → D = (p/2)² − q → x = −p/2 ± √D

**Typische Fehler:** p ohne Vorzeichen; −q vergessen bei negativem q (wird plus); nicht durch Leitkoeffizienten geteilt. Formel steht in der App-Formelsammlung (`tafelwerk.ts`), im hilfsmittelfreien Teil aber auswendig nötig (unsicher, s. 6).  
**Jonas:** x² − 6x + 5 = 0: p = 6 → x = −3 ± 2.

**Fragen** (richtig zuerst, dann falsche; V1 etwas leichter, V2 wie Original)

| Nr | Frage | richtig | falsch |
|---|---|---|---|
| 1 | x² − 6x + 5 = 0 | 1;5 | -1;-5 · 2;4 · 1;6 |
| 1 V1 | x² − 4x + 3 = 0 | 1;3 | -1;-3 · 2;4 · 3 |
| 1 V2 | x² + 2x − 15 = 0 | 3;-5 | -3;5 · 3;5 · 1;-3 |
| 2 | Wie viele Lösungen hat x² + 2x + 5 = 0? | 0 | 1 · 2 · 4 |
| 2 V1 | Wie viele Lösungen hat x² + 4 = 0? | 0 | 1 · 2 · 4 |
| 2 V2 | Wie viele Lösungen hat x² − 4x + 4 = 0? | 1 | 0 · 2 · 4 |
| 3 | 2x² − 8x − 10 = 0 | -1;5 | 1;-5 · -2;10 · 4;-6 |
| 3 V1 | 2x² − 6x + 4 = 0 | 1;2 | -1;-2 · 2;4 · 3 |
| 3 V2 | 3x² + 6x − 24 = 0 | 2;-4 | -2;4 · 2;4 · 3;-6 |
| 4 | x² = 3x + 4 | 4;-1 | -4;1 · 3;4 · 4 |
| 4 V1 | x² = 2x + 3 | 3;-1 | -3;1 · 2;3 · 3 |
| 4 V2 | x² + 6 = 5x | 2;3 | -2;-3 · 1;6 · 5;6 |

**Ganze Aufgabe zum Schluss:** Der Wasserstrahl eines Brunnens hat die Höhe h(x) = −x² + 4x (m), x Abstand in m. Wo ist er 3 m hoch?  
**Lösungsweg:** −x² + 4x = 3 → x² − 4x + 3 = 0 → x = 1 m und x = 3 m.

**Visualisierung**
- **Brunnen** (Animation): Strahl entsteht als Parabel, waagrechte Linie y = 3 schneidet, zwei Punkte bleiben (Lila).
- **Diskriminante** (Regler): q verschieben, Parabel wandert, Anzahl Schnittpunkte mit der x-Achse und D werden angezeigt (2, 1, 0).

### 3.4 Substitution
**Wofür im Abi:** Gleichungen 4. Grades (biquadratisch) und e^(2x)-Gleichungen ohne Hilfsmittel; eher LK/anspruchsvoll · **Lehrplan:** nicht ausdrücklich im Lehrplan; aufbauend auf Kl. 9 LB1 und Kl. 10 LB4
**Einstiegsfrage:** Die pq-Formel kennt nur x². Wie schaffst du damit x⁴ − 5x² + 4 = 0?  
**Antwort:** x² einen neuen Namen geben: z² − 5z + 4 = 0 → z = 1 oder 4 → x = ±1, ±2. (Kein Alltagsbezug sinnvoll; Einstieg mit bekannter pq-Formel.)
**Vorwissen:** pq-Formel.
**Kleine Schritte** (je eine Karte, danach gleich eine Frage):
1. Erkennen: Hochzahlen 4 und 2, sonst nichts.
2. z = x² setzen.
3. pq-Formel für z.
4. Zurück: x² = z.
5. Aus z > 0 zwei x, aus z = 0 eins, aus z < 0 keins.
6. Gleiche Idee mit z = eˣ (nur z > 0).

**Rezept:** z setzen → pq für z → zurücksetzen → Lösungen zählen

**Typische Fehler:** bei z stehen bleiben; nur +√z; √ aus negativem z.  
**Jonas:** z = 1, z = 4 → „x = 1 oder x = 4“.

**Fragen** (richtig zuerst, dann falsche; V1 etwas leichter, V2 wie Original)

| Nr | Frage | richtig | falsch |
|---|---|---|---|
| 1 | x⁴ − 5x² + 4 = 0 | -2;-1;1;2 | 1;4 · 1;2 · -4;-1;1;4 |
| 1 V1 | x⁴ − 4x² = 0 | -2;0;2 | 0;4 · 2 · -2;2 |
| 1 V2 | x⁴ − 10x² + 9 = 0 | -3;-1;1;3 | 1;9 · 1;3 · -9;-1;1;9 |
| 2 | x⁴ − 3x² − 4 = 0 | -2;2 | -2;-1;1;2 · -1;4 · 4 |
| 2 V1 | x⁴ − 8x² − 9 = 0 | -3;3 | -3;-1;1;3 · -1;9 · 9 |
| 2 V2 | x⁴ + 3x² + 2 = 0 | keine Lösung | -2;-1 · -1;1 · 1;2 |
| 3 | z = eˣ: e^(2x) − 3eˣ + 2 = 0, x = ? | 0;ln(2) | 1;2 · 0;2 · ln(2) |
| 3 V1 | e^(2x) − 5eˣ = 0, x = ? | ln(5) | 0;ln(5) · 5 · 0;5 |
| 3 V2 | e^(2x) − eˣ − 6 = 0, x = ? | ln(3) | 3;-2 · ln(3);ln(2) · 3 |
| 4 | Welches z passt bei x⁶ − 9x³ + 8 = 0? | x^3 | x^2 · x^6 · 9x |
| 4 V1 | Welches z passt bei x⁴ − 2x² + 1 = 0? | x^2 | x · x^4 · 2x |
| 4 V2 | Welches z passt bei e^(2x) + eˣ = 2? | e^x | e^(2x) · x · 2x |

**Ganze Aufgabe zum Schluss:** x⁴ − 13x² + 36 = 0. Alle Lösungen.  
**Lösungsweg:** z² − 13z + 36 = 0 → z = 4 oder 9 → x = ±2, ±3.

**Visualisierung**
- **Umbenennen** (Animation): in der Gleichung fällt x² in eine Box „z“, Gleichung schrumpft, pq, Box öffnet sich wieder und liefert ±.
- **Graph** (Standbild): y = x⁴ − 5x² + 4 mit vier Nullstellen.

### 3.5 Exponentialgleichungen
**Wofür im Abi:** Wachstum/Zerfall, Nullstellen von e-Funktionen, „ab wann“-Fragen, Mindestlänge n (M5) · **Lehrplan:** Kl. 10 LB1 (Wachstum) und LB4 (aˣ = b)
**Einstiegsfrage:** Eine Zelle teilt sich (Rechenbeispiel) stündlich. Wann sind es 1000?  
**Antwort:** 2ˣ = 1000 → x = ln 1000/ln 2 ≈ 9,97, also nach rund 10 h.
**Vorwissen:** Logarithmus aus mg1.
**Kleine Schritte** (je eine Karte, danach gleich eine Frage):
1. x steht in der Hochzahl.
2. Erst die Potenz allein stellen.
3. Gleiche Basis erkennen: 2ˣ = 2⁵.
4. Sonst logarithmieren.
5. ln a^x = x · ln a.
6. eˣ = b → x = ln b.
7. b ≤ 0: keine Lösung.
8. Ergebnis runden und prüfen.

**Rezept:** Potenz allein → ln auf beide Seiten → x vorziehen → teilen

**Typische Fehler:** zuerst logarithmieren und ln(3·2ˣ) = 3·ln 2ˣ; ln b/ln a als ln(b/a); eˣ = −2 „ln(−2)“.  
**Jonas:** 3 · 2ˣ = 24 → 6ˣ = 24.

**Fragen** (richtig zuerst, dann falsche; V1 etwas leichter, V2 wie Original)

| Nr | Frage | richtig | falsch |
|---|---|---|---|
| 1 | 2ˣ = 32 | 5 | 16 · 6 · 64 |
| 1 V1 | 2ˣ = 8 | 3 | 4 · 6 · 16 |
| 1 V2 | 3 · 2ˣ = 48 | 4 | 8 · 16 · log(48)/log(6) |
| 2 | eˣ = 7 | ln(7) | 7/e · e^7 · ln(7)/ln(2) |
| 2 V1 | eˣ = 2 | ln(2) | 2/e · e^2 · 2 |
| 2 V2 | e^(2x) = 9 | ln(9)/2 | ln(9) · ln(4.5) · 9/(2*e) |
| 3 | 5ˣ = 20 | ln(20)/ln(5) | ln(4) · 4 · ln(100) |
| 3 V1 | 2ˣ = 10 | ln(10)/ln(2) | ln(5) · 5 · ln(20) |
| 3 V2 | 1,5ˣ = 6 | ln(6)/ln(1.5) | ln(4) · 4 · ln(9) |
| 4 | eˣ + 3 = 1 | keine Lösung | ln(-2) · ln(2) · -2 |
| 4 V1 | eˣ = 0 | keine Lösung | 0 · 1 · -1 |
| 4 V2 | 2eˣ = −4 | keine Lösung | ln(-2) · -ln(2) · -2 |

**Ganze Aufgabe zum Schluss:** Eine Kultur startet mit 200 Zellen und verdoppelt sich stündlich. Wann sind es 6400?  
**Lösungsweg:** 200 · 2ᵗ = 6400 → 2ᵗ = 32 → t = 5 h.

**Visualisierung**
- **Petrischale** (Animation): Punkte verdoppeln sich, Graph entsteht daneben, Ziellinie, Stunde wird abgelesen.
- **Regler** Basis a und Ziel b, x = ln b/ln a wandert auf der x-Achse.

### 3.6 Gleichungssysteme
**Wofür im Abi:** Steckbriefaufgaben (M1), Lagebeziehungen (M3), Matrizen (M2) · **Lehrplan:** Kl. 8 LB3 (LGS 2×2, Lösbarkeit); 3×3 erst 11/12 LB1/LB2
**Einstiegsfrage:** Kino: 2 Karten und 1 Popcorn kosten 23 €, 1 Karte und 1 Popcorn 14 €. Was kostet die Karte?  
**Antwort:** Karte 9 €, Popcorn 5 €.
**Vorwissen:** Lineare Gleichungen.
**Kleine Schritte** (je eine Karte, danach gleich eine Frage):
1. Zwei Unbekannte brauchen zwei Gleichungen.
2. Gleichsetzen (wenn beide nach y).
3. Einsetzen (eine nach y).
4. Addieren/Subtrahieren (gleiche Koeffizienten).
5. Zurück einsetzen.
6. Probe in beiden.
7. Drei Fälle: ein Schnittpunkt, parallel (keine), gleich (unendlich viele).
8. Ausblick 3 Unbekannte: Stufenform.

**Rezept:** eine Variable loswerden → lösen → einsetzen → Probe

**Typische Fehler:** nur eine Unbekannte angeben; beim Subtrahieren ein Vorzeichen; y eingesetzt ohne Klammer.  
**Jonas:** 3x − (x − 4) = 10 → 3x − x − 4 = 10.

**Fragen** (richtig zuerst, dann falsche; V1 etwas leichter, V2 wie Original)

| Nr | Frage | richtig | falsch |
|---|---|---|---|
| 1 | x + y = 10 und x − y = 4: x = ? | 7 | 3 · 6 · 14 |
| 1 V1 | x + y = 8 und x − y = 2: x = ? | 5 | 3 · 4 · 10 |
| 1 V2 | 2x + y = 11 und x − y = 1: x = ? | 4 | 3 · 10/3 · 12 |
| 2 | y = 2x + 1 und y = x + 4: x = ? | 3 | 5 · 7 · 5/3 |
| 2 V1 | y = 3x und y = x + 6: x = ? | 3 | 6 · 9 · 3/2 |
| 2 V2 | y = 4x − 5 und y = x + 7: x = ? | 4 | 2/3 · 12/5 · 11 |
| 3 | 3x + 2y = 16, x = 2y: y = ? | 2 | 4 · 16/5 · 8 |
| 3 V1 | x + 3y = 10, x = 2y: y = ? | 2 | 10/3 · 4 · 5 |
| 3 V2 | 2x − y = 9, y = x − 3: x = ? | 6 | 4 · 12 · 3 |
| 4 | y = 2x + 1 und y = 2x − 3: Wie viele Lösungen? | 0 | 1 · 2 · 4 |
| 4 V1 | y = x + 2 und y = 3x: Wie viele Lösungen? | 1 | 0 · 2 · 3 |
| 4 V2 | x + y = 2 und 2x + 2y = 5: Wie viele Lösungen? | 0 | 1 · 2 · 5 |

**Ganze Aufgabe zum Schluss:** Parabel y = ax² + c geht durch (1|5) und (2|11). Bestimme a und c (Mini-Steckbrief).  
**Lösungsweg:** a + c = 5, 4a + c = 11 → 3a = 6 → a = 2, c = 3.

**Visualisierung**
- **Kinotheke** (Animation): Tabletts mit Karten und Popcorn; das zweite wird vom ersten abgezogen, übrig bleibt 1 Karte = 9 €.
- **Zwei Geraden** (Regler Steigung/Abschnitt der zweiten): Schnittpunkt wandert, verschwindet bei parallel, deckt sich bei gleich.

## 4. Prüfungsaufgaben für „Üben“

**P1 Nullstellen einer Funktion 3. Grades.** f(x) = x³ − x² − 6x. Alle Nullstellen.  
*Lösung:* x(x² − x − 6) = 0 → x = 0, 3, −2.

**P2 Schnittpunkte.** f(x) = x², g(x) = x + 6. (a) Schnittstellen. (b) Punkte.  
*Lösung:* x² − x − 6 = 0 → x = 3, −2; (3|9), (−2|4).

**P3 Abkühlen.** Tee: T(t) = 20 + 60·e^(−0,1t) (°C, min; Modell, Beispiel). Wann 50 °C?  
*Lösung:* e^(−0,1t) = 0,5 → t = 10·ln 2 ≈ 6,9 min.

**P4 Steckbrief klein.** f(x) = ax² + bx + 1 geht durch (1|4) und (−1|2). Bestimme a, b.  
*Lösung:* a + b = 3, a − b = 1 → a = 2, b = 1.

## 5. Werte und Fakten
Keine Stoffwerte oder Tatsachen nötig; alle Zahlen sind erfundene Rechenbeispiele. Lehrplanstellen aus `lehrplan-mathe.md`. Formeln in der App-Formelsammlung: `lib/lernwelt/tafelwerk.ts`.

## 6. Unsicher / Fragen an Gustav
- Reihenfolge ändern (Ausklammern vor pq)?
- Ob in Sachsen die Lösungsformel im hilfsmittelfreien Teil gestellt wird, ist nicht belegt (revosax.sachsen.de war gesperrt).
- Substitution steht so nicht im Lehrplan; behalten (steht in `themen.ts`)?
- Die Einstiegsfrage zur Substitution ist rein mathematisch, weil kein echter Alltag passt.
- Fehlermuster sind Unterrichtserfahrung, ohne Häufigkeitsbeleg.

**Geprüft** (Python/sympy): 72 Frage-Fassungen (Lösung stimmt, keine falsche Antwort stimmt zufällig), 15 Rechnungen der Schluss- und Prüfungsaufgaben. 0 Fassungen mit Textantwort nur von Hand. **Nicht geprüft:** Darstellung in der App, Animationen, Didaktik am Schüler; die Lösungswege als Text nur von Hand.

**Gegengeprüft (Hauptsitzung, 23.12.):** gelesen, Fragen mit eigenem Skript auf doppelte Antworten geprüft, Gleichungen und Umformungen teils unabhängig nachgerechnet. Beim Bauen beachten: Tipps und Erklärungen fehlen, 4 Fragen decken nicht alle kleinen Schritte ab (je Schritt eine Frage ergänzen). Reihenfolge der Stationen wie vorgeschlagen in `themen.ts` übernommen.
