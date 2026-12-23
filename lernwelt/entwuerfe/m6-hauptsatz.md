# Entwurf m6 · Station „Hauptsatz“ (zum Gegenlesen, Stand 23.12.2026)

Mathe Jgst. 11/12, Pfad Integralrechnung. Status: Entwurf, noch nichts gebaut.

## 1. Ziel und Abgrenzung

**Ziel:** Du verstehst, warum Ableiten und Integrieren zusammengehören: Die Fläche unter $f$ wächst an jeder Stelle genau so schnell, wie $f$ dort hoch ist. Daraus folgt der Rechenweg $\int_a^b f(x)\,\mathrm dx = F(b) - F(a)$. Am Ende berechnest du bestimmte Integrale sicher ohne Hilfsmittel.

**Vorwissen**
- Ableitung als Steigung der Tangente und als Grenzwert für $h \to 0$ (m1, „Änderungsraten“)
- Stammfunktionen bilden, Konstante $C$ (m6, Stationen 1 und 2)
- Integral als Bestand und als orientierter Flächeninhalt, Ober- und Untersumme (m6, Station 3)
- Integrale an einer Stelle teilen: $\int_0^3 = \int_0^1 + \int_1^3$ (m6, Station 4)

**Abgrenzung im Pfad.** Die Reihenfolge in `themen.ts` passt zum Lehrplan und kann so bleiben. Nur der Name „Integrale berechnen“ führt in die Irre: Bestimmte Integrale kann man dort noch nicht ausrechnen, der Hauptsatz kommt erst drei Stationen später.

| Nr. | Station | Inhalt | gehört nicht hierher |
|---|---|---|---|
| 1 | Stammfunktion | Was ist $F$? Warum $+\,C$? Schreibweise $\int f(x)\,\mathrm dx$ | Regeln für viele Funktionstypen |
| 2 | Integrale berechnen, Vorschlag: **Integrationsregeln** | Stammfunktionen finden: ganzrational, rationale Exponenten, $e^x$, $\frac1x$, $\sin x$. LK: lineare Substitution | Grenzen $a$, $b$ und Zahlenwerte |
| 3 | Bestand und Fläche | Bedeutung von $\int_a^b$, Riemann, orientierte Fläche, Werte über Dreiecke und Rechtecke | $F(b) - F(a)$ |
| 4 | Eigenschaften des Integrals | teilen, Grenzen tauschen, Faktor, Summe, alles am Bild | $F(b) - F(a)$ |
| 5 | **Hauptsatz** | warum $F(b) - F(a)$ gilt, damit rechnen, Vorzeichen deuten | Flächen mit Nullstellen aufteilen |
| 6 | Flächeninhalte | Nullstellen suchen, aufteilen, Beträge, Fläche zwischen Graphen | |

**GK und LK** (nach `lehrplan-mathe.md`, LB 5)
- GK und LK: Hauptsatz verstehen und anwenden. Die Animation zeigt dafür eine mitwachsende Fläche $I(x)$, aber ohne den Begriff „Integralfunktion“.
- Nur LK: die Integralfunktion $I_a$ als eigener Begriff mit eigenen Aufgaben (Elemente 8 bis 10, Karte 4).

**Was es schon gibt**

| Animation | zeigt | fehlt |
|---|---|---|
| `riemann` | Rechtecke unter $f(x) = 0{,}3x^2 + 0{,}5$ auf $[0;3]$, Grenzwert $4{,}2$ | Verbindung zur Stammfunktion |
| `integralfunktion` | $I(x) = \int_0^x 1{,}5\cos t\,\mathrm dt$, negative Fläche, Extremstellen von $I$. Am Schluss steht $I' = f$ als Tatsache | Warum $I' = f$ gilt, und der Schritt zu $F(b) - F(a)$ |
| `hauptsatz` (neu) | den Streifen der Breite $h$ und $F(b) - F(a)$ | Negative Flächen zeigt sie bewusst nicht, das macht `integralfunktion` |

Einsatz: `riemann` in Station 3, `hauptsatz` hier für alle, `integralfunktion` hier nur im LK.

## 2. Theorie

**Voraussetzung:** $f$ ist auf einem Intervall stetig, und $a$, $b$ und $x$ liegen in diesem Intervall.

