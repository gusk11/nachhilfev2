import { GOLD, GRUEN, PETROL, ROT } from '@/app/components/lernpfad/Graph';
import type { Station } from '@/lib/lernpfade/typen';
import { nah, nurWo, tangente, z } from '@/lib/lernpfade/helfer';

// Pfad M1 · Differentialrechnung (GK und LK, Sachsen). Aufgaben mit lk: true nur im Leistungskurs.
// Rechenwerte sind in lernwelt/pruefung/m1.md nachgerechnet.

const t = String.raw;
const grau = '#b9b8b3';
/** „= 0{,}1“ oder „\approx 0{,}333“ */
const wert = (v: number) => `${nah(v, +v.toFixed(3), 1e-9) ? '=' : t`\approx`} ${z(v, 3)}`;
/** große Zahl für Formeln: 10\,000 */
const tausend = (v: number) => String(v).replace(/\B(?=(\d{3})+$)/g, t`\,`);
const kub = (x: number) => x ** 3 - 3 * x; // Standardbeispiel: H(-1|2), T(1|-2), W(0|0)
const kubS = (x: number) => 3 * x * x - 3;

export const M1: Station[] = [
  // ───────────────────────── 1 Grenzwerte: im Unendlichen, Brüche, an einer Stelle
  {
    id: 'grenzwerte',
    kapitel: 'Grenzwerte und Stetigkeit',
    titel: 'Grenzwerte im Unendlichen',
    kurz: 'Wohin läuft der Graph?',
    aufgaben: [
      {
        typ: 'entdecken',
        titel: 'Wie klein wird ein Stück Pizza?',
        text: t`Eine Pizza wird gerecht auf $x$ Leute verteilt. Jeder bekommt $f(x) = \frac{1}{x}$ der Pizza. Lass immer mehr Leute kommen und beobachte, wie groß ein Stück ist.`,
        regler: [{ name: 'x', label: t`x\text{ (Leute)}`, min: 1, max: 100, schritt: 1, start: 1 }],
        bild: ({ x }) => ({
          x: [0, 100],
          y: [0, 1],
          kurven: [{ f: nurWo((v) => 1 / v, (v) => v >= 1) }],
          punkte: [{ x, y: 1 / x, farbe: GOLD, r: 7 }],
        }),
        anzeige: ({ x }) => t`$f(${x}) = \frac{1}{${x}} ${wert(1 / x)}$`,
        auftraege: [
          { text: 'Verteile die Pizza auf 10 Leute.', pruefe: ({ x }) => x === 10 },
          { text: 'Verteile sie auf 100 Leute.', pruefe: ({ x }) => x === 100 },
        ],
        merke: 'Je mehr Leute, desto kleiner das Stück. Ganz verschwinden kann es aber nicht: Jeder bekommt immer noch etwas.',
      },
      {
        typ: 'mc',
        frage: t`Kann ein Stück kleiner als $\frac{1}{1000}$ der Pizza werden?`,
        optionen: ['Ja, sobald mehr als 1000 Leute kommen', 'Nein, so klein wird es nie', 'Ja, aber dann ist es genau 0'],
        richtig: 0,
        tipp: t`Bei 1000 Leuten bekommt jeder genau $\frac{1}{1000}$. Und wenn noch einer dazukommt?`,
        erklaerung: t`Das klappt mit jeder noch so kleinen Zahl, du brauchst nur genug Leute. Genau das heißt: $\frac{1}{x}$ kommt der $0$ beliebig nahe.`,
      },
      {
        typ: 'info',
        titel: 'Diese 0 heißt Grenzwert',
        text: t`Wird $x$ immer größer, kommt $\frac{1}{x}$ der $0$ beliebig nahe. Dafür gibt es eine kurze Schreibweise: $\lim\limits_{x \to \infty} \frac{1}{x} = 0$. Du liest: „Der Limes von $\frac{1}{x}$ für $x$ gegen unendlich ist $0$.“ Limes ist das lateinische Wort für Grenze. Im Bild schmiegt sich der Graph an die gestrichelte Linie an. So eine Linie heißt Asymptote.`,
        grafik: { x: [0, 12], y: [-1, 3], kurven: [{ f: nurWo((x) => 1 / x, (x) => x > 0.3), label: 'f' }], linien: [{ x1: 0, y1: 0, x2: 12, y2: 0, farbe: GOLD, gestrichelt: true, breite: 3 }] },
      },
      {
        typ: 'mc',
        frage: t`Lies am Graphen ab: Welchen Grenzwert hat $f$ für $x \to \infty$?`,
        grafik: { x: [0, 12], y: [-1, 5], kurven: [{ f: nurWo((x) => 3 - 2 / x, (x) => x > 0.4), label: 'f' }], linien: [{ x1: 0, y1: 3, x2: 12, y2: 3, farbe: GOLD, gestrichelt: true }] },
        optionen: ['$3$', '$0$', '$12$', t`$\infty$`],
        richtig: 0,
        tipp: 'Geh am Graphen weit nach rechts. Welcher Höhe nähert er sich?',
        erklaerung: t`Der Graph schmiegt sich an die Linie $y = 3$ an, also $\lim\limits_{x \to \infty} f(x) = 3$.`,
      },
      {
        typ: 'entdecken',
        titel: 'Und wenn der Graph einfach weiterläuft?',
        text: t`Nicht jeder Graph nähert sich einer Zahl. Manche steigen oder fallen immer weiter. Schau dir beide Enden an: rechts ($x \to \infty$) und links ($x \to -\infty$). Verändere die Hochzahl $n$.`,
        regler: [{ name: 'n', min: 1, max: 5, schritt: 1, start: 1 }],
        bild: ({ n }) => ({ x: [-3, 3], y: [-6, 6], kurven: [{ f: (x) => x ** n }] }),
        anzeige: ({ n }) => t`$f(x) = x^{${n}}$ · $f(10) = ${tausend(10 ** n)}$ · $f(-10) = ${tausend((-10) ** n)}$`,
        auftraege: [
          { text: 'Finde eine Hochzahl, bei der beide Enden nach oben zeigen.', pruefe: ({ n }) => n % 2 === 0 },
          { text: 'Finde eine Hochzahl größer als 1, bei der das linke Ende nach unten zeigt.', pruefe: ({ n }) => n > 1 && n % 2 === 1 },
        ],
        merke: t`Bei gerader Hochzahl wird auch links alles positiv: $(-10)^2 = 100$. Bei ungerader bleibt das Minus: $(-10)^3 = -1000$. Man schreibt dann $f(x) \to \infty$ oder $f(x) \to -\infty$. Unendlich ist keine Zahl, sondern heißt: Es geht immer weiter.`,
      },
      {
        typ: 'mc',
        frage: t`Was macht $f(x) = x^4$ ganz links, also für $x \to -\infty$?`,
        optionen: [t`$f(x) \to \infty$`, t`$f(x) \to -\infty$`, t`$f(x) \to 0$`],
        richtig: 0,
        tipp: t`Setz $-10$ ein: $(-10)^4 = \;?$`,
        erklaerung: t`$(-10)^4 = 10\,000$. Vier Minuszeichen heben sich auf, das linke Ende geht nach oben.`,
      },
      {
        typ: 'entdecken',
        titel: 'Wer gewinnt: große Hochzahl oder große Zahl davor?',
        text: t`In $f(x) = x^3 - 5x^2$ ziehen zwei Teile in verschiedene Richtungen. Vergleiche, wie groß $x^3$ und $5x^2$ sind.`,
        regler: [{ name: 'x', min: 1, max: 50, schritt: 1, start: 2 }],
        bild: ({ x }) => ({
          saeulen: [
            { name: 'x³', wert: x ** 3, anzeige: (x ** 3).toLocaleString('de-DE'), farbe: PETROL },
            { name: '5x²', wert: 5 * x * x, anzeige: (5 * x * x).toLocaleString('de-DE'), farbe: GOLD },
          ],
        }),
        anzeige: ({ x }) => t`$x = ${x}$: $x^3 - 5x^2 = ${tausend(x ** 3 - 5 * x * x)}$`,
        auftraege: [
          { text: 'Finde das x, bei dem beide gleich groß sind.', pruefe: ({ x }) => x === 5 },
          { text: t`Stell $x = 50$ ein.`, pruefe: ({ x }) => x === 50 },
        ],
        merke: t`Am Anfang ist $5x^2$ größer, aber $x^3$ überholt und zieht davon. Weit außen entscheidet allein der Teil mit der höchsten Hochzahl.`,
      },
      {
        typ: 'mc',
        frage: t`Welcher Teil von $f(x) = x^3 - 100x^2 + 7$ entscheidet für $x \to \infty$?`,
        optionen: ['$x^3$', '$-100x^2$', '$7$', 'alle drei'],
        richtig: 0,
        tipp: 'Es kommt auf die Hochzahl an, nicht auf die Zahl davor.',
        erklaerung: t`Ab $x = 100$ hat $x^3$ den Teil $100x^2$ eingeholt, danach zieht es davon.`,
      },
      {
        typ: 'rezept',
        titel: 'Verhalten im Unendlichen bestimmen',
        wann: 'Für Funktionen aus Potenzen, zum Beispiel $f(x) = -x^4 + 3x^2$.',
        schritte: ['Such den Teil mit der höchsten Hochzahl. Alle anderen darfst du weglassen.', t`Setz in Gedanken $10$ ein (für $x \to \infty$) oder $-10$ (für $x \to -\infty$).`, t`Schau nur auf das Vorzeichen: Plus heißt $\to \infty$, Minus heißt $\to -\infty$.`],
        beispiel: { aufgabe: t`Wie verhält sich $f(x) = -x^4 + 3x^2$ für $x \to -\infty$?`, loesung: [t`Höchste Hochzahl: $-x^4$`, t`$-10$ einsetzen: $-(-10)^4 = -10\,000$`, t`Das ist negativ, also $f(x) \to -\infty$.`] },
      },
      {
        typ: 'mc',
        frage: t`Wie verhält sich $f(x) = -2x^3 + x$ für $x \to -\infty$?`,
        optionen: [t`$f(x) \to \infty$`, t`$f(x) \to -\infty$`, t`$f(x) \to 0$`, t`$f(x) \to -2$`],
        richtig: 0,
        tipp: t`Entscheidend ist $-2x^3$. Setz $-10$ ein: $-2 \cdot (-10)^3 = \;?$`,
        erklaerung: t`$-2 \cdot (-10)^3 = -2 \cdot (-1000) = 2000$. Das ist positiv, also geht es links nach oben.`,
      },
      {
        typ: 'zuordnung',
        frage: t`Wohin geht $f(x)$ für $x \to \infty$?`,
        zeilen: [
          { label: t`$f(x) = 2x^2 - 50x$`, optionen: [t`$\infty$`, t`$-\infty$`, '$0$'], richtig: 0 },
          { label: t`$f(x) = 8x - x^3$`, optionen: [t`$\infty$`, t`$-\infty$`, '$0$'], richtig: 1 },
          { label: t`$f(x) = \frac{4}{x}$`, optionen: [t`$\infty$`, t`$-\infty$`, '$0$'], richtig: 2 },
        ],
        tipp: t`Bei den ersten beiden zählt nur die höchste Hochzahl. Beim dritten denk an die Pizza.`,
        erklaerung: t`Es entscheiden $2x^2$ (positiv) und $-x^3$ (negativ). Vier Pizzen auf immer mehr Leute verteilt: Jedes Stück geht gegen $0$.`,
      },
    ],
  },
  {
    id: 'grenzwerte-brueche',
    titel: 'Grenzwerte von Brüchen',
    kurz: 'Wer wächst schneller?',
    aufgaben: [
      {
        typ: 'entdecken',
        titel: 'Oben und unten wird es riesig. Was kommt heraus?',
        text: t`Eine Druckerei verlangt $1$ € Grundpreis und $2$ € je Poster. Bei $x$ Postern kostet eines im Schnitt $f(x) = \frac{2x + 1}{x}$ Euro. Bestell immer mehr Poster.`,
        regler: [{ name: 'x', label: t`x\text{ (Poster)}`, min: 1, max: 100, schritt: 1, start: 1 }],
        bild: ({ x }) => ({
          x: [0, 100],
          y: [0, 4],
          kurven: [{ f: nurWo((v) => (2 * v + 1) / v, (v) => v >= 1) }],
          linien: [{ x1: 0, y1: 2, x2: 100, y2: 2, farbe: GRUEN, gestrichelt: true }],
          punkte: [{ x, y: (2 * x + 1) / x, farbe: GOLD, r: 7 }],
        }),
        anzeige: ({ x }) => t`$f(${x}) = \frac{${2 * x + 1}}{${x}} ${wert((2 * x + 1) / x)}$`,
        auftraege: [
          { text: 'Bestell 10 Poster.', pruefe: ({ x }) => x === 10 },
          { text: 'Bestell 100 Poster.', pruefe: ({ x }) => x === 100 },
        ],
        merke: t`Teil den Bruch auf: $\frac{2x + 1}{x} = \frac{2x}{x} + \frac{1}{x} = 2 + \frac{1}{x}$. Der Grundpreis verteilt sich wie die Pizza und geht gegen $0$. Übrig bleibt der Grenzwert $2$.`,
      },
      {
        typ: 'mc',
        frage: t`Bestimme $\lim\limits_{x \to \infty} \frac{5x + 3}{x}$.`,
        optionen: ['$5$', '$8$', '$3$', t`$\infty$`],
        richtig: 0,
        tipp: t`Teil auf: $\frac{5x}{x} + \frac{3}{x}$. Was passiert mit $\frac{3}{x}$?`,
        erklaerung: t`$\frac{5x + 3}{x} = 5 + \frac{3}{x}$ und $\frac{3}{x} \to 0$. Übrig bleibt $5$.`,
      },
      {
        typ: 'rezept',
        titel: 'Grenzwert eines Bruchs',
        wann: t`Wenn oben und unten Potenzen von $x$ stehen und $x \to \infty$ geht.`,
        schritte: ['Such im Nenner (unten) die höchste Potenz von $x$.', 'Teile jeden Summanden oben und unten durch diese Potenz.', t`Alles wie $\frac{1}{x}$ oder $\frac{3}{x^2}$ geht gegen $0$.`, 'Lies ab, was übrig bleibt.'],
        beispiel: { aufgabe: t`Bestimme $\lim\limits_{x \to \infty} \frac{4x^2 + x}{2x^2 - 3}$.`, loesung: [t`Höchste Potenz unten: $x^2$`, t`Durch $x^2$ teilen: $\frac{4 + \frac{1}{x}}{2 - \frac{3}{x^2}}$`, t`$\frac{1}{x} \to 0$ und $\frac{3}{x^2} \to 0$`, t`Übrig bleibt $\frac{4}{2} = 2$.`] },
      },
      {
        typ: 'mc',
        frage: t`Bestimme $\lim\limits_{x \to \infty} \frac{3x^2 - 1}{x^2 + 2}$.`,
        optionen: ['$3$', '$-\\frac{1}{2}$', '$0$', '$\\infty$'],
        richtig: 0,
        tipp: t`Teile alles durch $x^2$: $\frac{3 - \frac{1}{x^2}}{1 + \frac{2}{x^2}}$.`,
        erklaerung: t`$\frac{1}{x^2}$ und $\frac{2}{x^2}$ gehen gegen $0$, übrig bleibt $\frac{3}{1} = 3$.`,
      },
      {
        typ: 'entdecken',
        titel: 'Unten steht die höhere Potenz',
        text: t`Jetzt $f(x) = \frac{10x}{x^2 + 1}$. Vergleiche Zähler (oben) und Nenner (unten), wenn $x$ wächst.`,
        regler: [{ name: 'x', min: 1, max: 100, schritt: 1, start: 1 }],
        bild: ({ x }) => ({
          saeulen: [
            { name: 'oben: 10x', wert: 10 * x, anzeige: (10 * x).toLocaleString('de-DE'), farbe: GOLD },
            { name: 'unten: x² + 1', wert: x * x + 1, anzeige: (x * x + 1).toLocaleString('de-DE'), farbe: PETROL },
          ],
        }),
        anzeige: ({ x }) => t`$f(${x}) = \frac{${10 * x}}{${x * x + 1}} ${wert((10 * x) / (x * x + 1))}$`,
        auftraege: [
          { text: t`Mach den Nenner größer als den Zähler.`, pruefe: ({ x }) => x * x + 1 > 10 * x },
          { text: t`Stell $x = 100$ ein.`, pruefe: ({ x }) => x === 100 },
        ],
        merke: t`Der Nenner wächst viel schneller, der Bruch wird winzig: $\lim\limits_{x \to \infty} \frac{10x}{x^2 + 1} = 0$.`,
      },
      {
        typ: 'mc',
        frage: t`Bestimme $\lim\limits_{x \to \infty} \frac{2x + 1}{x^2}$.`,
        optionen: ['$0$', '$2$', '$3$', t`$\infty$`],
        richtig: 0,
        tipp: 'Wo steht die höhere Potenz, oben oder unten?',
        erklaerung: t`$\frac{2x + 1}{x^2} = \frac{2}{x} + \frac{1}{x^2}$. Beide Teile gehen gegen $0$.`,
      },
      {
        typ: 'info',
        titel: 'Drei Fälle, ein Blick',
        text: t`Vergleiche die höchste Potenz oben und unten. Gleich hoch: Teile die Zahlen davor, $\frac{6x^2 + 1}{2x^2} \to \frac{6}{2} = 3$. Unten höher: Der Bruch geht gegen $0$. Oben höher: Der Bruch wächst über alle Grenzen, zum Beispiel $\frac{x^2 + 1}{x} = x + \frac{1}{x} \to \infty$.`,
      },
      {
        typ: 'zuordnung',
        frage: t`Welcher Grenzwert für $x \to \infty$ passt?`,
        zeilen: [
          { label: t`$\frac{8x + 5}{2x}$`, optionen: ['$4$', '$0$', t`$\infty$`], richtig: 0 },
          { label: t`$\frac{7x}{x^3 + 1}$`, optionen: ['$4$', '$0$', t`$\infty$`], richtig: 1 },
          { label: t`$\frac{x^3 + 2}{x^2}$`, optionen: ['$4$', '$0$', t`$\infty$`], richtig: 2 },
        ],
        tipp: 'Vergleiche in jeder Zeile nur die höchste Potenz oben und unten.',
        erklaerung: t`Gleich hoch: $\frac{8}{2} = 4$. Unten höher: $0$. Oben höher: $\infty$.`,
      },
      {
        typ: 'entdecken',
        titel: t`Ein wichtiger Sonderfall: $e^{-x}$`,
        text: t`Das Minus in der Hochzahl heißt: Es steht im Nenner, $e^{-x} = \frac{1}{e^x}$. Und $e^x$ wächst rasend schnell ($e \approx 2{,}72$).`,
        regler: [{ name: 'x', min: 0, max: 10, schritt: 0.5, start: 0 }],
        bild: ({ x }) => ({ x: [0, 10], y: [0, 1.2], kurven: [{ f: (v) => Math.exp(-v) }], punkte: [{ x, y: Math.exp(-x), farbe: GOLD, r: 7 }] }),
        anzeige: ({ x }) => t`$e^{${z(x, 1)}} ${x ? t`\approx` : '='} ${tausend(Math.round(Math.exp(x)))}$ · $e^{-${z(x, 1)}} ${x ? t`\approx` : '='} ${z(Math.exp(-x), 5)}$`,
        auftraege: [{ text: t`Stell $x = 10$ ein.`, pruefe: ({ x }) => x === 10 }],
        merke: t`$e^x$ wird riesig, also wird $\frac{1}{e^x}$ winzig: $\lim\limits_{x \to \infty} e^{-x} = 0$.`,
      },
      {
        typ: 'mc',
        frage: t`Eine Tasse Tee kühlt ab: $T(x) = 20 + 60e^{-x}$ (in °C). Welcher Temperatur nähert sie sich für $x \to \infty$?`,
        optionen: ['20 °C', '80 °C', '0 °C', '60 °C'],
        richtig: 0,
        tipp: t`Was wird aus $60e^{-x}$, wenn $x$ immer größer wird?`,
        erklaerung: t`$60e^{-x} \to 0$, übrig bleiben $20$ °C. Das ist die Raumtemperatur.`,
      },
    ],
  },
  {
    id: 'grenzwert-stelle',
    titel: 'Grenzwert an einer Stelle',
    kurz: 'Ganz nah heran',
    aufgaben: [
      {
        typ: 'entdecken',
        titel: 'Ein Graph mit Loch',
        text: t`Bei $f(x) = \frac{x^2 - 4}{x - 2}$ darfst du $x = 2$ nicht einsetzen, unten stünde $0$. Aber was passiert ganz nah daneben? Geh von beiden Seiten an die $2$ heran.`,
        regler: [{ name: 'x', min: 1, max: 3, schritt: 0.01, start: 1 }],
        bild: ({ x }) => ({
          x: [0, 4],
          y: [0, 6],
          kurven: [{ f: nurWo((v) => v + 2, (v) => Math.abs(v - 2) > 1e-9) }],
          punkte: [{ x: 2, y: 4, farbe: PETROL, hohl: true, r: 6 }, ...(nah(x, 2, 0.001) ? [] : [{ x, y: x + 2, farbe: GOLD, r: 6 }])],
        }),
        anzeige: ({ x }) => (nah(x, 2, 0.001) ? t`$f(2)$ gibt es nicht: $\frac{0}{0}$` : t`$f(${z(x)}) = ${z(x + 2)}$`),
        auftraege: [
          { text: t`Komm von links nah heran: $x$ zwischen $1{,}95$ und $1{,}99$.`, pruefe: ({ x }) => x > 1.945 && x < 1.995 },
          { text: t`Komm von rechts nah heran: $x$ zwischen $2{,}01$ und $2{,}05$.`, pruefe: ({ x }) => x > 2.005 && x < 2.055 },
        ],
        merke: t`Von links und von rechts landest du bei $4$, obwohl es $f(2)$ gar nicht gibt. Man schreibt $\lim\limits_{x \to 2} f(x) = 4$.`,
      },
      {
        typ: 'mc',
        frage: t`Was sagt $\lim\limits_{x \to 3} f(x) = 7$ aus?`,
        optionen: [t`Nahe bei $x = 3$ kommt $f(x)$ der $7$ beliebig nahe`, t`$f(3)$ muss genau $7$ sein`, t`Nahe bei $x = 7$ kommt $f(x)$ der $3$ beliebig nahe`],
        richtig: 0,
        tipp: t`Denk an das Loch: Muss es den Wert an der Stelle selbst überhaupt geben?`,
        erklaerung: 'Der Grenzwert beschreibt die Umgebung der Stelle, nicht die Stelle selbst.',
      },
      {
        typ: 'rezept',
        titel: t`Wenn $\frac{0}{0}$ herauskommt`,
        wann: 'Du suchst einen Grenzwert an einer Stelle, und beim Einsetzen werden Zähler und Nenner beide 0.',
        schritte: ['Zerlege den Zähler in Faktoren: ausklammern oder binomische Formel.', 'Kürze den Faktor, der unten 0 wird.', 'Setz die Stelle jetzt ein.'],
        beispiel: { aufgabe: t`Bestimme $\lim\limits_{x \to 3} \frac{x^2 - 9}{x - 3}$.`, loesung: [t`Dritte binomische Formel: $x^2 - 9 = (x - 3)(x + 3)$`, t`Kürzen: $\frac{(x - 3)(x + 3)}{x - 3} = x + 3$`, t`Einsetzen: $3 + 3 = 6$`] },
      },
      {
        typ: 'eingabe',
        frage: t`Bestimme $\lim\limits_{x \to 5} \frac{x^2 - 25}{x - 5}$.`,
        loesung: 10,
        tipp: t`$x^2 - 25 = (x - 5)(x + 5)$. Kürze und setz dann $5$ ein.`,
        erklaerung: t`Nach dem Kürzen bleibt $x + 5$, und $5 + 5 = 10$.`,
      },
      {
        typ: 'eingabe',
        frage: t`Bestimme $\lim\limits_{x \to 4} \frac{x^2 - 4x}{x - 4}$.`,
        loesung: 4,
        tipp: t`Klammere oben $x$ aus: $x^2 - 4x = x \cdot (x - 4)$.`,
        erklaerung: t`$\frac{x(x - 4)}{x - 4} = x$, und für $x \to 4$ ist das $4$.`,
      },
      {
        typ: 'info',
        titel: 'Nicht immer gibt es einen Grenzwert',
        text: t`Schau dir $f(x) = \frac{1}{x}$ bei $x = 0$ an. Kommst du von rechts, teilst du durch winzige positive Zahlen: $\frac{1}{0{,}001} = 1000$, es geht nach oben. Kommst du von links, ist die Zahl negativ: $\frac{1}{-0{,}001} = -1000$, es geht nach unten. Beide Seiten passen nicht zusammen, also gibt es hier keinen Grenzwert.`,
        grafik: { x: [-4, 4], y: [-6, 6], kurven: [{ f: nurWo((x) => 1 / x, (x) => x > 0.1) }, { f: nurWo((x) => 1 / x, (x) => x < -0.1) }] },
      },
      {
        typ: 'mc',
        frage: t`Hat $f$ an der Stelle $x = 2$ einen Grenzwert?`,
        grafik: {
          x: [-1, 5],
          y: [-1, 5],
          kurven: [{ f: nurWo((x) => x, (x) => x <= 2) }, { f: nurWo(() => 4, (x) => x > 2) }],
          punkte: [{ x: 2, y: 2, farbe: PETROL }, { x: 2, y: 4, farbe: PETROL, hohl: true }],
        },
        optionen: ['Nein, links und rechts kommen verschiedene Werte heraus', 'Ja, den Grenzwert 2', 'Ja, den Grenzwert 4', 'Ja, den Grenzwert 3, genau in der Mitte'],
        richtig: 0,
        tipp: t`Geh von links an die $2$ heran, dann von rechts. Landest du auf derselben Höhe?`,
        erklaerung: t`Von links landest du bei $2$, von rechts bei $4$. Was so ein Sprung bedeutet, kommt in der nächsten Station.`,
      },
    ],
  },

  // ───────────────────────── 2 Stetigkeit
  {
    id: 'stetigkeit',
    titel: 'Stetigkeit',
    kurz: 'Ohne Absetzen zeichnen',
    aufgaben: [
      {
        typ: 'info',
        titel: 'Stetig heißt: kein Sprung',
        text: t`Eine Funktion ist an der Stelle $x_0$ stetig, wenn der Grenzwert von links, der Grenzwert von rechts und der Funktionswert $f(x_0)$ übereinstimmen. Anschaulich: Auf einem Intervall, das ganz im Definitionsbereich liegt, kannst du den Graphen ohne Absetzen zeichnen. Achtung: Eine Polstelle gehört nicht zum Definitionsbereich und macht $f$ deshalb nicht unstetig.`,
        grafik: {
          x: [-1, 4],
          y: [-1, 4],
          kurven: [
            { f: nurWo((x) => x, (x) => x <= 2) },
            { f: nurWo(() => 3, (x) => x > 2) },
          ],
          punkte: [
            { x: 2, y: 2, farbe: PETROL },
            { x: 2, y: 3, farbe: PETROL, hohl: true },
          ],
          texte: [{ x: 2.2, y: 1.5, text: 'Sprung', farbe: ROT }],
        },
      },
      {
        typ: 'graphwahl',
        frage: 'Welche Funktion ist auf dem ganzen gezeigten Bereich definiert und stetig?',
        optionen: [
          { x: [-2, 3], y: [-1, 4], kurven: [{ f: nurWo((x) => x * x, (x) => x < 1) }, { f: nurWo((x) => x + 1, (x) => x >= 1) }], punkte: [{ x: 1, y: 2, farbe: PETROL }, { x: 1, y: 1, farbe: PETROL, hohl: true }] },
          { x: [-2, 3], y: [-1, 4], kurven: [{ f: nurWo((x) => x * x, (x) => x < 1) }, { f: nurWo((x) => 2 * x - 1, (x) => x >= 1) }] },
          { x: [-2, 3], y: [-1, 4], kurven: [{ f: nurWo((x) => x / 2 + 1, (x) => x < 1) }, { f: nurWo((x) => x / 2 + 2, (x) => x >= 1) }], punkte: [{ x: 1, y: 2.5, farbe: PETROL }, { x: 1, y: 1.5, farbe: PETROL, hohl: true }] },
        ],
        richtig: 1,
        tipp: 'Bei 1 musst du schauen: Treffen sich die beiden Teile an derselben Stelle?',
      },
      {
        typ: 'anpassen',
        frage: t`$f(x) = x^2$ für $x \le 2$ und $f(x) = a \cdot x$ für $x > 2$. Stell $a$ so ein, dass $f$ stetig ist.`,
        regler: [{ name: 'a', min: 0, max: 4, schritt: 0.5, start: 0.5 }],
        bild: ({ a }) => ({
          x: [-1, 4],
          y: [-1, 8],
          kurven: [{ f: nurWo((x) => x * x, (x) => x <= 2) }, { f: nurWo((x) => a * x, (x) => x > 2), farbe: GOLD }],
          punkte: [{ x: 2, y: 4, farbe: PETROL }, { x: 2, y: 2 * a, farbe: GOLD, hohl: true }],
        }),
        anzeige: ({ a }) => t`links: $2^2 = 4$ · rechts: $${z(a, 1)} \cdot 2 = ${z(2 * a, 1)}$`,
        pruefe: ({ a }) => nah(a, 2),
        tipp: t`Beide Teile müssen bei $x = 2$ denselben Wert haben: $2^2 = a \cdot 2$.`,
      },
      {
        typ: 'eingabe',
        lk: true,
        frage: t`$f(x) = x^2 + 1$ für $x < 1$ und $f(x) = 3x + b$ für $x \ge 1$. Für welches $b$ ist $f$ an der Stelle $1$ stetig?`,
        loesung: -1,
        tipp: t`Grenzwert von links: $1^2 + 1 = 2$. Rechts: $3 \cdot 1 + b$.`,
      },
      {
        typ: 'mc',
        lk: true,
        frage: t`Ist $f(x) = |x|$ an der Stelle $0$ stetig und differenzierbar?`,
        optionen: ['stetig, aber nicht differenzierbar', 'stetig und differenzierbar', 'weder noch', 'differenzierbar, aber nicht stetig'],
        richtig: 0,
        tipp: 'Kein Sprung, aber ein Knick: Links ist die Steigung −1, rechts +1.',
      },
    ],
  },

  // ───────────────────────── 3 Änderungsraten
  {
    id: 'aenderungsraten',
    kapitel: 'Die Ableitung',
    titel: 'Änderungsraten',
    kurz: 'Sekante wird Tangente',
    aufgaben: [
      {
        typ: 'info',
        titel: 'Mittlere Änderungsrate',
        text: t`Zwischen $a$ und $b$ ändert sich $f$ im Mittel um $\frac{f(b) - f(a)}{b - a}$ pro Einheit. Das ist die Steigung der Sekante durch beide Punkte (Differenzenquotient).`,
        grafik: {
          x: [-1, 4],
          y: [-1, 10],
          kurven: [{ f: (x) => x * x }],
          linien: [{ x1: 0.5, y1: -1, x2: 3.25, y2: 10, farbe: GOLD }],
          punkte: [{ x: 1, y: 1, label: 'A(1 | 1)' }, { x: 3, y: 9, label: 'B(3 | 9)' }],
        },
      },
      {
        typ: 'eingabe',
        frage: t`Berechne die mittlere Änderungsrate von $f(x) = x^2$ auf $[1;\,3]$.`,
        loesung: 4,
        tipp: t`$\frac{f(3) - f(1)}{3 - 1} = \frac{9 - 1}{2}$`,
      },
      {
        typ: 'sekante',
        frage: t`Schieb den zweiten Punkt an $x_0 = 1$ heran. Welcher Steigung nähert sich die Sekante von $f(x) = x^2$?`,
        f: (x) => x * x,
        x0: 1,
        grenzwert: 2,
        tipp: t`Je kleiner $h$, desto näher kommt die Sekantensteigung der Tangentensteigung.`,
      },
      {
        typ: 'info',
        titel: 'Lokale Änderungsrate',
        text: t`Lässt man den Abstand $h$ gegen $0$ gehen, wird aus der Sekante die Tangente. Ihre Steigung heißt Ableitung: $f'(x_0) = \lim\limits_{h \to 0} \frac{f(x_0 + h) - f(x_0)}{h}$ (Differentialquotient).`,
      },
      {
        typ: 'eingabe',
        frage: t`In einen Tank fließt Wasser, das Volumen ist $V(t) = 0{,}5t^2 + 2t$ (in Litern, $t$ in Minuten). Wie viele Liter pro Minute fließen im Mittel zwischen $t = 0$ und $t = 4$?`,
        loesung: 4,
        tipp: t`$V(4) = 8 + 8 = 16$ und $V(0) = 0$. Teile durch $4$.`,
      },
      {
        typ: 'mc',
        frage: t`Was gibt $V'(4)$ in dieser Situation an?`,
        optionen: ['die Zuflussrate genau zur Minute 4', 'das Volumen nach 4 Minuten', 'die mittlere Zuflussrate der ersten 4 Minuten', 'die Zeit, bis der Tank voll ist'],
        richtig: 0,
        tipp: 'Die Ableitung ist eine momentane Änderungsrate.',
      },
      {
        typ: 'info',
        lk: true,
        titel: 'Lineare Näherung',
        text: t`In der Nähe von $x_0$ ist die Tangente eine gute Näherung: $f(x) \approx f(x_0) + f'(x_0)\,(x - x_0)$.`,
        grafik: { x: [0, 8], y: [0, 3.5], kurven: [{ f: (x) => Math.sqrt(Math.max(x, 0)), label: '√x' }], linien: [tangente(Math.sqrt, 4, 0.5, 8)], punkte: [{ x: 4, y: 2, farbe: GOLD }] },
      },
      {
        typ: 'eingabe',
        lk: true,
        frage: t`Nähere $\sqrt{4{,}1}$ mit der Tangente von $f(x) = \sqrt{x}$ an der Stelle $x_0 = 4$. ($f'(4) = \frac{1}{4}$)`,
        loesung: 2.025,
        toleranz: 0.0005,
        tipp: t`$f(4{,}1) \approx 2 + \frac{1}{4} \cdot 0{,}1$`,
      },
    ],
  },

  // ───────────────────────── 4 Ableitung nach Definition
  {
    id: 'ableitung-definition',
    titel: 'Ableitung nach Definition',
    kurz: 'Die h-Methode',
    aufgaben: [
      {
        typ: 'info',
        titel: t`Die h-Methode für $f(x) = x^2$`,
        text: t`$\frac{(x+h)^2 - x^2}{h} = \frac{x^2 + 2xh + h^2 - x^2}{h} = \frac{2xh + h^2}{h} = 2x + h$. Für $h \to 0$ bleibt $f'(x) = 2x$.`,
      },
      {
        typ: 'mc',
        frage: t`Welcher Schritt kommt bei $\frac{2xh + h^2}{h}$ als Nächstes?`,
        optionen: ['$h$ ausklammern und kürzen', '$h = 0$ einsetzen', 'mit $h$ multiplizieren', 'die Klammer quadrieren'],
        richtig: 0,
        tipp: t`Direkt $h = 0$ einsetzen ergibt $\frac{0}{0}$. Erst kürzen.`,
      },
      {
        typ: 'eingabe',
        frage: t`Bestimme mit der h-Methode die Ableitung von $f(x) = x^2$ an der Stelle $x_0 = 3$.`,
        loesung: 6,
        tipp: t`$f'(x) = 2x$.`,
      },
      {
        typ: 'mc',
        frage: t`Für $f(x) = 3x^2$ ergibt der Differenzenquotient $\frac{f(x+h) - f(x)}{h} = 6x + 3h$. Was ist $f'(x)$?`,
        optionen: ['$6x$', '$6x + 3h$', '$3h$', '$6$'],
        richtig: 0,
        tipp: t`Lass $h$ gegen $0$ gehen.`,
      },
      {
        typ: 'entdecken',
        lk: true,
        titel: t`Die Ableitung von $2^x$`,
        text: t`Nach Definition ist $(2^x)' = 2^x \cdot \lim\limits_{h \to 0} \frac{2^h - 1}{h}$. Mach $h$ klein und beobachte den Faktor.`,
        regler: [{ name: 'h', min: 0.01, max: 1, schritt: 0.01, start: 1 }],
        bild: ({ h }) => ({ x: [0, 1], y: [0, 1.2], kurven: [{ f: (v) => (2 ** v - 1) / v, farbe: grau }], punkte: [{ x: h, y: (2 ** h - 1) / h, farbe: GOLD, r: 7 }] }),
        anzeige: ({ h }) => t`$\frac{2^{${z(h)}} - 1}{${z(h)}} = ${z((2 ** h - 1) / h, 4)}$`,
        merke: t`Der Faktor geht gegen $\ln 2 \approx 0{,}693$. Allgemein: $(a^x)' = \ln a \cdot a^x$, und nur für $a = e$ ist der Faktor genau $1$.`,
      },
      {
        typ: 'eingabe',
        lk: true,
        frage: t`Berechne $f'(0)$ für $f(x) = 3^x$ auf zwei Nachkommastellen.`,
        loesung: 1.0986,
        toleranz: 0.006,
        tipp: t`$f'(x) = \ln 3 \cdot 3^x$, und $3^0 = 1$.`,
      },
    ],
  },

  // ───────────────────────── 5 Ableitungsregeln
  {
    id: 'ableitungsregeln',
    titel: 'Ableitungsregeln',
    kurz: 'Hilfsmittelfrei ableiten',
    aufgaben: [
      {
        typ: 'info',
        titel: 'Die Grundregeln',
        text: t`Potenzregel: $(x^n)' = n\,x^{n-1}$, auch für Brüche als Exponent. Faktoren bleiben stehen, Summen leitest du einzeln ab. Dazu: $(e^x)' = e^x$, $(\ln x)' = \frac{1}{x}$, $(\sin x)' = \cos x$, $(\cos x)' = -\sin x$.`,
      },
      { typ: 'mc', frage: t`$f(x) = 4x^3 - 5x + 7$. Was ist $f'(x)$?`, optionen: ['$12x^2 - 5$', '$12x^2 - 5x$', '$4x^2 - 5$', '$12x^3 - 5$'], richtig: 0, tipp: t`Die Konstante $7$ fällt weg, aus $-5x$ wird $-5$.` },
      { typ: 'eingabe', frage: t`$f(x) = \sqrt{x} = x^{\frac{1}{2}}$. Berechne $f'(4)$.`, loesung: 0.25, tipp: t`$f'(x) = \frac{1}{2}x^{-\frac{1}{2}} = \frac{1}{2\sqrt{x}}$` },
      { typ: 'mc', frage: t`$f(x) = \frac{2}{x} = 2x^{-1}$. Was ist $f'(x)$?`, optionen: ['$-\\frac{2}{x^2}$', '$\\frac{2}{x^2}$', '$-\\frac{1}{x^2}$', '$2\\ln x$'], richtig: 0, tipp: t`$(x^{-1})' = -1 \cdot x^{-2}$` },
      {
        typ: 'info',
        titel: 'Ketten- und Produktregel',
        text: t`Kettenregel: $\big(u(v(x))\big)' = u'(v(x)) \cdot v'(x)$, also äußere mal innere Ableitung. Produktregel: $(u \cdot v)' = u'v + uv'$.`,
      },
      { typ: 'mc', frage: t`$f(x) = e^{3x}$. Was ist $f'(x)$?`, optionen: ['$3e^{3x}$', '$e^{3x}$', '$3xe^{3x-1}$', '$e^3$'], richtig: 0, tipp: t`Innere Funktion $3x$, innere Ableitung $3$.` },
      { typ: 'mc', frage: t`$f(x) = \sin(2x)$. Was ist $f'(x)$?`, optionen: ['$2\\cos(2x)$', '$\\cos(2x)$', '$-2\\cos(2x)$', '$2\\sin(2x)$'], richtig: 0, tipp: 'Äußere Ableitung cos, innere Ableitung 2.' },
      { typ: 'eingabe', frage: t`$f(x) = (2x + 1)^3$. Berechne $f'(0)$.`, loesung: 6, tipp: t`$f'(x) = 3(2x+1)^2 \cdot 2$` },
      { typ: 'mc', frage: t`$f(x) = x \cdot e^x$. Was ist $f'(x)$?`, optionen: ['$(1 + x)\\,e^x$', '$e^x$', '$x\\,e^x$', '$x\\,e^{x-1}$'], richtig: 0, tipp: t`$u = x$, $v = e^x$: $1 \cdot e^x + x \cdot e^x$.` },
      { typ: 'eingabe', frage: t`$f(x) = x^2 \cdot \ln x$. Berechne $f'(1)$.`, loesung: 1, tipp: t`$f'(x) = 2x \ln x + x^2 \cdot \frac{1}{x}$, und $\ln 1 = 0$.` },
      { typ: 'eingabe', lk: true, frage: t`$f(x) = \ln(x^2 + 1)$. Berechne $f'(1)$.`, loesung: 1, tipp: t`$f'(x) = \frac{1}{x^2 + 1} \cdot 2x$` },
    ],
  },

  // ───────────────────────── 6 Ableitung rückwärts
  {
    id: 'ableitung-rueckwaerts',
    titel: 'Ableitung rückwärts',
    kurz: 'Von f′ zurück zu f',
    aufgaben: [
      {
        typ: 'info',
        titel: 'Rückwärts denken',
        text: t`Gesucht ist eine Funktion $F$ mit $F'(x) = f(x)$. Bei Potenzen: Exponent um $1$ erhöhen und durch den neuen Exponenten teilen. Eine Konstante $+\,c$ darf immer dazukommen, weil sie beim Ableiten wegfällt.`,
      },
      { typ: 'mc', frage: t`Welche Funktion hat die Ableitung $f(x) = 3x^2$?`, optionen: ['$x^3$', '$6x$', '$3x^3$', '$x^2$'], richtig: 0, tipp: t`Leite die Vorschläge ab.` },
      { typ: 'mc', frage: t`Welche Funktion hat die Ableitung $f(x) = x^4$?`, optionen: ['$\\frac{1}{5}x^5$', '$5x^5$', '$4x^3$', '$x^5$'], richtig: 0, tipp: t`$\left(\frac{1}{5}x^5\right)' = x^4$` },
      { typ: 'eingabe', frage: t`$F'(x) = 6x$ und $F(0) = 2$. Berechne $F(1)$.`, loesung: 5, tipp: t`$F(x) = 3x^2 + c$, und $F(0) = 2$ liefert $c = 2$.` },
      {
        typ: 'graphwahl',
        frage: t`Gegeben ist der Graph von $f'$. Welcher Graph könnte zu $f$ gehören?`,
        grafik: { x: [-3, 3], y: [-3, 3], kurven: [{ f: (x) => 2 * x, farbe: GOLD, label: "f'" }] },
        optionen: [
          { x: [-3, 3], y: [-3, 5], kurven: [{ f: (x) => x * x - 1 }] },
          { x: [-3, 3], y: [-3, 5], kurven: [{ f: (x) => -x * x + 2 }] },
          { x: [-3, 3], y: [-3, 5], kurven: [{ f: () => 2 }] },
        ],
        richtig: 0,
        tipp: t`$f'$ ist links negativ, rechts positiv: $f$ fällt erst und steigt dann.`,
      },
    ],
  },

  // ───────────────────────── 7 Funktionsuntersuchung
  {
    id: 'funktionsuntersuchung',
    kapitel: 'Graphen untersuchen',
    titel: 'Funktionsuntersuchung',
    kurz: 'Nullstellen, Extrema, Wendepunkte',
    aufgaben: [
      {
        typ: 'info',
        titel: 'Der Fahrplan',
        text: t`Definitionsbereich, Symmetrie, Nullstellen ($f(x) = 0$), Extrempunkte ($f'(x) = 0$ und Vorzeichenwechsel von $f'$ oder $f''(x) \neq 0$), Wendepunkte ($f''(x) = 0$ und Vorzeichenwechsel von $f''$), Verhalten an den Rändern. Beispiel: $f(x) = x^3 - 3x$.`,
        grafik: { x: [-2.5, 2.5], y: [-3, 3], kurven: [{ f: kub, label: 'f' }] },
      },
      {
        typ: 'entdecken',
        titel: 'Steigung am Graphen',
        text: t`Fahr mit $x$ über den Graphen. Wo ist die Tangente waagerecht?`,
        regler: [{ name: 'x', min: -2.2, max: 2.2, schritt: 0.1, start: -2 }],
        bild: ({ x }) => ({ x: [-2.5, 2.5], y: [-3, 3], kurven: [{ f: kub }], linien: [tangente(kub, x, x - 1, x + 1, Math.abs(kubS(x)) < 0.1 ? GRUEN : GOLD)], punkte: [{ x, y: kub(x), farbe: GOLD }] }),
        anzeige: ({ x }) => t`$f'(${z(x, 1)}) = ${z(kubS(x))}$`,
        merke: t`An Hoch- und Tiefpunkten ist $f'(x) = 0$. Bei $x^3 - 3x$: $3x^2 - 3 = 0$, also $x = -1$ und $x = 1$.`,
      },
      {
        typ: 'rezept',
        titel: 'Extrempunkte bestimmen',
        wann: 'Wenn in der Aufgabe steht: „Bestimme die Extrempunkte“ oder „Hoch- und Tiefpunkte“.',
        schritte: [
          t`Erste und zweite Ableitung bilden: $f'(x)$ und $f''(x)$.`,
          t`Notwendige Bedingung: $f'(x) = 0$ setzen und nach $x$ auflösen.`,
          t`Hinreichende Bedingung: jede Lösung in $f''$ einsetzen. $f'' < 0$: Hochpunkt, $f'' > 0$: Tiefpunkt.`,
          t`Den $x$-Wert in die Ausgangsfunktion $f$ einsetzen: Das ist der $y$-Wert.`,
          'Punkt aufschreiben.',
        ],
        beispiel: {
          aufgabe: t`Bestimme die Extrempunkte von $f(x) = x^3 - 6x^2 + 9x$.`,
          loesung: [
            t`$f'(x) = 3x^2 - 12x + 9$ und $f''(x) = 6x - 12$`,
            t`$3x^2 - 12x + 9 = 0$, also $x_1 = 1$ und $x_2 = 3$`,
            t`$f''(1) = -6 < 0$: Hochpunkt. $f''(3) = 6 > 0$: Tiefpunkt.`,
            t`$f(1) = 4$ und $f(3) = 0$`,
            t`$H(1 \mid 4)$ und $T(3 \mid 0)$`,
          ],
        },
      },
      {
        typ: 'zuordnung',
        frage: t`Vorzeichen von $f'(x) = 3x^2 - 3$ und Verlauf von $f$:`,
        zeilen: [
          { label: t`$x < -1$`, optionen: ['steigt', 'fällt'], richtig: 0 },
          { label: t`$-1 < x < 1$`, optionen: ['steigt', 'fällt'], richtig: 1 },
          { label: t`$x > 1$`, optionen: ['steigt', 'fällt'], richtig: 0 },
        ],
        tipp: t`Setz Testwerte ein, z. B. $f'(-2) = 9$, $f'(0) = -3$, $f'(2) = 9$.`,
      },
      { typ: 'eingabe', frage: t`Berechne den $y$-Wert des Hochpunkts von $f(x) = x^3 - 3x$.`, loesung: 2, tipp: t`Der Hochpunkt liegt bei $x = -1$: $(-1)^3 - 3 \cdot (-1)$.` },
      { typ: 'eingabe', frage: t`Berechne die positive Nullstelle von $f(x) = x^3 - 3x$ (zwei Nachkommastellen).`, loesung: Math.sqrt(3), toleranz: 0.006, tipp: t`$x(x^2 - 3) = 0$, also $x^2 = 3$.` },
      { typ: 'mc', frage: t`Welche Symmetrie hat der Graph von $f(x) = x^3 - 3x$?`, optionen: ['punktsymmetrisch zum Ursprung', 'achsensymmetrisch zur y-Achse', 'keine einfache Symmetrie'], richtig: 0, tipp: t`Nur ungerade Exponenten: $f(-x) = -f(x)$.` },
      { typ: 'eingabe', frage: t`Wendestelle: $f''(x) = 6x$. Für welches $x$ hat $f$ einen Wendepunkt?`, loesung: 0, tipp: t`$f''(x) = 0$ und $f''$ wechselt dort das Vorzeichen.` },
      {
        typ: 'info',
        titel: 'Polstellen und Asymptoten',
        text: t`Bei $f(x) = \frac{2x}{x - 1}$ wird der Nenner bei $x = 1$ null: senkrechte Asymptote (Polstelle). Für $x \to \pm\infty$ geht $f(x) \to 2$: waagerechte Asymptote $y = 2$.`,
        grafik: {
          x: [-4, 6],
          y: [-4, 8],
          kurven: [{ f: nurWo((x) => (2 * x) / (x - 1), (x) => Math.abs(x - 1) > 0.18) }],
          linien: [
            { x1: 1, y1: -4, x2: 1, y2: 8, farbe: ROT, gestrichelt: true },
            { x1: -4, y1: 2, x2: 6, y2: 2, farbe: GOLD, gestrichelt: true },
          ],
        },
      },
      { typ: 'eingabe', frage: t`Gib die Polstelle von $f(x) = \frac{x + 3}{x + 2}$ an.`, loesung: -2, tipp: t`Wo wird der Nenner null (und der Zähler nicht)?` },
      { typ: 'mc', lk: true, frage: t`Welche Asymptote hat $f(x) = \frac{x^2 + 1}{x}$ für $x \to \infty$?`, optionen: ['$y = x$', '$y = 1$', '$y = 0$', 'keine'], richtig: 0, tipp: t`$\frac{x^2 + 1}{x} = x + \frac{1}{x}$: schiefe Asymptote.` },
    ],
  },

  // ───────────────────────── 8 Von f zu f′
  {
    id: 'f-und-fstrich',
    titel: 'Von f zu f′',
    kurz: 'Graphen der Ableitung skizzieren',
    aufgaben: [
      {
        typ: 'info',
        titel: 'Was du am Graphen von f ablesen kannst',
        text: t`Steigt $f$, ist $f'$ positiv. Fällt $f$, ist $f'$ negativ. Hoch- und Tiefpunkte von $f$ sind Nullstellen von $f'$. Wendepunkte von $f$ sind Extrempunkte von $f'$.`,
        grafik: [
          { x: [-2.5, 2.5], y: [-3, 3], kurven: [{ f: kub, label: 'f' }], punkte: [{ x: -1, y: 2, farbe: GOLD }, { x: 1, y: -2, farbe: GOLD }] },
          { x: [-2.5, 2.5], y: [-4, 6], kurven: [{ f: kubS, farbe: GOLD, label: "f'" }], punkte: [{ x: -1, y: 0, farbe: GOLD }, { x: 1, y: 0, farbe: GOLD }] },
        ],
      },
      {
        typ: 'graphwahl',
        frage: t`Welcher Graph gehört zur Ableitung $f'$?`,
        grafik: { x: [-3, 3], y: [-3, 3], kurven: [{ f: (x) => -(x * x) / 2 + 2, label: 'f' }] },
        optionen: [
          { x: [-3, 3], y: [-3, 3], kurven: [{ f: (x) => -x, farbe: GOLD }] },
          { x: [-3, 3], y: [-3, 3], kurven: [{ f: (x) => x, farbe: GOLD }] },
          { x: [-3, 3], y: [-3, 3], kurven: [{ f: (x) => -(x * x), farbe: GOLD }] },
        ],
        richtig: 0,
        tipp: t`Links vom Hochpunkt steigt $f$ (also $f' > 0$), rechts fällt $f$.`,
      },
      {
        typ: 'mc',
        frage: t`$f'$ hat bei $x = 2$ eine Nullstelle und wechselt dort von $+$ nach $-$. Was hat $f$ bei $x = 2$?`,
        optionen: ['einen Hochpunkt', 'einen Tiefpunkt', 'einen Wendepunkt', 'eine Nullstelle'],
        richtig: 0,
        tipp: 'Erst steigt f, dann fällt f.',
      },
      {
        typ: 'mc',
        frage: t`Der Graph von $f'$ hat bei $x = 1$ einen Tiefpunkt. Was folgt für $f$?`,
        optionen: ['Wendepunkt bei x = 1', 'Tiefpunkt bei x = 1', 'Nullstelle bei x = 1', 'nichts'],
        richtig: 0,
        tipp: t`Extrema von $f'$ sind Stellen größter oder kleinster Steigung von $f$.`,
      },
      {
        typ: 'graphwahl',
        frage: t`Hier siehst du $f'$. Welcher Graph ist $f$?`,
        grafik: { x: [-3, 3], y: [-4, 6], kurven: [{ f: (x) => x * x - 1, farbe: GOLD, label: "f'" }] },
        optionen: [
          { x: [-3, 3], y: [-3, 3], kurven: [{ f: (x) => -(x ** 3) / 3 + x }] },
          { x: [-3, 3], y: [-3, 3], kurven: [{ f: (x) => x ** 3 / 3 - x }] },
          { x: [-3, 3], y: [-3, 3], kurven: [{ f: (x) => x * x - 1 }] },
        ],
        richtig: 1,
        tipp: t`$f'$ ist für $|x| > 1$ positiv: Dort steigt $f$. Dazwischen fällt $f$.`,
      },
    ],
  },

  // ───────────────────────── 9 Steckbriefaufgaben
  {
    id: 'steckbrief',
    kapitel: 'Anwenden',
    titel: 'Steckbriefaufgaben',
    kurz: 'Funktion aus Bedingungen',
    aufgaben: [
      {
        typ: 'info',
        titel: 'Eigenschaften in Gleichungen übersetzen',
        text: t`Punkt $P(2 \mid 5)$ auf dem Graphen: $f(2) = 5$. Extremstelle bei $x = 1$: $f'(1) = 0$. Wendestelle bei $x = 0$: $f''(0) = 0$. So viele Bedingungen wie Unbekannte, dann das Gleichungssystem lösen.`,
      },
      {
        typ: 'zuordnung',
        frage: 'Welche Gleichung gehört zu welcher Eigenschaft?',
        zeilen: [
          { label: 'geht durch den Ursprung', optionen: ["f(0) = 0", "f'(0) = 0", "f''(0) = 0"], richtig: 0 },
          { label: 'Tiefpunkt bei x = 3', optionen: ["f(3) = 0", "f'(3) = 0", "f''(3) = 0"], richtig: 1 },
          { label: 'Wendestelle bei x = 1', optionen: ["f(1) = 0", "f'(1) = 0", "f''(1) = 0"], richtig: 2 },
        ],
        tipp: 'Punkt: f. Waagerechte Tangente: f′. Krümmungswechsel: f″.',
      },
      {
        typ: 'eingabe',
        frage: t`$f(x) = ax^2 + bx + c$ mit $f(0) = 1$, $f(1) = 0$ und $f'(1) = 0$. Bestimme $a$.`,
        loesung: 1,
        tipp: t`$c = 1$, $a + b + 1 = 0$ und $2a + b = 0$. Zieh die Gleichungen voneinander ab.`,
      },
      {
        typ: 'eingabe',
        frage: t`Der Graph von $f(x) = ax^3 + bx$ hat den Hochpunkt $H(1 \mid 2)$. Bestimme $b$.`,
        loesung: 3,
        tipp: t`$f(1) = a + b = 2$ und $f'(1) = 3a + b = 0$.`,
      },
      {
        typ: 'anpassen',
        frage: t`Stell $a$ und $b$ so ein, dass $f(x) = ax^3 + bx$ den Hochpunkt $H(1 \mid 2)$ hat.`,
        regler: [
          { name: 'a', min: -2, max: 2, schritt: 0.5, start: 0.5 },
          { name: 'b', min: -4, max: 4, schritt: 0.5, start: 0 },
        ],
        bild: ({ a, b }) => ({ x: [-2.5, 2.5], y: [-4, 4], kurven: [{ f: (x) => a * x ** 3 + b * x }], punkte: [{ x: 1, y: 2, farbe: GOLD, label: 'H' }] }),
        anzeige: ({ a, b }) => t`$f(1) = ${z(a + b, 1)}$ · $f'(1) = ${z(3 * a + b, 1)}$`,
        pruefe: ({ a, b }) => nah(a, -1) && nah(b, 3),
        tipp: t`Beide Anzeigen müssen stimmen: $f(1) = 2$ und $f'(1) = 0$.`,
      },
    ],
  },

  // ───────────────────────── 10 Extremwertprobleme
  {
    id: 'extremwert',
    titel: 'Extremwertprobleme',
    kurz: 'Das Beste herausholen',
    aufgaben: [
      {
        typ: 'info',
        titel: 'So gehst du vor',
        text: t`1. Zielgröße aufschreiben (z. B. Fläche). 2. Nebenbedingung nutzen, bis nur noch eine Variable übrig ist. 3. Definitionsbereich festlegen. 4. Ableiten, $= 0$ setzen, prüfen (auch die Ränder).`,
      },
      {
        typ: 'entdecken',
        titel: 'Rechteck unter einer Parabel',
        text: t`Ein Rechteck steht auf der $x$-Achse, die oberen Ecken liegen auf $y = 4 - x^2$. Seine Fläche ist $A(u) = 2u\,(4 - u^2)$. Such die größte Fläche.`,
        regler: [{ name: 'u', min: 0.1, max: 1.9, schritt: 0.05, start: 0.5 }],
        bild: ({ u }) => ({
          x: [-2.5, 2.5],
          y: [-0.5, 4.5],
          kurven: [{ f: (x) => 4 - x * x }],
          rechtecke: [{ x1: -u, y1: 0, x2: u, y2: 4 - u * u, farbe: GOLD }],
        }),
        anzeige: ({ u }) => t`$A(${z(u)}) = ${z(2 * u * (4 - u * u))}$`,
        merke: t`$A'(u) = 8 - 6u^2 = 0$ ergibt $u = \sqrt{\frac{4}{3}} \approx 1{,}15$ und $A \approx 6{,}16$.`,
      },
      {
        typ: 'anpassen',
        frage: 'Stell u so ein, dass die Fläche maximal ist (auf zwei Nachkommastellen genau).',
        regler: [{ name: 'u', min: 0.1, max: 1.9, schritt: 0.01, start: 0.5 }],
        bild: ({ u }) => ({ x: [-2.5, 2.5], y: [-0.5, 4.5], kurven: [{ f: (x) => 4 - x * x }], rechtecke: [{ x1: -u, y1: 0, x2: u, y2: 4 - u * u, farbe: GOLD }] }),
        anzeige: ({ u }) => t`$A(${z(u)}) = ${z(2 * u * (4 - u * u), 3)}$`,
        pruefe: ({ u }) => Math.abs(u - Math.sqrt(4 / 3)) < 0.0055,
        tipp: t`$A'(u) = 8 - 6u^2$ muss null sein.`,
      },
      {
        typ: 'eingabe',
        frage: t`Mit $40$ m Zaun soll an einer Mauer ein rechteckiges Beet eingezäunt werden (die Mauer ist die vierte Seite). Wie groß ist die maximale Fläche in m²?`,
        loesung: 200,
        tipp: t`Zwei Seiten $x$, eine Seite $40 - 2x$: $A(x) = x(40 - 2x)$, $A'(x) = 40 - 4x$.`,
      },
      {
        typ: 'eingabe',
        frage: t`Eine oben offene Schachtel entsteht aus einem $12 \times 12$ cm Karton, indem an den Ecken Quadrate mit Seite $x$ ausgeschnitten werden. Für welches $x$ (in cm) ist das Volumen maximal?`,
        loesung: 2,
        tipp: t`$V(x) = x(12 - 2x)^2$. $V'(x) = (12 - 2x)(12 - 6x)$, und $x = 6$ scheidet aus.`,
      },
    ],
  },

  // ───────────────────────── 11 Regression
  {
    id: 'regression',
    titel: 'Regression',
    kurz: 'Modelle zu Messwerten (mit CAS)',
    aufgaben: [
      {
        typ: 'info',
        titel: 'Ein Modell zu Messwerten',
        text: t`Liegen Messpunkte vor, wählst du einen passenden Funktionstyp und lässt das CAS die Parameter bestimmen. Wichtig ist die Wahl des Typs: linear, quadratisch, exponentiell, … und danach die Prüfung, ob das Modell sinnvoll ist.`,
        grafik: {
          x: [0, 5],
          y: [0, 17],
          punkte: [
            { x: 0, y: 1.1, farbe: PETROL },
            { x: 1, y: 1.9, farbe: PETROL },
            { x: 2, y: 4.2, farbe: PETROL },
            { x: 3, y: 7.8, farbe: PETROL },
            { x: 4, y: 16, farbe: PETROL },
          ],
          kurven: [{ f: (x) => 2 ** x, farbe: GOLD, gestrichelt: true }],
        },
      },
      {
        typ: 'mc',
        frage: 'Die Bakterienzahl verdoppelt sich in gleichen Zeitabständen. Welches Modell passt?',
        optionen: ['exponentiell', 'linear', 'quadratisch', 'Sinus'],
        richtig: 0,
        tipp: 'Gleicher Faktor pro Zeitschritt: Wachstum mit fester Rate.',
      },
      {
        typ: 'eingabe',
        frage: t`Die Messwerte $(0 \mid 2)$, $(1 \mid 6)$, $(2 \mid 18)$ passen genau zu $f(x) = a \cdot b^x$. Bestimme $b$.`,
        loesung: 3,
        tipp: t`$f(0) = a = 2$. Von Schritt zu Schritt wird mit demselben Faktor multipliziert.`,
      },
      {
        typ: 'mc',
        frage: 'Die Temperatur einer Stadt über ein Jahr hinweg soll modelliert werden. Welcher Typ passt am besten?',
        optionen: ['Sinusfunktion', 'Exponentialfunktion', 'lineare Funktion', 'Potenzfunktion'],
        richtig: 0,
        tipp: 'Der Verlauf wiederholt sich jedes Jahr.',
      },
    ],
  },
];


