import type { Uebung } from './typen';

// Übungskatalog Differentialrechnung: nach Art von Abituraufgaben (Sachsen, IQB-Pool) neu gebaut.
// Zahlen in lernwelt/pruefung/m1-uebungen.md nachgerechnet.

const t = String.raw;
const P = '#2f6f84';
const G = '#d69a35';

export const UEBUNGEN_M1: Uebung[] = [
  // ───────────── ohne Hilfsmittel
  {
    id: 'm1-u01',
    pfad: 'm1',
    thema: 'ableitungsregeln',
    hilfsmittel: 'ohne',
    stufe: 1,
    titel: 'Ableiten I',
    text: 'Bilde jeweils die erste Ableitung.',
    teile: [
      { frage: t`$f(x) = 2x^5 - 3x^2 + 4$`, schritte: [{ titel: 'Potenz-, Faktor- und Summenregel', text: t`$f'(x) = 2 \cdot 5x^4 - 3 \cdot 2x + 0$` }], ergebnis: t`$f'(x) = 10x^4 - 6x$` },
      { frage: t`$g(x) = 3\sqrt{x}$`, schritte: [{ titel: 'Als Potenz schreiben', text: t`$g(x) = 3x^{\frac{1}{2}}$` }, { titel: 'Potenzregel', text: t`$g'(x) = 3 \cdot \frac{1}{2}x^{-\frac{1}{2}}$` }], ergebnis: t`$g'(x) = \frac{3}{2\sqrt{x}}$` },
      { frage: t`$h(x) = e^{2x} + \ln x$`, schritte: [{ titel: 'Kettenregel beim ersten Summanden', text: t`$(e^{2x})' = e^{2x} \cdot 2$` }, { titel: 'Ableitung von ln', text: t`$(\ln x)' = \frac{1}{x}$` }], ergebnis: t`$h'(x) = 2e^{2x} + \frac{1}{x}$` },
    ],
  },
  {
    id: 'm1-u02',
    pfad: 'm1',
    thema: 'ableitungsregeln',
    hilfsmittel: 'ohne',
    stufe: 2,
    titel: 'Ableiten II',
    text: 'Bilde jeweils die erste Ableitung und vereinfache.',
    teile: [
      {
        frage: t`$f(x) = x^2 \cdot e^{-x}$`,
        schritte: [
          { titel: 'Produktregel', text: t`$u = x^2$, $u' = 2x$, $v = e^{-x}$, $v' = -e^{-x}$` },
          { titel: 'Einsetzen', text: t`$f'(x) = 2x \cdot e^{-x} + x^2 \cdot (-e^{-x})$` },
          { titel: 'Ausklammern', text: t`$e^{-x}$ ausklammern.` },
        ],
        ergebnis: t`$f'(x) = (2x - x^2)\,e^{-x}$`,
      },
      { frage: t`$g(x) = \sin(3x - 1)$`, schritte: [{ titel: 'Kettenregel', text: t`äußere Ableitung $\cos(3x - 1)$, innere Ableitung $3$` }], ergebnis: t`$g'(x) = 3\cos(3x - 1)$` },
      { frage: t`$h(x) = (x^2 + 1)^4$`, schritte: [{ titel: 'Kettenregel', text: t`äußere Ableitung $4(x^2+1)^3$, innere Ableitung $2x$` }], ergebnis: t`$h'(x) = 8x\,(x^2 + 1)^3$` },
    ],
  },
  {
    id: 'm1-u03',
    pfad: 'm1',
    thema: 'funktionsuntersuchung',
    hilfsmittel: 'ohne',
    stufe: 2,
    titel: 'Kurvendiskussion',
    text: t`Gegeben ist die Funktion $f$ mit $f(x) = x^3 - 6x^2 + 9x$, $x \in \mathbb{R}$.`,
    grafik: { x: [-1, 5], y: [-2, 6], kurven: [{ f: (x) => x ** 3 - 6 * x * x + 9 * x, label: 'f' }] },
    teile: [
      {
        frage: 'Berechne die Nullstellen von f.',
        schritte: [
          { titel: 'x ausklammern', text: t`$x(x^2 - 6x + 9) = 0$` },
          { titel: 'Binomische Formel', text: t`$x^2 - 6x + 9 = (x - 3)^2$` },
        ],
        ergebnis: t`$x_1 = 0$, $x_2 = 3$ (doppelte Nullstelle, der Graph berührt dort die $x$-Achse)`,
      },
      {
        frage: 'Bestimme Lage und Art der lokalen Extrempunkte.',
        schritte: [
          { titel: 'Ableitungen', text: t`$f'(x) = 3x^2 - 12x + 9$, $f''(x) = 6x - 12$` },
          { titel: 'Notwendige Bedingung', text: t`$3x^2 - 12x + 9 = 0 \Leftrightarrow x^2 - 4x + 3 = 0 \Leftrightarrow (x-1)(x-3) = 0$` },
          { titel: 'Hinreichende Bedingung', text: t`$f''(1) = -6 < 0$: Hochpunkt. $f''(3) = 6 > 0$: Tiefpunkt.` },
          { titel: 'y-Werte', text: t`$f(1) = 1 - 6 + 9 = 4$, $f(3) = 27 - 54 + 27 = 0$` },
        ],
        ergebnis: t`$H(1 \mid 4)$, $T(3 \mid 0)$`,
      },
      {
        frage: 'Berechne den Wendepunkt.',
        schritte: [
          { titel: 'Notwendige Bedingung', text: t`$f''(x) = 6x - 12 = 0 \Rightarrow x = 2$` },
          { titel: 'Hinreichend', text: t`$f'''(x) = 6 \neq 0$` },
          { titel: 'y-Wert', text: t`$f(2) = 8 - 24 + 18 = 2$` },
        ],
        ergebnis: t`$W(2 \mid 2)$`,
      },
    ],
  },
  {
    id: 'm1-u04',
    pfad: 'm1',
    thema: 'aenderungsraten',
    hilfsmittel: 'ohne',
    stufe: 1,
    titel: 'Tangente aufstellen',
    text: t`Gegeben ist $f(x) = x^2 - 2x$.`,
    grafik: { x: [-1, 5], y: [-2, 8], kurven: [{ f: (x) => x * x - 2 * x, label: 'f' }, { f: (x) => 4 * x - 9, farbe: G, label: 't' }], punkte: [{ x: 3, y: 3, farbe: G }] },
    teile: [
      {
        frage: t`Bestimme die Gleichung der Tangente an den Graphen von $f$ im Punkt $P(3 \mid f(3))$.`,
        schritte: [
          { titel: 'Punkt', text: t`$f(3) = 9 - 6 = 3$, also $P(3 \mid 3)$` },
          { titel: 'Steigung', text: t`$f'(x) = 2x - 2$, $f'(3) = 4$` },
          { titel: 'Ansatz', text: t`$t(x) = 4x + n$ mit $3 = 4 \cdot 3 + n$, also $n = -9$` },
        ],
        ergebnis: t`$t(x) = 4x - 9$`,
      },
      {
        frage: t`In welchem Punkt hat der Graph von $f$ eine waagerechte Tangente?`,
        schritte: [{ titel: 'Bedingung', text: t`$f'(x) = 2x - 2 = 0 \Rightarrow x = 1$, $f(1) = -1$` }],
        ergebnis: t`$(1 \mid -1)$`,
      },
    ],
  },
  {
    id: 'm1-u05',
    pfad: 'm1',
    thema: 'f-und-fstrich',
    hilfsmittel: 'ohne',
    stufe: 2,
    titel: 'Graph der Ableitung deuten',
    text: t`Die Abbildung zeigt den Graphen der Ableitungsfunktion $f'$ einer Funktion $f$.`,
    grafik: { x: [-3, 4], y: [-4, 3], kurven: [{ f: (x) => -(x * x) + x + 2, farbe: G, label: "f'" }] },
    teile: [
      {
        frage: 'Gib die Extremstellen von f an und entscheide jeweils, ob ein Hoch- oder Tiefpunkt vorliegt. Begründe.',
        schritte: [
          { titel: 'Nullstellen von f′ ablesen', text: t`$f'(-1) = 0$ und $f'(2) = 0$` },
          { titel: 'Vorzeichenwechsel', text: t`Bei $x = -1$ wechselt $f'$ von $-$ nach $+$, bei $x = 2$ von $+$ nach $-$.` },
        ],
        ergebnis: t`Tiefpunkt bei $x = -1$, Hochpunkt bei $x = 2$`,
      },
      {
        frage: 'Gib das Intervall an, in dem f streng monoton steigt.',
        schritte: [{ titel: 'f′ positiv', text: t`$f'(x) > 0$ zwischen den Nullstellen` }],
        ergebnis: t`$[-1;\,2]$ (bzw. $]-1;\,2[$)`,
      },
      {
        frage: 'Gib die Wendestelle von f an.',
        schritte: [{ titel: 'Extremum von f′', text: t`Der Hochpunkt der Parabel $f'$ liegt in der Mitte zwischen den Nullstellen: $x = \frac{-1 + 2}{2}$.` }],
        ergebnis: t`bei $x = 0{,}5$`,
      },
    ],
  },
  {
    id: 'm1-u06',
    pfad: 'm1',
    thema: 'steckbrief',
    hilfsmittel: 'ohne',
    stufe: 2,
    titel: 'Parabel aus Bedingungen',
    text: t`Der Graph einer quadratischen Funktion $f$ hat den Scheitelpunkt $S(2 \mid -1)$ und schneidet die $y$-Achse bei $3$.`,
    teile: [
      {
        frage: 'Bestimme eine Gleichung von f.',
        schritte: [
          { titel: 'Scheitelpunktform', text: t`$f(x) = a(x - 2)^2 - 1$` },
          { titel: 'Punkt einsetzen', text: t`$f(0) = 4a - 1 = 3 \Rightarrow a = 1$` },
          { titel: 'Ausmultiplizieren', text: t`$(x-2)^2 - 1 = x^2 - 4x + 3$` },
        ],
        ergebnis: t`$f(x) = x^2 - 4x + 3$`,
      },
    ],
  },
  {
    id: 'm1-u07',
    pfad: 'm1',
    thema: 'funktionsuntersuchung',
    hilfsmittel: 'ohne',
    stufe: 1,
    titel: 'Polstelle und Asymptote',
    text: t`Gegeben ist $f(x) = \frac{2x - 1}{x + 3}$.`,
    teile: [
      { frage: 'Gib den größtmöglichen Definitionsbereich an.', schritte: [{ titel: 'Nenner', text: t`$x + 3 = 0 \Rightarrow x = -3$` }], ergebnis: t`$D = \mathbb{R} \setminus \{-3\}$` },
      { frage: 'Berechne die Nullstelle.', schritte: [{ titel: 'Zähler null', text: t`$2x - 1 = 0$` }], ergebnis: t`$x = \frac{1}{2}$` },
      {
        frage: 'Gib die Gleichungen der Asymptoten an.',
        schritte: [
          { titel: 'Senkrecht', text: t`Bei $x = -3$ ist der Nenner null, der Zähler $-7 \neq 0$: Polstelle.` },
          { titel: 'Waagerecht', text: t`Zähler und Nenner haben Grad 1: Quotient der Leitkoeffizienten $\frac{2}{1}$.` },
        ],
        ergebnis: t`$x = -3$ und $y = 2$`,
      },
    ],
  },
  {
    id: 'm1-u08',
    pfad: 'm1',
    thema: 'aenderungsraten',
    hilfsmittel: 'ohne',
    stufe: 1,
    titel: 'Anfahrender Radfahrer',
    text: t`Der zurückgelegte Weg eines Radfahrers wird beschrieben durch $s(t) = 0{,}5t^2 + 2t$ ($t$ in Sekunden, $s$ in Metern).`,
    teile: [
      { frage: 'Berechne die mittlere Geschwindigkeit in den ersten 4 Sekunden.', schritte: [{ titel: 'Differenzenquotient', text: t`$\frac{s(4) - s(0)}{4} = \frac{8 + 8}{4}$` }], ergebnis: t`$4\ \frac{\text{m}}{\text{s}}$` },
      { frage: 'Berechne die Geschwindigkeit zum Zeitpunkt t = 4.', schritte: [{ titel: 'Ableitung', text: t`$v(t) = s'(t) = t + 2$` }], ergebnis: t`$v(4) = 6\ \frac{\text{m}}{\text{s}}$` },
    ],
  },
  {
    id: 'm1-u09',
    pfad: 'm1',
    thema: 'ableitung-definition',
    hilfsmittel: 'ohne',
    stufe: 2,
    lk: true,
    titel: 'Ableitung von 1/x nach Definition',
    text: t`Gegeben ist $f(x) = \frac{1}{x}$, $x \neq 0$.`,
    teile: [
      {
        frage: t`Zeige mit dem Differenzenquotienten, dass $f'(x) = -\frac{1}{x^2}$ gilt.`,
        schritte: [
          { titel: 'Ansatz', text: t`$\frac{f(x+h) - f(x)}{h} = \frac{\frac{1}{x+h} - \frac{1}{x}}{h}$` },
          { titel: 'Hauptnenner', text: t`$\frac{1}{x+h} - \frac{1}{x} = \frac{x - (x+h)}{x(x+h)} = \frac{-h}{x(x+h)}$` },
          { titel: 'Durch h teilen', text: t`$\frac{-h}{x(x+h) \cdot h} = \frac{-1}{x(x+h)}$` },
          { titel: 'Grenzwert', text: t`Für $h \to 0$ folgt $\frac{-1}{x \cdot x}$.` },
        ],
        ergebnis: t`$f'(x) = -\frac{1}{x^2}$`,
      },
    ],
  },
  {
    id: 'm1-u10',
    pfad: 'm1',
    thema: 'aenderungsraten',
    hilfsmittel: 'ohne',
    stufe: 3,
    titel: 'Tangenten von außen',
    text: t`Gegeben ist $f(x) = x^2$ und der Punkt $P(1 \mid -3)$, der nicht auf dem Graphen liegt.`,
    grafik: { x: [-3, 5], y: [-4, 10], kurven: [{ f: (x) => x * x, label: 'f' }, { f: (x) => 6 * x - 9, farbe: G }, { f: (x) => -2 * x - 1, farbe: G }], punkte: [{ x: 1, y: -3, farbe: P, label: 'P' }] },
    teile: [
      {
        frage: 'Bestimme die Gleichungen aller Tangenten an den Graphen von f, die durch P verlaufen.',
        schritte: [
          { titel: 'Tangente in einem Punkt (u | u²)', text: t`$t(x) = 2u\,(x - u) + u^2 = 2ux - u^2$` },
          { titel: 'P einsetzen', text: t`$-3 = 2u \cdot 1 - u^2 \Leftrightarrow u^2 - 2u - 3 = 0$` },
          { titel: 'Lösen', text: t`$(u - 3)(u + 1) = 0 \Rightarrow u = 3$ oder $u = -1$` },
          { titel: 'Tangenten', text: t`$u = 3$: $t_1(x) = 6x - 9$. $u = -1$: $t_2(x) = -2x - 1$.` },
        ],
        ergebnis: t`$t_1(x) = 6x - 9$ und $t_2(x) = -2x - 1$`,
      },
    ],
  },
  {
    id: 'm1-u11',
    pfad: 'm1',
    thema: 'extremwert',
    hilfsmittel: 'ohne',
    stufe: 2,
    titel: 'Zahlenrätsel',
    text: t`Zwei positive Zahlen $x$ und $y$ haben die Summe $12$.`,
    teile: [
      {
        frage: t`Für welche Zahlen wird das Produkt $x \cdot y^2$ maximal? Gib auch das maximale Produkt an.`,
        schritte: [
          { titel: 'Zielfunktion', text: t`$y = 12 - x$, also $P(x) = x(12 - x)^2$ mit $0 < x < 12$` },
          { titel: 'Ableiten', text: t`$P'(x) = (12 - x)^2 - 2x(12 - x) = (12 - x)(12 - 3x)$` },
          { titel: 'Nullsetzen', text: t`$x = 12$ liegt nicht im Bereich, bleibt $x = 4$.` },
          { titel: 'Maximum prüfen', text: t`$P'$ wechselt bei $x = 4$ von $+$ nach $-$ (z. B. $P'(2) = 60$, $P'(6) = -36$).` },
        ],
        ergebnis: t`$x = 4$, $y = 8$, Produkt $4 \cdot 64 = 256$`,
      },
    ],
  },

  // ───────────── mit Hilfsmitteln (CAS)
  {
    id: 'm1-u12',
    pfad: 'm1',
    thema: 'extremwert',
    hilfsmittel: 'mit',
    stufe: 2,
    titel: 'Die sparsamste Dose',
    text: 'Eine zylinderförmige Dose soll genau 1 Liter (1000 cm³) fassen. Für die Herstellung soll möglichst wenig Blech verbraucht werden.',
    teile: [
      {
        frage: 'Stelle die Oberfläche O in Abhängigkeit vom Radius r dar.',
        schritte: [
          { titel: 'Volumen', text: t`$V = \pi r^2 h = 1000 \Rightarrow h = \frac{1000}{\pi r^2}$` },
          { titel: 'Oberfläche', text: t`$O = 2\pi r^2 + 2\pi r h$` },
        ],
        ergebnis: t`$O(r) = 2\pi r^2 + \frac{2000}{r}$, $r > 0$`,
      },
      {
        frage: 'Bestimme Radius und Höhe der Dose mit minimaler Oberfläche sowie diese Oberfläche.',
        schritte: [
          { titel: 'Ableitung', text: t`$O'(r) = 4\pi r - \frac{2000}{r^2} = 0 \Rightarrow r^3 = \frac{500}{\pi}$` },
          { titel: 'Radius', text: t`$r = \sqrt[3]{\frac{500}{\pi}} \approx 5{,}42$ cm` },
          { titel: 'Minimum prüfen', text: t`$O''(r) = 4\pi + \frac{4000}{r^3} > 0$` },
          { titel: 'Höhe und Oberfläche', text: t`$h = \frac{1000}{\pi r^2} \approx 10{,}84$ cm, $O \approx 553{,}6$ cm²` },
        ],
        ergebnis: t`$r \approx 5{,}42$ cm, $h \approx 10{,}84$ cm (also $h = 2r$), $O \approx 554$ cm²`,
      },
    ],
  },
  {
    id: 'm1-u13',
    pfad: 'm1',
    thema: 'funktionsuntersuchung',
    hilfsmittel: 'mit',
    stufe: 2,
    titel: 'Abkühlender Tee',
    text: t`Die Temperatur eines Tees wird modelliert durch $T(t) = 20 + 70\,e^{-0{,}05t}$ ($t$ in Minuten nach dem Aufbrühen, $T$ in °C).`,
    grafik: { x: [0, 60], y: [0, 100], kurven: [{ f: (x) => 20 + 70 * Math.exp(-0.05 * x), label: 'T' }], linien: [{ x1: 0, y1: 20, x2: 60, y2: 20, farbe: G, gestrichelt: true }] },
    teile: [
      { frage: 'Gib die Anfangstemperatur an.', schritte: [{ titel: 't = 0', text: t`$T(0) = 20 + 70$` }], ergebnis: '90 °C' },
      {
        frage: 'Ab wann ist der Tee nur noch 50 °C warm?',
        schritte: [
          { titel: 'Gleichung', text: t`$20 + 70e^{-0{,}05t} = 50 \Leftrightarrow e^{-0{,}05t} = \frac{3}{7}$` },
          { titel: 'Logarithmieren', text: t`$t = \frac{\ln\frac{3}{7}}{-0{,}05} = 20 \ln \frac{7}{3}$` },
        ],
        ergebnis: 'nach etwa 16,9 Minuten',
      },
      {
        frage: 'Berechne die momentane Änderungsrate der Temperatur nach 10 Minuten und deute das Vorzeichen.',
        schritte: [{ titel: 'Ableitung', text: t`$T'(t) = -3{,}5\,e^{-0{,}05t}$, $T'(10) = -3{,}5\,e^{-0{,}5}$` }],
        ergebnis: t`$T'(10) \approx -2{,}12$ °C pro Minute: Der Tee kühlt ab.`,
      },
      { frage: 'Welche Temperatur erreicht der Tee langfristig?', schritte: [{ titel: 'Grenzwert', text: t`$e^{-0{,}05t} \to 0$ für $t \to \infty$` }], ergebnis: '20 °C (Raumtemperatur)' },
    ],
  },
  {
    id: 'm1-u14',
    pfad: 'm1',
    thema: 'funktionsuntersuchung',
    hilfsmittel: 'mit',
    stufe: 3,
    titel: 'Medikament im Blut',
    text: t`Die Konzentration eines Wirkstoffs im Blut wird modelliert durch $c(t) = 10t\,e^{-0{,}5t}$ ($t \geq 0$ in Stunden nach der Einnahme, $c$ in mg/l).`,
    grafik: { x: [0, 12], y: [0, 8], kurven: [{ f: (x) => 10 * x * Math.exp(-0.5 * x), label: 'c' }] },
    teile: [
      {
        frage: 'Wann ist die Konzentration am höchsten, und wie hoch ist sie dann?',
        schritte: [
          { titel: 'Ableitung', text: t`$c'(t) = 10e^{-0{,}5t}(1 - 0{,}5t)$` },
          { titel: 'Nullstelle', text: t`$1 - 0{,}5t = 0 \Rightarrow t = 2$, Vorzeichenwechsel $+$ nach $-$` },
          { titel: 'Wert', text: t`$c(2) = 20e^{-1}$` },
        ],
        ergebnis: 'nach 2 Stunden, etwa 7,36 mg/l',
      },
      {
        frage: 'Zu welchem Zeitpunkt nimmt die Konzentration am stärksten ab? Wie groß ist die Abnahme dann?',
        schritte: [
          { titel: 'Zweite Ableitung', text: t`$c''(t) = 10e^{-0{,}5t}(0{,}25t - 1)$` },
          { titel: 'Wendestelle', text: t`$c''(t) = 0 \Rightarrow t = 4$, Vorzeichenwechsel $-$ nach $+$: dort hat $c'$ ein Minimum.` },
          { titel: 'Ränder prüfen', text: t`$c'(0) = 10 > 0$ und $c'(t) \to 0$ für $t \to \infty$: Das lokale Minimum von $c'$ ist auch das globale.` },
          { titel: 'Rate', text: t`$c'(4) = 10e^{-2} \cdot (-1)$` },
        ],
        ergebnis: 'nach 4 Stunden, etwa −1,35 mg/l pro Stunde',
      },
      {
        frage: 'Der Wirkstoff wirkt, solange die Konzentration mindestens 2 mg/l beträgt. Wann endet die Wirkung?',
        schritte: [{ titel: 'Gleichung mit CAS lösen', text: t`$10t\,e^{-0{,}5t} = 2$ hat die Lösungen $t_1 \approx 0{,}22$ und $t_2 \approx 7{,}15$. Gesucht ist der Zeitpunkt nach dem Maximum.` }],
        ergebnis: 'nach etwa 7,15 Stunden',
      },
    ],
  },
  {
    id: 'm1-u15',
    pfad: 'm1',
    thema: 'steckbrief',
    hilfsmittel: 'mit',
    stufe: 3,
    titel: 'Rampe für Skater',
    text: 'Eine Skaterrampe soll vom Boden aus ohne Knick auf ein 2 m hohes, 4 m entferntes Plateau führen. Sie wird im Profil durch eine ganzrationale Funktion dritten Grades beschrieben (x und f(x) in Metern).',
    grafik: { x: [-1, 6], y: [-0.5, 3], kurven: [{ f: (x) => (x < 0 ? 0 : x > 4 ? 2 : -(x ** 3) / 16 + (3 * x * x) / 8), label: 'f' }] },
    teile: [
      {
        frage: 'Stelle die Bedingungen auf und bestimme die Funktionsgleichung.',
        schritte: [
          { titel: 'Bedingungen', text: t`$f(0) = 0$, $f'(0) = 0$, $f(4) = 2$, $f'(4) = 0$` },
          { titel: 'Ansatz', text: t`Aus $f(0) = 0$ und $f'(0) = 0$ folgt $f(x) = ax^3 + bx^2$.` },
          { titel: 'Gleichungssystem', text: t`$64a + 16b = 2$ und $48a + 8b = 0$, also $b = -6a$ und $-32a = 2$` },
        ],
        ergebnis: t`$f(x) = -\frac{1}{16}x^3 + \frac{3}{8}x^2$`,
      },
      {
        frage: 'Wo ist die Rampe am steilsten? Berechne den Steigungswinkel dort.',
        schritte: [
          { titel: 'Wendestelle', text: t`$f''(x) = -\frac{3}{8}x + \frac{3}{4} = 0 \Rightarrow x = 2$` },
          { titel: 'Hinreichend', text: t`$f'''(x) = -\frac{3}{8} < 0$: $f'$ hat bei $x = 2$ ein Maximum. An den Rändern ist $f'(0) = f'(4) = 0$.` },
          { titel: 'Steigung', text: t`$f'(2) = -\frac{3}{16} \cdot 4 + \frac{3}{4} \cdot 2 = 0{,}75$` },
          { titel: 'Winkel', text: t`$\alpha = \arctan 0{,}75$` },
        ],
        ergebnis: t`bei $x = 2$ (Punkt $(2 \mid 1)$), Steigungswinkel etwa $36{,}9°$`,
      },
    ],
  },
  {
    id: 'm1-u16',
    pfad: 'm1',
    thema: 'regression',
    hilfsmittel: 'mit',
    stufe: 2,
    titel: 'Abkühlkurve aus Messwerten',
    text: 'Ein Becher Kakao kühlt in einem Raum mit 20 °C ab. Gemessen wurde:\n\nt in min: 0 · 5 · 10 · 15 · 20\nT in °C: 80 · 62 · 50 · 41 · 35',
    grafik: { x: [0, 40], y: [0, 90], punkte: [0, 5, 10, 15, 20].map((x, i) => ({ x, y: [80, 62, 50, 41, 35][i], farbe: P })), kurven: [{ f: (x) => 20 + 59.76 * Math.exp(-0.0693 * x), farbe: G, gestrichelt: true }] },
    teile: [
      {
        frage: t`Bestimme mit dem CAS eine Funktion der Form $T(t) = 20 + a \cdot e^{k t}$, die die Messwerte gut beschreibt.`,
        schritte: [
          { titel: 'Werte umformen', text: t`Für $D(t) = T(t) - 20$ gilt $D(t) = a \cdot e^{kt}$. Werte: $60,\ 42,\ 30,\ 21,\ 15$` },
          { titel: 'Exponentielle Regression', text: t`Regression mit den Werten von $D$ liefert $a \approx 59{,}8$ und $k \approx -0{,}069$.` },
        ],
        ergebnis: t`$T(t) \approx 20 + 59{,}8\,e^{-0{,}069t}$`,
      },
      {
        frage: 'Wann hat der Kakao nach diesem Modell nur noch 25 °C?',
        schritte: [{ titel: 'Gleichung', text: t`$59{,}8\,e^{-0{,}069t} = 5 \Rightarrow t = \frac{\ln(5/59{,}8)}{-0{,}069}$` }],
        ergebnis: 'nach etwa 36 Minuten',
      },
    ],
  },
];