**Integralfunktion.** $I_a(x) = \int_a^x f(t)\,\mathrm dt$ ist der orientierte Flächeninhalt zwischen dem Graphen von $f$ und der Achse von $a$ bis $x$. Teile unter der Achse zählen negativ. Es gilt $I_a(a) = 0$. Innen steht $t$, weil $x$ schon die rechte Grenze ist.

**Hauptsatz, Teil 1:** $I_a$ ist differenzierbar und $I_a'(x) = f(x)$. Also ist $I_a$ eine Stammfunktion von $f$.

*Anschaulich:* Rückt $x$ um ein kleines $h$ weiter, kommt ein schmaler Streifen dazu. Er ist fast ein Rechteck mit der Breite $h$ und der Höhe $f(x)$:
$$I_a(x+h) - I_a(x) \approx f(x)\cdot h, \qquad \frac{I_a(x+h) - I_a(x)}{h} \approx f(x)$$

*Genau (für $h > 0$, für $h < 0$ geht es genauso):* Auf $[x;\,x+h]$ hat das stetige $f$ einen kleinsten Wert $m_h$ und einen größten Wert $M_h$. Der Streifen liegt zwischen diesen beiden Rechtecken:
$$m_h \cdot h \le I_a(x+h) - I_a(x) \le M_h \cdot h \quad\Rightarrow\quad m_h \le \frac{I_a(x+h) - I_a(x)}{h} \le M_h$$
Für $h \to 0$ laufen $m_h$ und $M_h$ beide gegen $f(x)$, weil $f$ stetig ist. Also gilt $I_a'(x) = f(x)$. Am Rand des Intervalls ist der einseitige Grenzwert gemeint.

*Wozu stetig?* Bei einem Sprung klappt es nicht. Beispiel: $f(t) = 1$ für $t < 2$ und $f(t) = 3$ für $t \ge 2$. Die Fläche lässt sich berechnen, aber $I_0$ hat bei $2$ einen Knick: links Steigung $1$, rechts Steigung $3$.

**Hauptsatz, Teil 2:** Ist $F$ irgendeine Stammfunktion von $f$, dann gilt
$$\int_a^b f(x)\,\mathrm dx = F(b) - F(a) = \big[F(x)\big]_a^b$$

*Warum?* Auf einem Intervall unterscheiden sich zwei Stammfunktionen nur um eine Konstante, also $F(x) = I_a(x) + C$. Dann ist
$$F(b) - F(a) = \big(I_a(b) + C\big) - \big(I_a(a) + C\big) = I_a(b) - 0 = \int_a^b f(x)\,\mathrm dx$$
Das $C$ fällt weg. Darum darfst du die einfachste Stammfunktion nehmen, die mit $C = 0$.

**Integral ist nicht gleich Flächeninhalt.** Das Integral ist eine Bilanz: Fläche über der $x$-Achse minus Fläche unter der $x$-Achse. Es kann negativ oder $0$ sein, ein Flächeninhalt nicht negativ. Nur wenn $f(x) \ge 0$ auf ganz $[a;b]$ mit $a < b$ gilt, sind beide gleich.

**Vorsicht bei Lücken.** $\int_{-1}^{1} \frac1x\,\mathrm dx$ darfst du nicht mit $F(b) - F(a)$ berechnen. $f$ ist bei $0$ nicht definiert, also auch nicht auf ganz $[-1;1]$ stetig.

## 3. Drehbuch der Animation `hauptsatz`

**Titel:** Warum rechnet man $F(b) - F(a)$?

**Funktion:** $f(x) = 0{,}3x^2 + 0{,}5$, dieselbe wie in `riemann`. Dazu $I(x) = 0{,}1x^3 + 0{,}5x$. Vorteil: Die $4{,}2$, die dort mit immer mehr Rechtecken angenähert wurde, kommt hier direkt durch Einsetzen heraus.

| $x$ | 0 | 1 | 2 | 3 |
|---|---|---|---|---|
| $f(x)$ | 0,5 | 0,8 | 1,7 | 3,2 |
| $I(x)$ | 0 | 0,6 | 1,8 | 4,2 |

