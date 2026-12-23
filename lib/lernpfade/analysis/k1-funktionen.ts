import { GOLD, GRUEN, LILA, PETROL, ROT } from '@/app/components/lernpfad/Graph';
import type { Station } from '../typen';
import { nah, pm, z } from '../helfer';

// Kapitel 1: Funktionen verstehen – Graphen lesen, verschieben, Funktionstypen

const t = String.raw;
const parabel = (x: number) => 0.5 * x * x - 1;
const grau = '#b9b8b3';

export const K1: Station[] = [
  {
    id: 'funktionen-lesen',
    kapitel: 'Funktionen verstehen',
    titel: 'Funktionen lesen',
    kurz: 'Werte, Nullstellen, Achsenschnitt',
    aufgaben: [
      {
        typ: 'info',
        titel: 'Was ist eine Funktion?',
        text: t`Eine Funktion ordnet jedem $x$ genau einen Wert $f(x)$ zu. Am Graphen liest du $f(x)$ ab, indem du bei $x$ senkrecht bis zur Kurve gehst und dann waagerecht zur $y$-Achse.`,
        grafik: {
          x: [-3, 3],
          y: [-2, 4],
          kurven: [{ f: parabel, label: 'f' }],
          punkte: [{ x: 2, y: 1, label: '(2 | 1)' }],
          linien: [
            { x1: 2, y1: 0, x2: 2, y2: 1, farbe: GOLD, gestrichelt: true },
            { x1: 0, y1: 1, x2: 2, y2: 1, farbe: GOLD, gestrichelt: true },
          ],
        },
      },
      {
        typ: 'entdecken',
        titel: 'Auf dem Graphen wandern',
        text: t`Schieb $x$ hin und her. Wo ist $f(x) = 0$, wo ist $f(x)$ am kleinsten?`,
        regler: [{ name: 'x', label: 'x', min: -2.8, max: 2.8, schritt: 0.1, start: 2 }],
        bild: ({ x }) => ({
          x: [-3, 3],
          y: [-2, 4],
          kurven: [{ f: parabel }],
          linien: [
            { x1: x, y1: 0, x2: x, y2: parabel(x), farbe: GOLD, gestrichelt: true },
            { x1: 0, y1: parabel(x), x2: x, y2: parabel(x), farbe: GOLD, gestrichelt: true },
          ],
          punkte: [{ x, y: parabel(x), farbe: Math.abs(parabel(x)) < 0.06 ? GRUEN : GOLD, r: 7 }],
        }),
        anzeige: ({ x }) => t`$f(${z(x, 1)}) = ${z(parabel(x))}$`,
        merke: t`Nullstellen sind die $x$ mit $f(x) = 0$: Dort schneidet der Graph die $x$-Achse. Den $y$-Achsenabschnitt liefert $f(0)$.`,
      },
      {
        typ: 'mc',
        frage: t`Lies ab: Welchen Wert hat $f(-2)$?`,
        grafik: { x: [-3, 3], y: [-2, 4], kurven: [{ f: parabel }] },
        optionen: ['$-1$', '$1$', '$2$', '$-2$'],
        richtig: 1,
        tipp: t`Geh bei $x = -2$ senkrecht bis zur Kurve.`,
      },
      {
        typ: 'tippen',
        frage: 'Tippe die Nullstelle rechts vom Ursprung an.',
        grafik: { x: [-3, 3], y: [-2, 4], kurven: [{ f: parabel }] },
        ziel: { x: Math.SQRT2, y: 0 },
        radius: 0.35,
        tipp: t`Eine Nullstelle liegt dort, wo die Kurve die $x$-Achse schneidet.`,
      },
      {
        typ: 'eingabe',
        frage: t`Wo schneidet $f(x) = 2x^2 - 3x + 5$ die $y$-Achse? Gib den $y$-Wert an.`,
        loesung: 5,
        tipp: t`Setze $x = 0$ ein.`,
      },
      {
        typ: 'eingabe',
        frage: t`Berechne die positive Nullstelle von $f(x) = x^2 - 9$.`,
        loesung: 3,
        tipp: t`$x^2 - 9 = 0$, also $x^2 = 9$.`,
      },
      {
        typ: 'mc',
        frage: t`Für welche $x$ ist $f(x) = \sqrt{x - 2}$ definiert?`,
        optionen: [t`$x \geq 2$`, t`$x > 0$`, t`$x \geq -2$`, 'für alle $x$'],
        richtig: 0,
        tipp: t`Unter der Wurzel darf nichts Negatives stehen: $x - 2 \geq 0$.`,
      },
    ],
  },
  {
    id: 'verschieben',
    titel: 'Verschieben und Strecken',
    kurz: 'Was die Parameter mit dem Graphen machen',
    aufgaben: [
      {
        typ: 'entdecken',
        titel: t`$f(x) = a\,(x - c)^2 + d$`,
        text: t`Die graue Normalparabel $y = x^2$ bleibt stehen. Verändere $a$, $c$ und $d$ und beobachte, was passiert.`,
        regler: [
          { name: 'a', min: -2, max: 2, schritt: 0.1, start: 1 },
          { name: 'c', min: -3, max: 3, schritt: 0.5, start: 0 },
          { name: 'd', min: -3, max: 3, schritt: 0.5, start: 0 },
        ],
        bild: ({ a, c, d }) => ({
          x: [-4, 4],
          y: [-4, 5],
          kurven: [
            { f: (x) => x * x, farbe: grau, breite: 2, gestrichelt: true },
            { f: (x) => a * (x - c) ** 2 + d },
          ],
          punkte: [{ x: c, y: d, farbe: GOLD, label: 'S' }],
        }),
        anzeige: ({ a, c, d }) => t`$f(x) = ${z(a, 1)}\,(x ${pm(-c, 1)})^2 ${pm(d, 1)}$ · Scheitel $S(${z(c, 1)} \mid ${z(d, 1)})$`,
        merke: t`$c$ verschiebt nach rechts (Achtung: in der Klammer steht $-c$), $d$ nach oben. $|a| > 1$ streckt, $|a| < 1$ staucht, ein negatives $a$ spiegelt an der $x$-Achse.`,
      },
      {
        typ: 'mc',
        frage: t`Wie entsteht der Graph von $g(x) = (x + 2)^2$ aus der Normalparabel?`,
        optionen: ['um 2 nach links verschoben', 'um 2 nach rechts verschoben', 'um 2 nach oben verschoben', 'mit Faktor 2 gestreckt'],
        richtig: 0,
        tipp: t`$(x + 2)^2 = (x - (-2))^2$, also $c = -2$.`,
      },
      {
        typ: 'anpassen',
        frage: 'Stell die Regler so ein, dass deine Parabel genau auf der gestrichelten goldenen liegt.',
        regler: [
          { name: 'a', min: -2, max: 2, schritt: 0.5, start: 1 },
          { name: 'c', min: -3, max: 3, schritt: 0.5, start: 0 },
          { name: 'd', min: -3, max: 3, schritt: 0.5, start: 0 },
        ],
        bild: ({ a, c, d }) => ({
          x: [-4, 4],
          y: [-4, 5],
          kurven: [
            { f: (x) => -((x - 1) ** 2) + 2, farbe: GOLD, gestrichelt: true, breite: 3 },
            { f: (x) => a * (x - c) ** 2 + d },
          ],
        }),
        anzeige: ({ a, c, d }) => t`$f(x) = ${z(a, 1)}\,(x ${pm(-c, 1)})^2 ${pm(d, 1)}$`,
        pruefe: ({ a, c, d }) => nah(a, -1) && nah(c, 1) && nah(d, 2),
        tipp: 'Fang mit dem Scheitel an (c und d), dann Öffnung und Richtung mit a.',
      },
      {
        typ: 'eingabe',
        frage: t`Welche $x$-Koordinate hat der Scheitel von $f(x) = 2(x - 3)^2 + 1$?`,
        loesung: 3,
        tipp: t`In der Scheitelform $a(x - c)^2 + d$ liegt der Scheitel bei $(c \mid d)$.`,
      },
      {
        typ: 'graphwahl',
        frage: t`Welcher Graph gehört zu $f(x) = -\tfrac12 (x + 1)^2 + 3$?`,
        optionen: [
          { x: [-4, 4], y: [-3, 4], kurven: [{ f: (x) => 0.5 * (x + 1) ** 2 + 3 }] },
          { x: [-4, 4], y: [-3, 4], kurven: [{ f: (x) => -0.5 * (x - 1) ** 2 + 3 }] },
          { x: [-4, 4], y: [-3, 4], kurven: [{ f: (x) => -0.5 * (x + 1) ** 2 + 3 }] },
          { x: [-4, 4], y: [-3, 4], kurven: [{ f: (x) => -2 * (x + 1) ** 2 + 3 }] },
        ],
        richtig: 2,
        tipp: t`Scheitel bei $(-1 \mid 3)$, nach unten geöffnet und gestaucht (Faktor $\tfrac12$).`,
      },
      {
        typ: 'anpassen',
        frage: t`Das Prinzip gilt für jede Funktion. Verschiebe $\sqrt{x}$ so, dass der Graph im Punkt $P(2 \mid 1)$ beginnt.`,
        regler: [
          { name: 'c', min: -3, max: 3, schritt: 0.5, start: 0 },
          { name: 'd', min: -2, max: 3, schritt: 0.5, start: 0 },
        ],
        bild: ({ c, d }) => ({
          x: [-3, 6],
          y: [-2, 4],
          kurven: [{ f: (x) => (x >= c ? Math.sqrt(x - c) + d : NaN) }],
          punkte: [
            { x: 2, y: 1, farbe: GOLD, label: 'P', hohl: true, r: 7 },
            { x: c, y: d, farbe: PETROL },
          ],
        }),
        anzeige: ({ c, d }) => t`$f(x) = \sqrt{x ${pm(-c, 1)}} ${pm(d, 1)}$`,
        pruefe: ({ c, d }) => nah(c, 2) && nah(d, 1),
        tipp: t`Der Startpunkt von $\sqrt{x - c} + d$ ist $(c \mid d)$.`,
      },
    ],
  },
  {
    id: 'ganzrational',
    titel: 'Ganzrationale Funktionen',
    kurz: 'Grad, Symmetrie, Nullstellen',
    aufgaben: [
      {
        typ: 'entdecken',
        titel: 'Verhalten im Unendlichen',
        text: t`Für große $|x|$ bestimmt nur der Summand mit der höchsten Potenz, wohin der Graph geht. Probier Grad $n$ und Vorzeichen $a$ aus.`,
        regler: [
          { name: 'n', label: t`\text{Grad } n`, min: 1, max: 6, schritt: 1, start: 2 },
          { name: 'a', label: t`\text{Vorzeichen } a`, min: -1, max: 1, schritt: 2, start: 1 },
        ],
        bild: ({ n, a }) => ({ x: [-2, 2], y: [-4, 4], kurven: [{ f: (x) => a * x ** n }] }),
        anzeige: ({ n, a }) => {
          const r = a > 0 ? t`+\infty` : t`-\infty`;
          const l = (n % 2 === 0) === a > 0 ? t`+\infty` : t`-\infty`;
          return t`$f(x) = ${a < 0 ? '-' : ''}x^{${n}}$:  $x \to -\infty$: $f \to ${l}$,  $x \to +\infty$: $f \to ${r}$`;
        },
        merke: t`Gerader Grad: beide Enden zeigen in dieselbe Richtung. Ungerader Grad: entgegengesetzt. Ein negativer Leitkoeffizient dreht alles um.`,
      },
      {
        typ: 'mc',
        frage: t`Wohin geht $f(x) = -2x^3 + 5x^2 + 1$ für $x \to +\infty$?`,
        optionen: [t`$f(x) \to -\infty$`, t`$f(x) \to +\infty$`, t`$f(x) \to 0$`, t`$f(x) \to 1$`],
        richtig: 0,
        tipp: t`Nur $-2x^3$ zählt: ungerader Grad, negativer Faktor.`,
      },
      {
        typ: 'zuordnung',
        frage: 'Welche Symmetrie hat der Graph?',
        zeilen: [
          { label: t`$f(x) = x^4 - 2x^2$`, optionen: ['zur y-Achse', 'zum Ursprung', 'keine'], richtig: 0 },
          { label: t`$g(x) = x^3 - 4x$`, optionen: ['zur y-Achse', 'zum Ursprung', 'keine'], richtig: 1 },
          { label: t`$h(x) = x^3 + x^2$`, optionen: ['zur y-Achse', 'zum Ursprung', 'keine'], richtig: 2 },
        ],
        tipp: t`Nur gerade Exponenten: Achsensymmetrie. Nur ungerade Exponenten: Punktsymmetrie zum Ursprung. Gemischt: keine.`,
      },
      {
        typ: 'entdecken',
        titel: 'Schneiden oder berühren?',
        text: t`$f(x) = (x + 2)\,(x - 1)^k$. Verändere die Vielfachheit $k$ der Nullstelle $x = 1$.`,
        regler: [{ name: 'k', label: t`\text{Vielfachheit } k`, min: 1, max: 3, schritt: 1, start: 1 }],
        bild: ({ k }) => ({
          x: [-3, 2.5],
          y: [-3, 3],
          kurven: [{ f: (x) => (0.6 * (x + 2) * (x - 1) ** k) }],
          punkte: [{ x: -2, y: 0, farbe: GOLD }, { x: 1, y: 0, farbe: k === 2 ? ROT : k === 3 ? LILA : GOLD, r: 7 }],
        }),
        anzeige: ({ k }) => (k === 1 ? 'einfache Nullstelle: Der Graph schneidet die Achse.' : k === 2 ? 'doppelte Nullstelle: Der Graph berührt die Achse und kehrt um.' : 'dreifache Nullstelle: Der Graph geht flach (wie ein Sattel) hindurch.'),
        merke: t`Ungerade Vielfachheit: Vorzeichenwechsel. Gerade Vielfachheit: kein Vorzeichenwechsel, der Graph berührt die $x$-Achse.`,
      },
      {
        typ: 'tippen',
        frage: 'Tippe die Nullstelle an, an der der Graph die x-Achse nur berührt.',
        grafik: { x: [-3, 3], y: [-3, 3], kurven: [{ f: (x) => 0.5 * (x + 2) * (x - 1) ** 2 }] },
        ziel: { x: 1, y: 0 },
        radius: 0.35,
        tipp: 'Gesucht ist die Stelle, an der der Graph die Achse nur antippt und wieder umkehrt.',
      },
      {
        typ: 'eingabe',
        frage: t`Wie viele Nullstellen hat $f(x) = x^3 - 4x$?`,
        loesung: 3,
        tipp: t`Klammere $x$ aus: $x\,(x^2 - 4) = 0$.`,
      },
      {
        typ: 'graphwahl',
        frage: t`Welcher Graph gehört zu $f(x) = x\,(x - 2)^2$?`,
        optionen: [
          { x: [-1.5, 3.5], y: [-3, 3], kurven: [{ f: (x) => x * (x - 2) ** 2 }] },
          { x: [-1.5, 3.5], y: [-3, 3], kurven: [{ f: (x) => x * x * (x - 2) }] },
          { x: [-1.5, 3.5], y: [-3, 3], kurven: [{ f: (x) => -x * (x - 2) ** 2 }] },
          { x: [-1.5, 3.5], y: [-3, 3], kurven: [{ f: (x) => x * (x - 2) }] },
        ],
        richtig: 0,
        tipp: t`Bei $x = 0$ einfache Nullstelle (schneiden), bei $x = 2$ doppelte (berühren). Grad 3 mit positivem Leitkoeffizienten: von unten links nach oben rechts.`,
      },
    ],
  },
  {
    id: 'exp-ln',
    titel: 'e-Funktion und ln',
    kurz: 'Wachstum, Zerfall, Umkehrfunktion',
    aufgaben: [
      {
        typ: 'entdecken',
        titel: t`$f(x) = a \cdot e^{k x}$`,
        text: t`Die Exponentialfunktion beschreibt Wachstum und Zerfall. Schau, was $a$ und $k$ bewirken.`,
        regler: [
          { name: 'a', min: 0.5, max: 3, schritt: 0.1, start: 1 },
          { name: 'k', min: -1.5, max: 1.5, schritt: 0.1, start: 1 },
        ],
        bild: ({ a, k }) => ({
          x: [-3, 3],
          y: [-1, 6],
          kurven: [{ f: (x) => a * Math.exp(k * x) }],
          linien: [{ x1: -3, y1: 0.02, x2: 3, y2: 0.02, farbe: ROT, gestrichelt: true, breite: 1.5 }],
          punkte: [{ x: 0, y: a, farbe: GOLD, label: t`(0 | a)` }],
        }),
        anzeige: ({ a, k }) => t`$f(x) = ${z(a, 1)} \cdot e^{${z(k, 1)}x}$ · ${k > 0 ? 'Wachstum' : k < 0 ? 'Zerfall' : 'konstant'}`,
        merke: t`$f(0) = a$. $k > 0$: Wachstum, $k < 0$: Zerfall. Der Graph kommt der $x$-Achse beliebig nahe, berührt sie aber nie (Asymptote $y = 0$). Für $a > 0$ ist $f(x)$ immer positiv.`,
      },
      {
        typ: 'mc',
        frage: t`Welche Werte kann $f(x) = e^x$ annehmen?`,
        optionen: ['alle positiven Zahlen', 'alle reellen Zahlen', 'alle Zahlen größer als 1', 'nur ganze Zahlen'],
        richtig: 0,
        tipp: t`Der Graph liegt komplett oberhalb der $x$-Achse.`,
      },
      {
        typ: 'info',
        titel: t`$\ln$ ist die Umkehrfunktion`,
        text: t`$\ln(x)$ beantwortet die Frage: „$e$ hoch wie viel ergibt $x$?“ Der Graph entsteht durch Spiegeln von $e^x$ an der Geraden $y = x$. Es gilt $\ln(e^a) = a$ und $e^{\ln a} = a$.`,
        grafik: {
          x: [-3, 4],
          y: [-3, 4],
          kurven: [
            { f: (x) => x, farbe: grau, breite: 1.6, gestrichelt: true },
            { f: Math.exp, label: 'eˣ', labelX: 1.1 },
            { f: (x) => (x > 0 ? Math.log(x) : NaN), farbe: GOLD, label: 'ln x', labelX: 3.3 },
          ],
          punkte: [{ x: 0, y: 1, label: '(0 | 1)' }, { x: 1, y: 0, farbe: GOLD, label: '(1 | 0)' }],
        },
      },
      {
        typ: 'eingabe',
        frage: t`Berechne $\ln(e^3)$.`,
        loesung: 3,
        tipp: t`$\ln$ und $e$ heben sich auf.`,
      },
      {
        typ: 'eingabe',
        frage: t`Löse $e^{2x} = e^6$.`,
        loesung: 3,
        tipp: t`Gleiche Basis: Die Exponenten müssen gleich sein, also $2x = 6$.`,
      },
      {
        typ: 'eingabe',
        frage: t`Löse $e^x = 5$ (auf zwei Nachkommastellen).`,
        loesung: Math.log(5),
        toleranz: 0.011,
        tipp: t`Auf beiden Seiten $\ln$ anwenden: $x = \ln 5$.`,
      },
      {
        typ: 'anpassen',
        frage: t`Bakterien: $N(t) = 100 \cdot e^{k t}$ ($t$ in Stunden). Nach 5 Stunden sind es 200. Stell $k$ so ein, dass der Graph durch den Punkt geht.`,
        regler: [{ name: 'k', min: 0, max: 0.4, schritt: 0.005, start: 0.05 }],
        bild: ({ k }) => ({
          x: [-0.5, 10],
          y: [-20, 420],
          schritt: [1, 50],
          kurven: [{ f: (x) => 100 * Math.exp(k * x) }],
          punkte: [{ x: 5, y: 200, farbe: GOLD, hohl: true, r: 7, label: '(5 | 200)' }],
        }),
        anzeige: ({ k }) => t`$N(5) = 100 \cdot e^{${z(k, 3)} \cdot 5} = ${z(100 * Math.exp(5 * k), 1)}$`,
        pruefe: ({ k }) => nah(k, Math.log(2) / 5, 0.006),
        tipp: t`Rechnerisch: $100\,e^{5k} = 200 \Rightarrow e^{5k} = 2 \Rightarrow k = \tfrac{\ln 2}{5} \approx 0{,}139$.`,
      },
    ],
  },
  {
    id: 'sinus',
    titel: 'Sinusfunktionen',
    kurz: 'Amplitude, Periode, Verschiebung',
    aufgaben: [
      {
        typ: 'entdecken',
        titel: t`$f(x) = a \cdot \sin(b\,x) + d$`,
        text: t`Sinusfunktionen beschreiben alles, was sich wiederholt: Tageslänge, Gezeiten, Schwingungen.`,
        regler: [
          { name: 'a', min: 0.5, max: 3, schritt: 0.5, start: 1 },
          { name: 'b', min: 0.5, max: 3, schritt: 0.5, start: 1 },
          { name: 'd', min: -2, max: 2, schritt: 0.5, start: 0 },
        ],
        bild: ({ a, b, d }) => ({
          x: [-0.5, 7],
          y: [-4, 4],
          kurven: [
            { f: Math.sin, farbe: grau, breite: 1.6, gestrichelt: true },
            { f: (x) => a * Math.sin(b * x) + d },
          ],
          linien: [
            { x1: 0, y1: d, x2: (2 * Math.PI) / b, y2: d, farbe: GOLD, breite: 3 },
            { x1: Math.PI / (2 * b), y1: d, x2: Math.PI / (2 * b), y2: d + a, farbe: ROT, breite: 3 },
          ],
        }),
        anzeige: ({ a, b }) => t`Amplitude $${z(a, 1)}$ (rot) · Periode $\tfrac{2\pi}{${z(b, 1)}} \approx ${z((2 * Math.PI) / b)}$ (gold)`,
        merke: t`$|a|$ ist die Amplitude, die Periode ist $p = \tfrac{2\pi}{b}$, $d$ verschiebt die Mittellinie nach oben.`,
      },
      {
        typ: 'mc',
        frage: t`Welche Periode hat $f(x) = \sin(2x)$?`,
        optionen: [t`$\pi$`, t`$2\pi$`, t`$4\pi$`, t`$\tfrac{\pi}{2}$`],
        richtig: 0,
        tipp: t`$p = \tfrac{2\pi}{b}$ mit $b = 2$.`,
      },
      {
        typ: 'eingabe',
        frage: t`Wie groß ist die Amplitude von $f(x) = 3 \sin(4x) - 1$?`,
        loesung: 3,
        tipp: 'Die Amplitude ist der Faktor vor dem Sinus.',
      },
      {
        typ: 'anpassen',
        frage: 'Bring deine Sinuskurve auf die gestrichelte goldene.',
        regler: [
          { name: 'a', min: 0.5, max: 3, schritt: 0.5, start: 1 },
          { name: 'b', min: 0.5, max: 3, schritt: 0.5, start: 1 },
          { name: 'd', min: -2, max: 2, schritt: 0.5, start: 0 },
        ],
        bild: ({ a, b, d }) => ({
          x: [-0.5, 7],
          y: [-4, 4],
          kurven: [
            { f: (x) => 1.5 * Math.sin(2 * x) - 0.5, farbe: GOLD, gestrichelt: true, breite: 3 },
            { f: (x) => a * Math.sin(b * x) + d },
          ],
        }),
        anzeige: ({ a, b, d }) => t`$f(x) = ${z(a, 1)} \sin(${z(b, 1)}x) ${pm(d, 1)}$`,
        pruefe: ({ a, b, d }) => nah(a, 1.5) && nah(b, 2) && nah(d, -0.5),
        tipp: 'Mittellinie (d) zuerst, dann Höhe der Ausschläge (a), dann wie oft sich die Kurve wiederholt (b).',
      },
    ],
  },
];
