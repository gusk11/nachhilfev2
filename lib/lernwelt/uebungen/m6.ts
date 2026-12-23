import type { Uebung } from './typen';

// Übungen Integralrechnung im Prüfungsformat, eigene Texte. Zahlen in lernwelt/pruefung/m6.md nachgerechnet.
const t = String.raw;
const P = '#2f6f84';
const G = '#d69a35';

export const UEBUNGEN_M6: Uebung[] = [
  {
    id: 'm6-u01',
    pfad: 'm6',
    thema: 'hauptsatz',
    hilfsmittel: 'ohne',
    stufe: 1,
    titel: 'Integrale ohne Hilfsmittel',
    text: 'Berechne ohne Taschenrechner.',
    teile: [
      {
        frage: t`Berechne $\int_1^2 (4x^3 - 2x)\,\mathrm dx$.`,
        punkte: ['Stammfunktion richtig', 'Wert richtig'],
        schritte: [{ titel: 'Stammfunktion', text: t`$F(x) = x^4 - x^2$` }, { titel: 'Grenzen einsetzen', text: t`$F(2) - F(1) = 12 - 0$` }],
        ergebnis: '$12$',
      },
      {
        frage: t`Berechne $\int_1^4 6\sqrt{x}\,\mathrm dx$.`,
        punkte: ['Wurzel als Potenz geschrieben', 'Stammfunktion richtig', 'Wert richtig'],
        schritte: [{ titel: 'Als Potenz schreiben', text: t`$6\sqrt{x} = 6x^{\frac12}$` }, { titel: 'Stammfunktion', text: t`$F(x) = 4x^{\frac32}$` }, { titel: 'Grenzen einsetzen', text: t`$F(4) - F(1) = 4 \cdot 8 - 4$` }],
        ergebnis: '$28$',
      },
      {
        frage: t`Bestimme $k > 0$ so, dass $\int_0^k (2x + 1)\,\mathrm dx = 6$ gilt.`,
        punkte: ['Integral in Abhängigkeit von $k$', 'Gleichung gelöst', 'Negative Lösung ausgeschlossen'],
        schritte: [{ titel: 'Integral mit k', text: t`$\big[x^2 + x\big]_0^k = k^2 + k$` }, { titel: 'Gleichung', text: t`$k^2 + k - 6 = 0$ hat die Lösungen $2$ und $-3$.` }],
        ergebnis: '$k = 2$, denn $k$ soll positiv sein.',
      },
    ],
  },
  {
    id: 'm6-u02',
    pfad: 'm6',
    thema: 'hauptsatz',
    hilfsmittel: 'mit',
    stufe: 2,
    titel: 'Rückhaltebecken',
    text: t`Nach starkem Regen fließt Wasser in ein Rückhaltebecken. Die Rate wird für $0 \le t \le 6$ durch $r(t) = -3t^2 + 12t + 15$ beschrieben ($t$ in Stunden seit Beginn der Messung, $r(t)$ in m³ pro Stunde). Zu Beginn sind $40$ m³ Wasser im Becken.`,
    grafik: { x: [-0.5, 7], y: [-28, 32], kurven: [{ f: (x) => (x < 0 || x > 6 ? NaN : -3 * x * x + 12 * x + 15), farbe: P, label: 'r', labelX: 3.6 }], achseX: 't in h', achseY: 'm³/h' },
    teile: [
      {
        frage: 'Bestimme, wann die Zuflussrate am größten ist, und gib sie an.',
        punkte: ['Ableitung gleich null gesetzt', 'Maximum begründet', 'Zeitpunkt und Rate mit Einheit'],
        schritte: [{ titel: 'Ableitung', text: t`$r'(t) = -6t + 12 = 0$ gilt für $t = 2$.` }, { titel: 'Maximum', text: t`$r''(t) = -6 < 0$` }, { titel: 'Wert', text: t`$r(2) = -12 + 24 + 15 = 27$` }],
        ergebnis: 'Nach $2$ Stunden ist die Rate mit $27$ m³ pro Stunde am größten.',
      },
      {
        frage: 'Begründe, dass zum Zeitpunkt $t = 5$ am meisten Wasser im Becken ist, und berechne die Wassermenge.',
        punkte: ['Nullstelle $t = 5$', 'Vorzeichenwechsel gedeutet', 'Integral angesetzt', 'Anfangsbestand addiert', 'Antwort mit Einheit'],
        schritte: [
          { titel: 'Nullstelle der Rate', text: t`$-3t^2 + 12t + 15 = -3(t - 5)(t + 1)$, im Intervall ist nur $t = 5$ Nullstelle.` },
          { titel: 'Deuten', text: 'Vorher ist die Rate positiv, es kommt Wasser dazu. Danach ist sie negativ, es fließt Wasser ab.' },
          { titel: 'Menge', text: t`$40 + \int_0^5 r(t)\,\mathrm dt = 40 + \big[-t^3 + 6t^2 + 15t\big]_0^5 = 40 + 100$` },
        ],
        ergebnis: 'Bis $t = 5$ fließt nur Wasser zu, danach fließt es ab. Nach $5$ Stunden sind $140$ m³ im Becken, mehr als zu jedem anderen Zeitpunkt.',
      },
      {
        frage: t`Berechne $\int_5^6 r(t)\,\mathrm dt$ und deute das Ergebnis im Sachzusammenhang.`,
        punkte: ['Wert richtig', 'Vorzeichen als Abfluss gedeutet', 'Zeitraum und Einheit genannt'],
        schritte: [{ titel: 'Rechnung', text: t`$\big[-t^3 + 6t^2 + 15t\big]_5^6 = 90 - 100$` }],
        ergebnis: '$-10$. In der sechsten Stunde nimmt die Wassermenge im Becken um $10$ m³ ab.',
      },
    ],
  },
  {
    id: 'm6-u03',
    pfad: 'm6',
    thema: 'flacheninhalte',
    hilfsmittel: 'mit',
    stufe: 3,
    titel: 'Blumenbeet',
    text: t`Ein Beet wird vom Graphen der Funktion $f(x) = 4x - x^2$ und der $x$-Achse begrenzt (Angaben in Metern). Ein gerader Weg entlang des Graphen von $g(x) = x$ teilt es in zwei Teile. Die Breite des Weges wird vernachlässigt.`,
    grafik: { x: [-0.5, 5], y: [-0.5, 5], kurven: [{ f: (x) => (x < 0 || x > 4 ? NaN : 4 * x - x * x), farbe: P, label: 'f', labelX: 1.2 }, { f: (x) => (x < 0 || x > 3 ? NaN : x), farbe: G, label: 'g', labelX: 1.6 }] },
    teile: [
      {
        frage: 'Berechne den Flächeninhalt des ganzen Beets.',
        punkte: ['Nullstellen', 'Stammfunktion', 'Wert mit Einheit'],
        schritte: [{ titel: 'Nullstellen', text: t`$x(4 - x) = 0$ gilt für $0$ und $4$.` }, { titel: 'Integral', text: t`$\big[2x^2 - \frac13 x^3\big]_0^4 = 32 - \frac{64}{3}$` }],
        ergebnis: t`Das Beet ist $\frac{32}{3} \approx 10{,}67$ m² groß.`,
      },
      {
        frage: 'Oberhalb des Weges sollen Rosen wachsen. Berechne die Größe dieser Fläche und ihren Anteil am ganzen Beet.',
        punkte: ['Schnittstellen', 'Oberer minus unterer Graph', 'Flächeninhalt', 'Anteil in Prozent'],
        schritte: [
          { titel: 'Schnittstellen', text: t`$4x - x^2 = x$ gilt für $0$ und $3$.` },
          { titel: 'Integral', text: t`$\int_0^3 (3x - x^2)\,\mathrm dx = \big[\frac32 x^2 - \frac13 x^3\big]_0^3 = 13{,}5 - 9 = 4{,}5$` },
          { titel: 'Anteil', text: t`$4{,}5 : \frac{32}{3} \approx 0{,}42$` },
        ],
        ergebnis: t`Die Rosen bekommen $4{,}5$ m², das sind etwa $42\,\%$ des Beets.`,
      },
      {
        frage: t`Der Weg soll stattdessen entlang $g_m(x) = mx$ mit $0 < m < 4$ verlaufen und das Beet halbieren. Stelle eine Gleichung für $m$ auf und löse sie mit dem Rechner.`,
        punkte: ['Schnittstelle $4 - m$', 'Fläche in Abhängigkeit von $m$', 'Gleichung mit der halben Fläche', 'Lösung'],
        schritte: [
          { titel: 'Schnittstelle', text: t`$4x - x^2 = mx$ gilt für $0$ und $4 - m$.` },
          { titel: 'Fläche oberhalb', text: t`$\int_0^{4-m} \big((4-m)x - x^2\big)\,\mathrm dx = \frac{(4-m)^3}{6}$` },
          { titel: 'Gleichung', text: t`$\frac{(4-m)^3}{6} = \frac{16}{3}$, also $(4-m)^3 = 32$` },
        ],
        ergebnis: t`$m = 4 - \sqrt[3]{32} \approx 0{,}83$`,
      },
    ],
  },
  {
    id: 'm6-u04',
    pfad: 'm6',
    thema: 'rotationskorper',
    hilfsmittel: 'mit',
    stufe: 3,
    lk: true,
    titel: 'Trinkglas',
    text: t`Der Innenraum eines Glases entsteht, wenn sich der Graph von $f(x) = \sqrt{x + 1}$ für $0 \le x \le 8$ um die $x$-Achse dreht (Angaben in Zentimetern). Das Glas steht mit der kleinen Öffnung bei $x = 0$ auf einem festen Boden.`,
    grafik: { x: [-0.5, 9], y: [-4.5, 4.5], kurven: [{ f: (x) => (x < 0 || x > 8 ? NaN : Math.sqrt(x + 1)), farbe: P, label: 'f', labelX: 4 }, { f: (x) => (x < 0 || x > 8 ? NaN : -Math.sqrt(x + 1)), farbe: P, gestrichelt: true }] },
    teile: [
      {
        frage: 'Berechne, wie viele cm³ in das volle Glas passen.',
        punkte: ['Ansatz mit $f(x)^2$', 'Stammfunktion', 'Volumen mit Einheit'],
        schritte: [{ titel: 'Ansatz', text: t`$V = \pi \int_0^8 (x + 1)\,\mathrm dx$` }, { titel: 'Rechnung', text: t`$\pi \big[\frac12 x^2 + x\big]_0^8 = 40\pi$` }],
        ergebnis: t`In das Glas passen etwa $125{,}7$ cm³.`,
      },
      {
        frage: 'Das Glas ist zur Hälfte gefüllt, gemessen am Volumen. Berechne, wie hoch die Flüssigkeit steht.',
        punkte: ['Obere Grenze als Unbekannte', 'Gleichung aufgestellt', 'Passende Lösung gewählt', 'Antwort mit Einheit'],
        schritte: [{ titel: 'Ansatz', text: t`$\pi \int_0^h (x + 1)\,\mathrm dx = 20\pi$` }, { titel: 'Gleichung', text: t`$\frac12 h^2 + h = 20$, also $h = -1 + \sqrt{41}$ (die andere Lösung ist negativ)` }],
        ergebnis: t`Die Flüssigkeit steht etwa $5{,}4$ cm hoch.`,
      },
    ],
  },
];