**Aufbau (bleibt immer gleich)**
- Oben der Graph von $f$ mit der Fläche, darunter der Graph von $I$. Beide haben dieselbe $x$-Achse, exakt übereinander. Eine graue gestrichelte Linie verbindet die Stelle $x$ oben und unten.
- **Beide Graphen haben denselben Maßstab auf der $y$-Achse.** Nur so ist in Schritt 5 die Höhe oben genau so lang wie das Steigungsdreieck unten.
- Maße für 375 px: `viewBox` 340 breit, etwa 330 hoch. $x$ von $-0{,}25$ bis $3{,}35$ (80 Einheiten je 1). $y$ mit 32 Einheiten je 1: oben $-0{,}3$ bis $4$, unten $-0{,}4$ bis $5$. Schrift im Bild ab 11.
- Unter dem Bild genau eine Zeile mit Messwerten (KaTeX). Im Bild nur kurze Namen: $f$, $I$, $h$ und einzelne Zahlen.

**Farben:** $f$ blau, gezählte Fläche hellblau, Stelle $x$ und neuer Streifen gelb, Tangente und Steigung grün, $I$ und Ergebnisse lila, Hilfslinien grau gestrichelt. Rot kommt nicht vor, weil hier nichts negativ ist.

| Nr. | Satz unter dem Bild | Es bewegt sich | Es bleibt stehen | Bild beim Anhalten |
|---|---|---|---|---|
| 1 | Wie groß ist die Fläche unter $f$ von $1$ bis $3$, ohne lauter Rechtecke zu addieren? | Der Graph von $f$ wird gezeichnet, dann erscheint der Umriss der Fläche von $1$ bis $3$ | beide Achsen, unten noch leer | $f$ in Blau, Umriss lila gestrichelt mit „?“. Messwerte: keine |
| 2 | Wir zählen die Fläche ab $0$ mit. $I(x)$ sagt, wie viel es bis $x$ ist. | $x$ läuft von $0$ bis $2$, oben wächst die Fläche, unten entsteht $I$ | $f$ | Fläche bis $2$ hellblau, Punkt $(2\,\vert\,1{,}8)$ auf $I$. Zeile: $I(2) = 1{,}8$ |
| 3 | $x$ rückt um $h$ weiter: Ein Streifen kommt dazu, fast ein Rechteck mit der Höhe $f(2)$. | Der Streifen von $2$ bis $3$ füllt sich, unten steigt $I$ um denselben Betrag. Dann erscheint im Streifen das Rechteck | Fläche bis $2$, Punkt bei $x = 2$ | $h = 1$. Rechteck hellgelb ($1{,}7$), Rest darüber kräftig gelb ($0{,}7$). Unten gelbe Strecke von $1{,}8$ bis $4{,}2$. Zeile: Zuwachs $= 2{,}4$, $f(2)\cdot h = 1{,}7$ |
| 4 | Je kleiner $h$, desto genauer: Zuwachs geteilt durch $h$ nähert sich $f(2) = 1{,}7$. | $h$ schrumpft $1 \to 0{,}5 \to 0{,}1 \to 0$, mit kurzem Halt bei $0{,}5$ und $0{,}1$. Unten dreht sich die Sekante zur Tangente | Fläche bis $2$, Punkt bei $x = 2$ | Der Rest ist weg, die Sekante ist zur grünen Tangente geworden. Zeile: $\frac{\text{Zuwachs}}{h} \to 1{,}7$ |
| 5 | Das gilt an jeder Stelle: Die Steigung von $I$ ist die Höhe von $f$, also $I'(x) = f(x)$. | $x$ läuft von $2$ bis $3$. Oben die Höhe $f(x)$, unten das Steigungsdreieck, beide grün und immer gleich lang | $f$, der schon gezeichnete Teil von $I$ | $x = 3$: oben Höhe $3{,}2$. Unten Dreieck mit Breite $1$ von $(2\,\vert\,1)$ über $(3\,\vert\,1)$ bis $(3\,\vert\,4{,}2)$. Zeile: $I'(3) = f(3) = 3{,}2$ |
| 6 | Von $1$ bis $3$ heißt: alles bis $3$ minus alles bis $1$. | Tangente blendet aus. Oben verschwindet die Fläche von $0$ bis $1$, unten erscheint die Höhe $0{,}6$ und wird von $4{,}2$ abgezogen | beide Graphen | Oben die Fläche von $1$ bis $3$, das „?“ ist jetzt $3{,}6$. Unten lila Klammer zwischen $0{,}6$ und $4{,}2$. Zeile: $4{,}2 - 0{,}6 = 3{,}6$ |
| 7 | Jede Stammfunktion $F$ liefert dasselbe, denn $C$ fällt weg. Das ist der Hauptsatz. | Der Graph unten rutscht um $C = 0{,}5$ nach oben, die Klammer wandert mit und bleibt gleich lang | oben alles, blass dahinter der alte Graph von $I$ | $F(1) = 1{,}1$ und $F(3) = 4{,}7$ stehen am Graphen. Zeile: $\int_1^3 f(x)\,\mathrm dx = F(3) - F(1) = 3{,}6$ |

