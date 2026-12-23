import type { Aufgabe } from '@/app/components/lernpfad/Aufgaben';
import { GOLD } from '@/app/components/lernpfad/Graph';

// Prototyp: ein Lernpfad „Analysis · Grundlagen“ mit fünf Stationen. Später kommen Pfade aus dem Inhalte-Ordner.

export type Station = { id: string; titel: string; kurz: string; aufgaben: Aufgabe[] };
export type Lernpfad = { id: string; fach: string; titel: string; ziel: string; stationen: Station[] };

const parabel = (x: number) => 0.5 * x * x - 1;
const quadrat = (x: number) => x * x;
const kubisch = (x: number) => -(x ** 3) / 3 + x;

export const ANALYSIS: Lernpfad = {
  id: 'analysis-grundlagen',
  fach: 'Mathe',
  titel: 'Analysis · Grundlagen',
  ziel: 'Ableitungen verstehen',
  stationen: [
    {
      id: 'funktionen',
      titel: 'Funktionen lesen',
      kurz: 'Werte und Nullstellen am Graphen',
      aufgaben: [
        {
          typ: 'info',
          titel: 'Was ist eine Funktion?',
          text: 'Eine Funktion ordnet jedem $x$ genau einen Wert $f(x)$ zu. Im Graphen liest du $f(x)$ ab, indem du bei $x$ senkrecht bis zur Kurve gehst.',
          grafik: { x: [-3, 3], y: [-2, 4], kurven: [{ f: parabel }], punkte: [{ x: 2, y: 1, label: '(2 | 1)' }], linien: [{ x1: 2, y1: 0, x2: 2, y2: 1, farbe: GOLD, gestrichelt: true }] },
        },
        {
          typ: 'mc',
          frage: 'Lies ab: Welchen Wert hat $f(-2)$?',
          grafik: { x: [-3, 3], y: [-2, 4], kurven: [{ f: parabel }] },
          optionen: ['$-1$', '$1$', '$2$', '$-2$'],
          richtig: 1,
          tipp: 'Geh bei $x = -2$ senkrecht hoch bis zur Kurve.',
        },
        {
          typ: 'tippen',
          frage: 'Tippe die Nullstelle rechts vom Ursprung an.',
          grafik: { x: [-3, 3], y: [-2, 4], kurven: [{ f: parabel }] },
          ziel: { x: Math.SQRT2, y: 0 },
          radius: 0.35,
          tipp: 'Eine Nullstelle ist dort, wo die Kurve die $x$-Achse schneidet.',
        },
      ],
    },
    {
      id: 'steigung',
      titel: 'Steigung',
      kurz: 'Wie steil ist eine Gerade?',
      aufgaben: [
        {
          typ: 'info',
          titel: 'Steigung $m = \\frac{\\Delta y}{\\Delta x}$',
          text: 'Geh ein Stück nach rechts ($\\Delta x$) und schau, wie weit es hoch oder runter geht ($\\Delta y$). Das Verhältnis ist die Steigung.',
          grafik: {
            x: [-1, 4],
            y: [-1, 6],
            kurven: [{ f: (x) => 2 * x + 1 }],
            linien: [
              { x1: 1, y1: 3, x2: 2, y2: 3, farbe: GOLD },
              { x1: 2, y1: 3, x2: 2, y2: 5, farbe: GOLD },
            ],
            punkte: [{ x: 1, y: 3 }, { x: 2, y: 5, label: 'Δx = 1, Δy = 2' }],
          },
        },
        {
          typ: 'mc',
          frage: 'Welche Steigung hat die Gerade durch $(0 \\mid 1)$ und $(2 \\mid 5)$?',
          optionen: ['$m = 2$', '$m = 4$', '$m = \\frac{1}{2}$', '$m = 3$'],
          richtig: 0,
          tipp: '$\\Delta y = 5 - 1$ und $\\Delta x = 2 - 0$. Teile die beiden.',
        },
        {
          typ: 'eingabe',
          frage: 'Steigung der Geraden durch $(1 \\mid 2)$ und $(3 \\mid 8)$?',
          loesung: 3,
          tipp: '$m = \\frac{8 - 2}{3 - 1}$',
        },
      ],
    },
    {
      id: 'tangente',
      titel: 'Sekante wird Tangente',
      kurz: 'Steigung in einem Punkt',
      aufgaben: [
        {
          typ: 'sekante',
          frage: 'Die Sekante geht durch $P$ und $Q$ auf $f(x) = x^2$. Schieb $Q$ an $P$ heran.',
          f: quadrat,
          x0: 1,
          grenzwert: 2,
          tipp: 'Lies die Steigung ab, wenn $h$ ganz klein ist.',
        },
        {
          typ: 'info',
          titel: 'Die Ableitung $f\'(x_0)$',
          text: 'Rückt $Q$ unendlich nah an $P$, wird die Sekante zur Tangente. Ihre Steigung heißt Ableitung $f\'(x_0)$. Für $f(x) = x^2$ bei $x_0 = 1$ ist $f\'(1) = 2$.',
          grafik: { x: [-1, 3], y: [-1, 6], kurven: [{ f: quadrat }], linien: [{ x1: -1, y1: -3, x2: 3, y2: 5, farbe: GOLD }], punkte: [{ x: 1, y: 1, label: 'P' }] },
        },
        {
          typ: 'mc',
          frage: 'Was beschreibt $f\'(x_0)$?',
          optionen: ['Die Steigung der Tangente an der Stelle $x_0$', 'Den Funktionswert an der Stelle $x_0$', 'Die Fläche unter dem Graphen', 'Die Nullstelle der Funktion'],
          richtig: 0,
          tipp: 'Denk an die Sekante, die zur Tangente wird.',
        },
      ],
    },
    {
      id: 'ableiten',
      titel: 'Ableiten',
      kurz: 'Die Potenzregel',
      aufgaben: [
        {
          typ: 'info',
          titel: 'Potenzregel',
          text: 'Für $f(x) = x^n$ gilt $f\'(x) = n \\cdot x^{n-1}$. Der Exponent wandert nach vorn, oben wird eins abgezogen.',
        },
        {
          typ: 'tangente',
          frage: 'Bei $f(x) = x^2$ ist $f\'(x) = 2x$. Schieb den Punkt dahin, wo die Tangente die Steigung $3$ hat.',
          f: quadrat,
          fs: (x) => 2 * x,
          ziel: 3,
          bereich: [-2, 2.2],
          tipp: 'Löse $2x = 3$.',
        },
        {
          typ: 'mc',
          frage: 'Was ist die Ableitung von $f(x) = x^4$?',
          optionen: ['$4x^3$', '$x^3$', '$4x^4$', '$3x^4$'],
          richtig: 0,
          tipp: 'Exponent nach vorn, oben eins weniger.',
        },
        {
          typ: 'eingabe',
          frage: '$f(x) = x^3$. Berechne $f\'(2)$.',
          loesung: 12,
          tipp: '$f\'(x) = 3x^2$, dann $x = 2$ einsetzen.',
        },
      ],
    },
    {
      id: 'extrem',
      titel: 'Hoch- und Tiefpunkte',
      kurz: 'Wo die Tangente waagerecht ist',
      aufgaben: [
        {
          typ: 'info',
          titel: 'Waagerechte Tangente',
          text: 'An einem Hoch- oder Tiefpunkt ist die Tangente waagerecht, also $f\'(x) = 0$.',
          grafik: {
            x: [-2.5, 2.5],
            y: [-1.5, 1.5],
            kurven: [{ f: kubisch }],
            linien: [
              { x1: 0.3, y1: 2 / 3, x2: 1.7, y2: 2 / 3, farbe: GOLD },
              { x1: -1.7, y1: -2 / 3, x2: -0.3, y2: -2 / 3, farbe: GOLD },
            ],
            punkte: [{ x: 1, y: 2 / 3, label: 'H' }, { x: -1, y: -2 / 3, label: 'T' }],
          },
        },
        {
          typ: 'tippen',
          frage: 'Tippe den Hochpunkt an.',
          grafik: { x: [-2.5, 2.5], y: [-1.5, 1.5], kurven: [{ f: kubisch }] },
          ziel: { x: 1, y: 2 / 3 },
          radius: 0.3,
          tipp: 'Der Hochpunkt ist die höchste Stelle eines Hügels.',
        },
        {
          typ: 'eingabe',
          frage: '$f(x) = x^2 - 4x$. An welcher Stelle $x$ liegt der Tiefpunkt?',
          loesung: 2,
          tipp: '$f\'(x) = 2x - 4 = 0$',
        },
      ],
    },
  ],
};