**Werte für Schritt 3 und 4** (Zahlen im Bild auf höchstens 3 Nachkommastellen runden)

| $h$ | Zuwachs $I(2+h) - I(2)$ | Rechteck $f(2)\cdot h$ | Rest | Zuwachs : $h$ |
|---|---|---|---|---|
| 1 | 2,4 | 1,7 | 0,7 | 2,4 |
| 0,5 | 1,0125 | 0,85 | 0,1625 | 2,025 |
| 0,1 | 0,1761 | 0,17 | 0,0061 | 1,761 |
| $\to 0$ | $\to 0$ | $\to 0$ | $\to 0$ | $\to 1{,}7$ |

**Hinweise zum Bauen**
- Bei $h = 0{,}1$ ist der Streifen nur noch 8 Einheiten breit. Das reicht. Danach zählt der Blick auf die Tangente unten, eine Lupe braucht es nicht.
- Das Steigungsdreieck liegt links vom Punkt, von $x - 1$ bis $x$. Rechts würde es bei $x = 3$ aus dem Bild ragen. Links bleibt es im Bild, seine Unterkante liegt zwischen $0{,}1$ und $1$.
- Zu Beginn von Schritt 5 wird $I$ zwischen $2$ und $3$ ausgeblendet und mit $x$ neu gezeichnet (Regel A3).
- Ruhige Dauer: 3 bis 5 s je Schritt, zusammen etwa 28 s.

## 4. Kartenfolge der Station

10 Elemente. GK sieht 1 bis 7, LK alle. Bei Auswahlaufgaben steht die richtige Antwort zuerst, die App mischt.

### 1 · Animation `hauptsatz`
Titel: „Warum rechnet man $F(b) - F(a)$?“

Ersatztext, falls die Szene noch fehlt: Rückt $x$ um ein kleines $h$ weiter, wächst die Fläche um etwa $f(x)\cdot h$. Die Fläche wächst also mit der Rate $f(x)$. Darum ist sie eine Stammfunktion von $f$.

### 2 · Auswahl
**Frage:** $f$ ist stetig und $f(5) = 3$. Die Fläche unter $f$ wird von links mitgezählt. Um wie viel wächst sie ungefähr, wenn $x$ von $5$ auf $5{,}1$ rückt?

| Antwort | Fehler dahinter |
|---|---|
| **$0{,}3$** | richtig |
| $3$ | nur die Höhe genommen |
| $3{,}1$ | Höhe und Breite addiert |
| $30$ | geteilt statt multipliziert |

**Tipp:** Der neue Streifen ist fast ein Rechteck. Wie breit und wie hoch ist es?
**Erklärung:** Breite $0{,}1$, Höhe etwa $3$: Zuwachs $\approx 3 \cdot 0{,}1 = 0{,}3$.

### 3 · Erklärung „Der Hauptsatz“
Ist $f$ auf $[a;b]$ stetig und $F$ eine Stammfunktion von $f$, dann gilt $\int_a^b f(x)\,\mathrm dx = F(b) - F(a)$. Kurz schreibt man $\big[F(x)\big]_a^b$. Obere Grenze zuerst, dann die untere abziehen. Das $+\,C$ brauchst du nicht, es fällt beim Abziehen weg.

Bild: $f(x) = 0{,}3x^2 + 0{,}5$ mit gefüllter Fläche von $1$ bis $3$.

### 4 · Auswahl
**Frage:** $F$ ist eine Stammfunktion der stetigen Funktion $f$. Es gilt $F(1) = 5$ und $F(4) = 3$. Wie groß ist $\int_1^4 f(x)\,\mathrm dx$?

| Antwort | Fehler dahinter |
|---|---|
| **$-2$** | richtig |
| $2$ | $F(a) - F(b)$ gerechnet, oder „Integrale sind nie negativ“ |
| $8$ | addiert |
| Das geht nicht, weil man $C$ nicht kennt. | nicht verstanden, dass $C$ wegfällt |

**Tipp:** Obere Grenze minus untere Grenze. Das Ergebnis darf auch negativ sein.
**Erklärung:** $F(4) - F(1) = 3 - 5 = -2$. Zwischen $1$ und $4$ liegt also mehr Fläche unter der $x$-Achse als darüber.

### 5 · Rezept „Bestimmtes Integral berechnen“
**Wann:** Wenn du $\int_a^b f(x)\,\mathrm dx$ ausrechnen sollst und $f$ auf $[a;b]$ stetig ist.

**Schritte**
1. Stammfunktion $F$ bilden. Zur Probe ableiten: $F'(x) = f(x)$.
2. $F$ in eckige Klammern schreiben, Grenzen dahinter: $\big[F(x)\big]_a^b$.
3. Obere Grenze einsetzen, untere Grenze einsetzen. Beide Werte in Klammern setzen.
4. Abziehen: $F(b) - F(a)$. Achte auf doppeltes Minus.

**Beispiel:** Berechne $\int_1^3 (3x^2 - 4x)\,\mathrm dx$.
1. $F(x) = x^3 - 2x^2$. Probe: $F'(x) = 3x^2 - 4x$.
2. $\big[x^3 - 2x^2\big]_1^3$
3. $F(3) = 27 - 18 = 9$ und $F(1) = 1 - 2 = -1$
4. $9 - (-1) = 10$

### 6 · Auswahl
**Frage:** Berechne $\int_{-1}^{2} (3x^2 - 2x)\,\mathrm dx$.

| Antwort | Fehler dahinter |
|---|---|
| **$6$** | richtig |
| $2$ | Klammer beim Abziehen vergessen: $4 - 2$ statt $4 - (-2)$ |
| $-6$ | $F(a) - F(b)$ gerechnet |
| $18$ | abgeleitet statt aufgeleitet: $f'(2) - f'(-1) = 10 - (-8)$ |

**Tipp:** $F(x) = x^3 - x^2$. Setz $-1$ in Klammern ein.
**Erklärung:** $F(2) = 8 - 4 = 4$ und $F(-1) = -1 - 1 = -2$. Also $4 - (-2) = 6$.

### 7 · Eingabe
**Frage:** Berechne $\int_{-1}^{2} (2x - 2)\,\mathrm dx$. Achte auf das Vorzeichen.

**Lösung:** $-3$

**Tipp:** $F(x) = x^2 - 2x$. Obere Grenze minus untere Grenze.
**Erklärung:** $F(2) - F(-1) = 0 - 3 = -3$. Von $-1$ bis $1$ liegt der Graph unter der $x$-Achse, das zählt $-4$. Von $1$ bis $2$ liegt er darüber, das zählt $+1$. Das Integral ist die Bilanz $-3$. Den Flächeninhalt berechnest du in der nächsten Station.

Typische falsche Eingaben: $3$ (Grenzen vertauscht oder Minus weggelassen), $5$ (Flächeninhalt statt Integral).

### 8 · LK · Animation `integralfunktion` (gibt es schon)
Titel: „Die Integralfunktion“

Text: Lässt du die untere Grenze $a$ fest und die obere Grenze $x$ wandern, entsteht die Integralfunktion $I_a(x) = \int_a^x f(t)\,\mathrm dt$. Es gilt $I_a(a) = 0$ und $I_a'(x) = f(x)$. Die Fläche $I$ aus der ersten Animation war $I_0$.

### 9 · LK · Auswahl
**Frage:** $I_2(x) = \int_2^x (t^2 + 1)\,\mathrm dt$. Wie groß ist $I_2'(3)$?

| Antwort | Fehler dahinter |
|---|---|
| **$10$** | richtig |
| $\frac{22}{3}$ | $I_2(3)$ berechnet statt der Ableitung |
| $6$ | $f$ noch einmal abgeleitet: $f'(3)$ |
| $5$ | $f(3) - f(2)$ gerechnet |

**Tipp:** Du brauchst keine Stammfunktion. Was sagt der Hauptsatz über $I_a'(x)$?
**Erklärung:** $I_2'(x) = f(x) = x^2 + 1$, also $I_2'(3) = 10$. Die untere Grenze $2$ spielt für die Ableitung keine Rolle.

### 10 · LK · Auswahl
**Frage:** Alle vier Funktionen sind Stammfunktionen von $f(x) = 2x$. Welche ist **keine** Integralfunktion $I_a$ von $f$, egal welches $a$ man nimmt?

| Antwort | Fehler dahinter |
|---|---|
| **$x^2 + 1$** | richtig |
| $x^2 - 4$ | „Eine Integralfunktion hat nie eine Konstante“. Es ist aber $I_2$ |
| $x^2 - 9$ | wie oben, es ist $I_3$ |
| $x^2$ | $a = 0$ übersehen, es ist $I_0$ |

**Tipp:** Jede Integralfunktion erfüllt $I_a(a) = 0$. Sie braucht also eine Nullstelle.
**Erklärung:** $x^2 + 1$ wird nie $0$. Die anderen haben eine Nullstelle, zum Beispiel $x^2 - 4 = \int_2^x 2t\,\mathrm dt$. Jede Integralfunktion ist eine Stammfunktion, aber nicht jede Stammfunktion ist eine Integralfunktion.

## 5. Wiederholungskarten

Karten dürfen im Code zurzeit keine Funktionsgraphen enthalten (`KartenBild` schließt `GraphBild` aus). Die Bilder brauchen deshalb feste Skizzen in `lernpfad/Skizzen.tsx`.

**Karte 1 · Die Idee (GK und LK)**
- Vorne: Du zählst die Fläche unter $f$ bis zur Stelle $x$ mit. Dann rückt $x$ um ein kleines $h$ weiter. Wie viel Fläche kommt ungefähr dazu? Was folgt für $h \to 0$, und was muss $f$ dafür sein?
- Hinten: Es kommt etwa $f(x)\cdot h$ dazu. Zuwachs geteilt durch $h$ geht gegen $f(x)$, also $I'(x) = f(x)$. Die Fläche ist eine Stammfunktion von $f$. Dafür muss $f$ stetig sein.
- Bild vorne: Graph von $f$, Fläche bis $x$ hellblau, daneben ein leerer Streifen mit gestricheltem Rand, nur mit $x$ und $x + h$ beschriftet.
- Bild hinten: derselbe Streifen gelb gefüllt, Breite $h$ und Höhe $f(x)$ beschriftet.

**Karte 2 · Rechnen (GK und LK)**
- Vorne: Wie berechnest du $\int_a^b f(x)\,\mathrm dx$ mit einer Stammfunktion? Rechne damit $\int_0^{\pi} \sin x\,\mathrm dx$.
- Hinten: $\int_a^b f(x)\,\mathrm dx = F(b) - F(a)$, das $C$ fällt weg. Hier ist $F(x) = -\cos x$, also $F(\pi) - F(0) = 1 - (-1) = 2$. Achtung: $F(0)$ ist nicht immer $0$.
- Bild vorne: ein Sinusbogen von $0$ bis $\pi$, Fläche hellblau, darin „?“.
- Bild hinten: darunter der Graph von $-\cos x$ mit den Punkten $(0\,\vert\,-1)$ und $(\pi\,\vert\,1)$, lila Klammer mit der Länge $2$.

**Karte 3 · Integral oder Fläche? (GK und LK)**
- Vorne: Berechne $\int_0^2 (x - 1)\,\mathrm dx$. Heißt das Ergebnis, dass dort keine Fläche ist?
- Hinten: $\big[\frac12 x^2 - x\big]_0^2 = 0 - 0 = 0$. Fläche gibt es trotzdem: Von $0$ bis $1$ zählt sie $-\frac12$, von $1$ bis $2$ zählt sie $+\frac12$. Das hebt sich auf. Das Integral ist eine Bilanz, kein Flächeninhalt.
- Bild vorne: nur die $x$-Achse von $0$ bis $2$ und die Gerade $y = x - 1$, keine Fläche markiert.
- Bild hinten: linkes Dreieck rot mit „−“, rechtes Dreieck blau mit „+“.

**Karte 4 · Integralfunktion (nur LK)**
- Vorne: $I_1(x) = \int_1^x 2t\,\mathrm dt$. Bestimme $I_1(1)$ und $I_1'(3)$, ohne lange zu rechnen. Wie lautet der Term von $I_1$?
- Hinten: $I_1(1) = 0$, denn von $1$ bis $1$ gibt es keine Fläche. $I_1'(3) = f(3) = 6$ nach dem Hauptsatz. $I_1(x) = \big[t^2\big]_1^x = x^2 - 1$.
- Bild vorne: Gerade $y = 2t$, eine feste Linie bei $1$ und eine gelbe, bewegliche Linie bei $x$.
- Bild hinten: Parabel $x^2 - 1$ mit markierter Nullstelle bei $1$.

## 6. Prüfung

Nachgerechnet am 23.12.2026 mit zwei kleinen Python-Skripten im Temp-Ordner: einmal über $F(b) - F(a)$, einmal unabhängig davon numerisch (Simpson-Regel). Bei allen Integralen stimmen beide Wege im Rahmen der Rundung überein.

| Stelle | geprüft | Ergebnis |
|---|---|---|
| Animation | $f(0), f(1), f(2), f(3)$ | 0,5 · 0,8 · 1,7 · 3,2 |
| Animation | $I(0), I(1), I(2), I(3)$ | 0 · 0,6 · 1,8 · 4,2 |
| Animation | Tabelle für $h = 1;\ 0{,}5;\ 0{,}1$ | Zuwachs 2,4 · 1,0125 · 0,1761, Quotient 2,4 · 2,025 · 1,761 |
| Animation | $\int_1^3 (0{,}3x^2 + 0{,}5)\,\mathrm dx$ | 3,6 |
| Animation | mit $C = 0{,}5$: $F(1)$, $F(3)$ | 1,1 · 4,7 (Differenz 3,6) |
| Animation | Unterkante des Steigungsdreiecks für $2 \le x \le 3$ | zwischen 0,1 und 1,0 |
| Rezept | $\int_1^3 (3x^2 - 4x)\,\mathrm dx$ | $9 - (-1) = 10$ |
| Element 6 | $\int_{-1}^2 (3x^2 - 2x)\,\mathrm dx$ | 6 (falsche Wege: 2, −6, 18) |
| Element 7 | $\int_{-1}^2 (2x - 2)\,\mathrm dx$ | −3 (Teile −4 und +1) |
| Element 9 | $I_2'(3)$ und $I_2(3)$ | 10 und $\frac{22}{3}$ (falsche Wege: 6, 5) |
| Element 10 | $\int_a^5 2t\,\mathrm dt$ für $a = 2, 3, 0$ | 21, 16, 25, passt zu $x^2 - 4$, $x^2 - 9$, $x^2$ |
| Karte 2 | $\int_0^{\pi} \sin x\,\mathrm dx$ | 2 |
| Karte 3 | $\int_0^2 (x - 1)\,\mathrm dx$ | 0 (Teile −0,5 und +0,5) |
| Karte 4 | $\int_1^3 2t\,\mathrm dt$ gegen $x^2 - 1$ bei $x = 3$ | beide 8 |
| Theorie | Steigungen von $I_0$ am Sprung | links 1, rechts 3 |

Elemente 2 und 4 sind Kopfrechnungen ohne Skript. Ob alles auf 375 px passt, ist nur aus den Maßen abgeschätzt und muss nach dem Bauen am Standbild geprüft werden.

## 7. Offene Entscheidungen für Gustav

1. **Darf der GK die mitwachsende Fläche $I(x)$ sehen?** Der Lehrplan nennt die Integralfunktion nur im LK. Vorschlag: Ja, als Bild in der Animation, aber ohne den Fachbegriff und ohne Aufgaben dazu. Sonst bleibt $F(b) - F(a)$ im GK eine Regel ohne Begründung.
2. **Station 2 umbenennen?** Vorschlag: „Integrationsregeln“ statt „Integrale berechnen“, Reihenfolge bleibt.
