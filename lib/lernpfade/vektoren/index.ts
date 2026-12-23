import { GOLD, GRUEN, LILA, ROT } from '@/app/components/lernpfad/Graph';
import type { V3 } from '@/app/components/lernpfad/Raum';
import type { Lernpfad, Station } from '../typen';
import { nah, z } from '../helfer';

// Vektorrechnung · Grundlagen (Beispiel). Sehr kleinschrittig: Jeder Schritt zeigt etwas Neues im Raum,
// dazwischen kurze Fragen, damit die Schüler dauerhaft mitmachen.

const t = String.raw;
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const mul = (k: number, a: V3): V3 => [k * a[0], k * a[1], k * a[2]];
const vec = (v: V3) => t`\begin{pmatrix} ${z(v[0])} \\ ${z(v[1])} \\ ${z(v[2])} \end{pmatrix}`;
const pkt = (name: string, v: V3) => t`${name}(${z(v[0])} \mid ${z(v[1])} \mid ${z(v[2])})`;
const lab = (name: string, v: V3) => `${name}(${v.map((c) => String(+c.toFixed(2)).replace('.', ',')).join('|')})`;
const rad = (g: number) => (g * Math.PI) / 180;

/* ---------- Beispiel-Ebene, an der alles schrittweise entsteht ---------- */
const EP: V3 = [2, 0, 1];
const EU: V3 = [0, 2, 0];
const EV: V3 = [-2, 0, 1.5];
const ebeneFormel = t`E: \vec{x} = ${vec(EP)} + r \cdot ${vec(EU)} + s \cdot ${vec(EV)}`;

/* ---------- Beispiel-Gerade ---------- */
const GP: V3 = [2, 1, 1];
const GU: V3 = [-1, 2, 1];
const geradeFormel = t`g: \vec{x} = ${vec(GP)} + t \cdot ${vec(GU)}`;

const stationen: Station[] = [
  {
    id: 'punkte',
    kapitel: 'Grundlagen',
    titel: 'Punkte im Raum',
    kurz: 'Drei Koordinaten, drei Schritte',
    aufgaben: [
      {
        typ: 'info',
        titel: 'Das räumliche Koordinatensystem',
        text: t`Im Raum gibt es drei Achsen: $x_1$ zeigt nach vorn, $x_2$ nach rechts, $x_3$ nach oben. Zieh mit dem Finger oder der Maus am Bild, um es zu drehen.`,
        grafik: { raum: { L: 5 } },
      },
      {
        typ: 'mc',
        frage: t`In welche Richtung zeigt die $x_3$-Achse?`,
        grafik: { raum: { L: 5 } },
        optionen: ['nach oben', 'nach rechts', 'nach vorn', 'nach hinten'],
        richtig: 0,
        tipp: t`Die dritte Achse ist die „Höhe“.`,
      },
      {
        typ: 'info',
        titel: t`Schritt 1 zu $P(2 \mid 3 \mid 4)$`,
        text: t`Die erste Koordinate sagt: Geh $2$ Einheiten in $x_1$-Richtung, also nach vorn.`,
        grafik: { raum: { wege: [{ punkte: [[0, 0, 0], [2, 0, 0]], gestrichelt: false, breite: 3 }], punkte: [{ p: [2, 0, 0], farbe: GOLD, r: 4.5 }] } },
      },
      {
        typ: 'mc',
        frage: t`Wie geht es zu $P(2 \mid 3 \mid 4)$ weiter?`,
        grafik: { raum: { wege: [{ punkte: [[0, 0, 0], [2, 0, 0]], gestrichelt: false, breite: 3 }], punkte: [{ p: [2, 0, 0], farbe: GOLD, r: 4.5 }] } },
        optionen: ['3 Einheiten nach rechts', '3 Einheiten nach oben', '4 Einheiten nach rechts', '3 Einheiten nach vorn'],
        richtig: 0,
        tipp: t`Die zweite Koordinate gehört zur $x_2$-Achse, und die zeigt nach rechts.`,
      },
      {
        typ: 'info',
        titel: t`Angekommen bei $P(2 \mid 3 \mid 4)$`,
        text: t`Zuletzt $4$ Einheiten nach oben. Der gestrichelte Weg zeigt, wie man jeden Punkt erreicht: erst $x_1$, dann $x_2$, dann $x_3$. Dreh das Bild: Von der Seite sieht man die Höhe am besten.`,
        grafik: { raum: { wege: [{ punkte: [[0, 0, 0], [2, 0, 0], [2, 3, 0], [2, 3, 4]] }], punkte: [{ p: [2, 3, 4], label: 'P(2|3|4)' }, { p: [2, 3, 0], farbe: '#b9b8b3', r: 3.5 }] } },
      },
      {
        typ: 'anpassen',
        frage: t`Jetzt du: Bring deinen Punkt zu $Q(3 \mid -2 \mid 2)$.`,
        regler: [
          { name: 'a', label: 'x_1', min: -4, max: 4, schritt: 1, start: 0 },
          { name: 'b', label: 'x_2', min: -4, max: 4, schritt: 1, start: 0 },
          { name: 'c', label: 'x_3', min: -4, max: 4, schritt: 1, start: 0 },
        ],
        bild: ({ a, b, c }) => ({
          raum: {
            wege: [{ punkte: [[0, 0, 0], [a, 0, 0], [a, b, 0], [a, b, c]] }],
            punkte: [{ p: [a, b, c], label: lab('', [a, b, c]) }],
          },
        }),
        anzeige: ({ a, b, c }) => `$${pkt('', [a, b, c])}$`,
        pruefe: ({ a, b, c }) => a === 3 && b === -2 && c === 2,
        tipp: t`Negative $x_2$-Werte liegen links.`,
      },
      {
        typ: 'mc',
        frage: t`Welcher Punkt liegt auf dem „Boden“, also in der $x_1x_2$-Ebene?`,
        optionen: [t`$(3 \mid 1 \mid 0)$`, t`$(0 \mid 1 \mid 3)$`, t`$(3 \mid 0 \mid 1)$`, t`$(1 \mid 1 \mid 1)$`],
        richtig: 0,
        tipp: t`Auf dem Boden ist die Höhe $x_3 = 0$.`,
      },
    ],
  },
  {
    id: 'vektoren',
    titel: 'Vektoren',
    kurz: 'Pfeile, Verbindungen, Vielfache',
    aufgaben: [
      {
        typ: 'info',
        titel: 'Ein Vektor ist eine Verschiebung',
        text: t`Ein Vektor sagt, wie weit man in jede Richtung geht. Der Ortsvektor $\vec{OP}$ führt vom Ursprung zum Punkt $P$ und hat dieselben Einträge wie $P$: $\vec{OP} = ${vec([2, 3, 4])}$.`,
        grafik: { raum: { pfeile: [{ nach: [2, 3, 4], label: 'OP' }], punkte: [{ p: [2, 3, 4], label: 'P' }] } },
      },
      {
        typ: 'info',
        titel: t`Von $A$ nach $B$: $\vec{AB} = B - A$`,
        text: t`Für den Verbindungsvektor rechnest du „Spitze minus Fuß“: $\vec{AB} = ${vec([4, 2, 3])} - ${vec([1, 2, 0])} = ${vec([3, 0, 3])}$.`,
        grafik: {
          raum: {
            pfeile: [
              { nach: [1, 2, 0], farbe: '#b9b8b3', breite: 1.8 },
              { nach: [4, 2, 3], farbe: '#b9b8b3', breite: 1.8 },
              { von: [1, 2, 0], nach: [4, 2, 3], label: 'AB' },
            ],
            punkte: [{ p: [1, 2, 0], label: 'A' }, { p: [4, 2, 3], label: 'B' }],
          },
        },
      },
      {
        typ: 'eingabe',
        frage: t`$A(1 \mid 5 \mid 2)$, $B(3 \mid 1 \mid 2)$. Welche zweite Koordinate hat $\vec{AB}$?`,
        loesung: -4,
        tipp: t`Zweite Koordinate: $1 - 5$.`,
      },
      {
        typ: 'mc',
        frage: t`$A(0 \mid 1 \mid 1)$, $B(2 \mid 1 \mid 4)$. Wie lautet $\vec{AB}$?`,
        optionen: [`$${vec([2, 0, 3])}$`, `$${vec([2, 2, 5])}$`, `$${vec([-2, 0, -3])}$`, `$${vec([2, 1, 3])}$`],
        richtig: 0,
        tipp: t`Spitze minus Fuß: $B - A$, Koordinate für Koordinate.`,
      },
      {
        typ: 'entdecken',
        titel: t`Vielfache $k \cdot \vec{u}$`,
        text: t`Multipliziert man einen Vektor mit einer Zahl $k$, ändert sich seine Länge, nicht seine Richtung. Ein negatives $k$ dreht ihn um.`,
        regler: [{ name: 'k', min: -2, max: 2, schritt: 0.5, start: 1 }],
        bild: ({ k }) => ({
          raum: {
            pfeile: [
              { nach: [1, 2, 1], farbe: '#b9b8b3', breite: 1.8, label: 'u' },
              { nach: mul(k, [1, 2, 1]), farbe: k < 0 ? ROT : GOLD, label: 'k·u' },
            ],
          },
        }),
        anzeige: ({ k }) => t`$${z(k, 1)} \cdot ${vec([1, 2, 1])} = ${vec(mul(k, [1, 2, 1]))}$`,
        merke: t`Ist $\vec{v} = k \cdot \vec{u}$, sind die Vektoren parallel (kollinear). Das brauchst du gleich ständig.`,
      },
      {
        typ: 'mc',
        frage: t`Ist $${vec([2, -4, 6])}$ ein Vielfaches von $${vec([1, -2, 3])}$?`,
        optionen: [t`ja, mit $k = 2$`, t`ja, mit $k = -2$`, 'nein', t`ja, mit $k = 3$`],
        richtig: 0,
        tipp: t`Teile Koordinate für Koordinate: $\tfrac21$, $\tfrac{-4}{-2}$, $\tfrac63$. Kommt immer dasselbe raus?`,
      },
      {
        typ: 'mc',
        frage: t`Sind $${vec([1, 2, 3])}$ und $${vec([2, 4, 5])}$ parallel?`,
        optionen: ['nein', t`ja, $k = 2$`, t`ja, $k = \tfrac12$`],
        richtig: 0,
        tipp: t`$\tfrac21 = 2$, $\tfrac42 = 2$, aber $\tfrac53 \neq 2$.`,
      },
    ],
  },
  {
    id: 'geraden',
    titel: 'Geraden',
    kurz: 'Ein Punkt und eine Richtung',
    aufgaben: [
      {
        typ: 'info',
        titel: 'Die Geradengleichung',
        text: t`Eine Gerade braucht zwei Dinge: einen Punkt, an dem sie anfängt, und eine Richtung. Unser Beispiel: $${geradeFormel}$. Wir bauen sie jetzt Schritt für Schritt.`,
      },
      {
        typ: 'info',
        titel: 'Schritt 1: der Stützvektor',
        text: t`Der Stützvektor $${vec(GP)}$ führt vom Ursprung zum Stützpunkt $P(2 \mid 1 \mid 1)$. Hier beginnt die Gerade.`,
        grafik: { raum: { pfeile: [{ nach: GP, label: 'p' }], punkte: [{ p: GP, label: 'P' }] } },
      },
      {
        typ: 'mc',
        frage: 'Welcher Teil der Gleichung ist der Richtungsvektor?',
        grafik: { raum: { pfeile: [{ nach: GP, label: 'p' }], punkte: [{ p: GP, label: 'P' }] } },
        optionen: [`$${vec(GU)}$, der Vektor hinter dem $t$`, `$${vec(GP)}$, der erste Vektor`, t`das $t$`],
        richtig: 0,
        tipp: t`Der Parameter $t$ sagt, wie oft man in Richtung $\vec{u}$ läuft.`,
      },
      {
        typ: 'info',
        titel: 'Schritt 2: der Richtungsvektor',
        text: t`Der Richtungsvektor $\vec{u} = ${vec(GU)}$ wird am Stützpunkt angesetzt. Er zeigt, in welche Richtung die Gerade läuft.`,
        grafik: { raum: { pfeile: [{ nach: GP, farbe: '#b9b8b3', label: 'p' }, { von: GP, nach: add(GP, GU), farbe: ROT, label: 'u' }], punkte: [{ p: GP, label: 'P' }] } },
      },
      {
        typ: 'entdecken',
        titel: t`Schritt 3: der Parameter $t$`,
        text: t`Jetzt kommt $t$ dazu. Schieb den Regler: Für jedes $t$ landet man auf einem Punkt $X$ der Geraden. Alle $X$ zusammen ergeben die Gerade.`,
        regler: [{ name: 't', min: -2, max: 2, schritt: 0.25, start: 1 }],
        bild: ({ t: k }) => ({
          raum: {
            geraden: [{ p: GP, u: GU, t: [-2.2, 2.2], gestrichelt: true, farbe: '#9ccbd8', label: 'g' }],
            pfeile: [{ nach: GP, farbe: '#b9b8b3', label: 'p' }, { von: GP, nach: add(GP, mul(k, GU)), farbe: ROT, label: 't·u' }],
            punkte: [{ p: GP, label: 'P', r: 4 }, { p: add(GP, mul(k, GU)), farbe: GOLD, label: 'X' }],
          },
        }),
        anzeige: ({ t: k }) => t`$\vec{x} = ${vec(GP)} + ${z(k)} \cdot ${vec(GU)} = ${vec(add(GP, mul(k, GU)))}$`,
        merke: t`$t = 0$ gibt den Stützpunkt, $t = 1$ einen Schritt in Richtung $\vec{u}$, negative $t$ gehen rückwärts.`,
      },
      {
        typ: 'eingabe',
        frage: t`${geradeFormel}. Welche $x_2$-Koordinate hat der Punkt für $t = 2$?`,
        loesung: 5,
        tipp: t`$1 + 2 \cdot 2$`,
      },
      {
        typ: 'anpassen',
        frage: t`Stell $t$ so ein, dass $X$ auf dem Punkt $Q(3 \mid -1 \mid 0)$ landet.`,
        regler: [{ name: 't', min: -2, max: 2, schritt: 0.25, start: 1 }],
        bild: ({ t: k }) => ({
          raum: {
            geraden: [{ p: GP, u: GU, t: [-2.2, 2.2], gestrichelt: true, farbe: '#9ccbd8', label: 'g' }],
            pfeile: [{ von: GP, nach: add(GP, mul(k, GU)), farbe: ROT }],
            punkte: [{ p: [3, -1, 0], farbe: GRUEN, hohl: true, r: 7, label: 'Q' }, { p: add(GP, mul(k, GU)), farbe: GOLD, label: 'X' }],
          },
        }),
        anzeige: ({ t: k }) => `$X = ${pkt('', add(GP, mul(k, GU)))}$`,
        pruefe: ({ t: k }) => nah(k, -1),
        tipp: t`Von $P$ aus muss man gegen die Richtung von $\vec{u}$ laufen. Rechnerisch: $2 - t = 3$.`,
      },
      {
        typ: 'mc',
        frage: t`Punktprobe: Liegt $R(1 \mid 3 \mid 3)$ auf $g$?`,
        optionen: [t`nein, für $t = 1$ ergibt sich $x_3 = 2$`, t`ja, mit $t = 1$`, t`ja, mit $t = -1$`],
        richtig: 0,
        tipp: t`Aus $2 - t = 1$ folgt $t = 1$. Prüfe damit die anderen beiden Zeilen.`,
      },
    ],
  },
  {
    id: 'ebenen',
    titel: 'Ebenen',
    kurz: 'Ein Punkt und zwei Richtungen',
    aufgaben: [
      {
        typ: 'info',
        titel: 'Die Parameterform einer Ebene',
        text: t`Eine Ebene ist wie eine Gerade, nur mit zwei Richtungen: $${ebeneFormel}$. Wir bauen sie Schritt für Schritt auf.`,
      },
      {
        typ: 'mc',
        frage: t`Welcher Punkt ist der Stützpunkt von $E$?`,
        optionen: [t`$(2 \mid 0 \mid 1)$`, t`$(0 \mid 2 \mid 0)$`, t`$(-2 \mid 0 \mid 1{,}5)$`, t`$(0 \mid 0 \mid 0)$`],
        richtig: 0,
        tipp: 'Der Stützvektor steht allein, ohne Parameter davor.',
      },
      {
        typ: 'info',
        titel: 'Schritt 1: Stützpunkt',
        text: t`Der Stützvektor führt zum Stützpunkt $P(2 \mid 0 \mid 1)$. Von hier aus spannen wir die Ebene auf.`,
        grafik: { raum: { pfeile: [{ nach: EP, label: 'p' }], punkte: [{ p: EP, label: 'P' }] } },
      },
      {
        typ: 'entdecken',
        titel: t`Schritt 2: erste Richtung $\vec{u}$`,
        text: t`Mit nur einer Richtung und dem Parameter $r$ läufst du auf einer Geraden. Schieb $r$.`,
        regler: [{ name: 'r', min: -1.5, max: 1.5, schritt: 0.25, start: 1 }],
        bild: ({ r }) => ({
          raum: {
            geraden: [{ p: EP, u: EU, t: [-1.6, 1.6], gestrichelt: true, farbe: '#9ccbd8' }],
            pfeile: [{ nach: EP, farbe: '#b9b8b3', label: 'p' }, { von: EP, nach: add(EP, mul(r, EU)), farbe: ROT, label: 'r·u' }],
            punkte: [{ p: EP, r: 4 }, { p: add(EP, mul(r, EU)), farbe: GOLD, label: 'X' }],
          },
        }),
        anzeige: ({ r }) => t`$\vec{x} = ${vec(EP)} + ${z(r)} \cdot ${vec(EU)}$`,
      },
      {
        typ: 'mc',
        frage: 'Reicht diese eine Richtung schon für eine Ebene?',
        optionen: ['Nein, damit kommt man nur auf einer Geraden voran', 'Ja, eine Richtung reicht', 'Ja, wenn r groß genug ist'],
        richtig: 0,
        tipp: 'Schau, welche Punkte X erreichen kann: nur die auf der gestrichelten Linie.',
      },
      {
        typ: 'entdecken',
        titel: t`Schritt 3: zweite Richtung $\vec{v}$`,
        text: t`Jetzt kommt $s \cdot \vec{v}$ dazu. Mit $r$ und $s$ erreichst du jeden Punkt der Fläche: Die Ebene entsteht.`,
        regler: [
          { name: 'r', min: -1.5, max: 1.5, schritt: 0.25, start: 1 },
          { name: 's', min: -1.5, max: 1.5, schritt: 0.25, start: 1 },
        ],
        bild: ({ r, s }) => {
          const a = add(EP, mul(r, EU));
          return {
            raum: {
              ebenen: [{ p: EP, u: EU, v: EV, r: [-1.5, 1.5], s: [-1.5, 1.5], label: 'E' }],
              pfeile: [
                { nach: EP, farbe: '#b9b8b3', label: 'p' },
                { von: EP, nach: a, farbe: ROT, label: 'r·u' },
                { von: a, nach: add(a, mul(s, EV)), farbe: LILA, label: 's·v' },
              ],
              punkte: [{ p: EP, r: 4 }, { p: add(a, mul(s, EV)), farbe: GOLD, label: 'X' }],
            },
          };
        },
        anzeige: ({ r, s }) => t`$\vec{x} = ${vec(EP)} + ${z(r)} \cdot ${vec(EU)} + ${z(s)} \cdot ${vec(EV)} = ${vec(add(EP, add(mul(r, EU), mul(s, EV))))}$`,
        merke: t`Stützvektor $+$ zwei Spannvektoren. Die beiden Richtungen dürfen nicht parallel sein.`,
      },
      {
        typ: 'mc',
        frage: t`Warum dürfen $\vec{u}$ und $\vec{v}$ nicht parallel sein?`,
        optionen: ['Sonst zeigen beide in dieselbe Richtung, und man bekommt wieder nur eine Gerade', 'Sonst ist die Ebene zu groß', 'Sonst geht die Ebene durch den Ursprung'],
        richtig: 0,
        tipp: 'Denk an Schritt 2: Eine Richtung allein ergibt eine Gerade.',
      },
      {
        typ: 'eingabe',
        frage: t`Welche $x_3$-Koordinate hat der Punkt von $E$ mit $r = 1$ und $s = 2$?`,
        grafik: { raum: { ebenen: [{ p: EP, u: EU, v: EV, r: [-1.5, 1.5], s: [-1.5, 2.2], label: 'E' }] } },
        loesung: 4,
        tipp: t`$x_3 = 1 + 1 \cdot 0 + 2 \cdot 1{,}5$`,
      },
      {
        typ: 'anpassen',
        frage: t`Stell $r$ und $s$ so ein, dass $X$ auf $Q(4 \mid -1 \mid 0)$ liegt.`,
        regler: [
          { name: 'r', min: -1.5, max: 1.5, schritt: 0.25, start: 0 },
          { name: 's', min: -1.5, max: 1.5, schritt: 0.25, start: 0 },
        ],
        bild: ({ r, s }) => ({
          raum: {
            ebenen: [{ p: EP, u: EU, v: EV, r: [-1.5, 1.5], s: [-1.5, 1.5], label: 'E' }],
            pfeile: [{ von: EP, nach: add(EP, mul(r, EU)), farbe: ROT }, { von: add(EP, mul(r, EU)), nach: add(EP, add(mul(r, EU), mul(s, EV))), farbe: LILA }],
            punkte: [{ p: [4, -1, 0], farbe: GRUEN, hohl: true, r: 7, label: 'Q' }, { p: add(EP, add(mul(r, EU), mul(s, EV))), farbe: GOLD, label: 'X' }],
          },
        }),
        anzeige: ({ r, s }) => `$X = ${pkt('', add(EP, add(mul(r, EU), mul(s, EV))))}$`,
        pruefe: ({ r, s }) => nah(r, -0.5) && nah(s, -1),
        tipp: t`Zeile 1: $2 - 2s = 4$ gibt $s$. Zeile 2: $2r = -1$ gibt $r$.`,
      },
    ],
  },
  {
    id: 'lage-gg',
    kapitel: 'Lagebeziehungen',
    titel: 'Gerade und Gerade',
    kurz: 'identisch, parallel, schneidend, windschief',
    aufgaben: [
      {
        typ: 'entdecken',
        titel: 'Wie liegen zwei Geraden zueinander?',
        text: t`Die blaue Gerade $g$ bleibt fest. Verändere die goldene $h$: verschieben, drehen, anheben. Die Anzeige verrät, welcher Fall gerade vorliegt.`,
        regler: [
          { name: 'a', label: t`\text{verschieben}`, min: -2, max: 2, schritt: 0.5, start: 1.5 },
          { name: 'phi', label: t`\text{drehen}`, min: -60, max: 60, schritt: 15, start: 0, einheit: '°' },
          { name: 'h', label: t`\text{anheben}`, min: 0, max: 2, schritt: 0.5, start: 0 },
        ],
        bild: ({ a, phi, h }) => {
          const g = { p: [1, 0, 1] as V3, u: [0, 1, 0] as V3 };
          const hp: V3 = [1 - a, 0, 1 + h];
          const hu: V3 = [Math.sin(rad(phi)), Math.cos(rad(phi)), 0];
          const schnitt = phi !== 0 && h === 0;
          const s: V3 | null = schnitt ? [1, a / Math.tan(rad(phi)), 1] : null;
          return {
            raum: {
              L: 4,
              geraden: [
                { ...g, t: [-3.5, 3.5], label: 'g' },
                { p: hp, u: hu, t: [-3.5, 3.5], farbe: GOLD, label: 'h' },
              ],
              wege: h > 0 ? [{ punkte: [[1 - a, 0, 1], hp], farbe: '#9a9b97' }] : [],
              punkte: s && Math.abs(s[1]) < 3.5 ? [{ p: s, farbe: ROT, label: 'S' }] : [],
            },
          };
        },
        anzeige: ({ a, phi, h }) =>
          phi === 0 ? (a === 0 && h === 0 ? 'identisch: Es ist dieselbe Gerade.' : 'echt parallel: gleiche Richtung, kein gemeinsamer Punkt.') : h === 0 ? 'schneidend: genau ein gemeinsamer Punkt S.' : 'windschief: nicht parallel und trotzdem kein Schnittpunkt.',
        merke: t`Windschief geht nur im Raum: Die Geraden laufen übereinander hinweg, ohne sich zu treffen.`,
      },
      {
        typ: 'mc',
        frage: 'Zwei Geraden haben parallele Richtungsvektoren. Welche Fälle sind dann noch möglich?',
        optionen: ['identisch oder echt parallel', 'schneidend oder windschief', 'nur windschief', 'alle vier'],
        richtig: 0,
        tipp: 'Gleiche Richtung: Entweder sie liegen aufeinander oder nebeneinander.',
      },
      {
        typ: 'zuordnung',
        frage: 'Ordne jedem Fall seine Merkmale zu.',
        zeilen: [
          { label: 'Richtungen parallel, gemeinsamer Punkt', optionen: ['identisch', 'parallel', 'schneidend', 'windschief'], richtig: 0 },
          { label: 'Richtungen parallel, kein gemeinsamer Punkt', optionen: ['identisch', 'parallel', 'schneidend', 'windschief'], richtig: 1 },
          { label: 'Richtungen nicht parallel, Schnittpunkt', optionen: ['identisch', 'parallel', 'schneidend', 'windschief'], richtig: 2 },
          { label: 'Richtungen nicht parallel, kein Schnittpunkt', optionen: ['identisch', 'parallel', 'schneidend', 'windschief'], richtig: 3 },
        ],
        tipp: 'Zwei Fragen reichen: Sind die Richtungen parallel? Gibt es einen gemeinsamen Punkt?',
      },
      {
        typ: 'graphwahl',
        frage: 'Welches Bild zeigt zwei windschiefe Geraden? (Du kannst die Bilder drehen.)',
        optionen: [
          { raum: { L: 4, hoehe: 230, geraden: [{ p: [1, 0, 1], u: [0, 1, 0] }, { p: [-0.5, 0, 1], u: [0, 1, 0], farbe: GOLD }] } },
          { raum: { L: 4, hoehe: 230, geraden: [{ p: [1, 0, 1], u: [0, 1, 0] }, { p: [1, 0, 2.5], u: [1, 0.3, 0], farbe: GOLD }], wege: [{ punkte: [[1, 0, 1], [1, 0, 2.5]], farbe: '#9a9b97' }] } },
          { raum: { L: 4, hoehe: 230, geraden: [{ p: [1, 0, 1], u: [0, 1, 0] }, { p: [1, 0, 1], u: [1, 0.6, 0], farbe: GOLD }], punkte: [{ p: [1, 0, 1], farbe: ROT }] } },
          { raum: { L: 4, hoehe: 230, geraden: [{ p: [1, 0, 1], u: [0, 1, 0] }, { p: [1, 1, 1], u: [0, 2, 0], farbe: GOLD, gestrichelt: true }] } },
        ],
        richtig: 1,
        tipp: 'Windschief: verschiedene Richtungen, aber sie berühren sich nicht. Dreh die Bilder, dann sieht man den Abstand.',
      },
      {
        typ: 'mc',
        frage: t`$g: \vec{x} = ${vec([1, 0, 0])} + t ${vec([1, 2, 0])}$, $h: \vec{x} = ${vec([0, 1, 1])} + s ${vec([2, 4, 0])}$. Schritt 1: Was gilt für die Richtungsvektoren?`,
        optionen: [t`parallel, denn $${vec([2, 4, 0])} = 2 \cdot ${vec([1, 2, 0])}$`, 'nicht parallel', 'man kann es nicht sagen'],
        richtig: 0,
        tipp: 'Prüfe, ob der eine ein Vielfaches des anderen ist.',
      },
      {
        typ: 'mc',
        frage: t`Schritt 2: Liegt der Stützpunkt $(0 \mid 1 \mid 1)$ von $h$ auf $g$? Was folgt daraus?`,
        optionen: [t`Nein ($x_3$: $0 \neq 1$), also echt parallel`, 'Ja, also identisch', 'Nein, also windschief'],
        richtig: 0,
        tipp: t`Auf $g$ ist $x_3$ immer $0$.`,
      },
    ],
  },
  {
    id: 'lage-ge',
    titel: 'Gerade und Ebene',
    kurz: 'schneidet, parallel, liegt drin',
    aufgaben: [
      {
        typ: 'entdecken',
        titel: 'Gerade trifft Ebene',
        text: t`Die Ebene $E$ liegt waagerecht in der Höhe $x_3 = 1$. Kipp die Gerade $g$ und heb sie an.`,
        regler: [
          { name: 'phi', label: t`\text{kippen}`, min: -45, max: 45, schritt: 15, start: 30, einheit: '°' },
          { name: 'h', label: t`\text{anheben}`, min: 0, max: 2, schritt: 0.5, start: 1 },
        ],
        bild: ({ phi, h }) => {
          const p: V3 = [0.5, 0, 1 + h];
          const u: V3 = [0, Math.cos(rad(phi)), Math.sin(rad(phi))];
          const s: V3 | null = phi !== 0 ? [0.5, (-h / Math.sin(rad(phi))) * Math.cos(rad(phi)), 1] : null;
          return {
            raum: {
              L: 4,
              ebenen: [{ p: [0, 0, 1], u: [1, 0, 0], v: [0, 1, 0], r: [-2.5, 2.5], s: [-3, 3], label: 'E' }],
              geraden: [{ p, u, t: [-4, 4], farbe: GOLD, label: 'g' }],
              punkte: s && Math.abs(s[1]) < 3 ? [{ p: s, farbe: ROT, label: 'S' }] : [],
            },
          };
        },
        anzeige: ({ phi, h }) => (phi !== 0 ? 'g schneidet E im Durchstoßpunkt S.' : h === 0 ? 'g liegt in E.' : 'g ist parallel zu E.'),
        merke: 'Eine Gerade schneidet eine Ebene in einem Punkt, liegt parallel daneben oder liegt ganz in der Ebene.',
      },
      {
        typ: 'mc',
        frage: 'Wie viele gemeinsame Punkte haben g und E, wenn g in E liegt?',
        optionen: ['unendlich viele', 'genau einen', 'keinen', 'genau zwei'],
        richtig: 0,
        tipp: 'Jeder Punkt der Geraden ist dann auch ein Punkt der Ebene.',
      },
      {
        typ: 'zuordnung',
        frage: 'Setzt man g in E ein, entsteht ein Gleichungssystem. Was bedeutet das Ergebnis?',
        zeilen: [
          { label: 'genau eine Lösung', optionen: ['schneidet', 'parallel', 'liegt in E'], richtig: 0 },
          { label: t`keine Lösung (Widerspruch wie $0 = 3$)`, optionen: ['schneidet', 'parallel', 'liegt in E'], richtig: 1 },
          { label: t`unendlich viele Lösungen (wie $0 = 0$)`, optionen: ['schneidet', 'parallel', 'liegt in E'], richtig: 2 },
        ],
        tipp: 'Anzahl der Lösungen = Anzahl der gemeinsamen Punkte.',
      },
    ],
  },
  {
    id: 'lage-ee',
    titel: 'Ebene und Ebene',
    kurz: 'Schnittgerade, parallel, identisch',
    aufgaben: [
      {
        typ: 'entdecken',
        titel: 'Zwei Ebenen',
        text: t`$E$ liegt fest. Dreh die goldene Ebene $F$ und heb sie an. Wo sie sich treffen, entsteht eine Gerade.`,
        regler: [
          { name: 'phi', label: t`\text{drehen}`, min: -60, max: 60, schritt: 15, start: 30, einheit: '°' },
          { name: 'h', label: t`\text{anheben}`, min: 0, max: 2, schritt: 0.5, start: 0.5 },
        ],
        bild: ({ phi, h }) => {
          const fu: V3 = [Math.cos(rad(phi)), 0, Math.sin(rad(phi))];
          const r0 = phi !== 0 ? -h / Math.sin(rad(phi)) : 0;
          const schnitt = phi !== 0 && Math.abs(r0 * Math.cos(rad(phi))) < 2.5;
          return {
            raum: {
              L: 4,
              ebenen: [
                { p: [0, 0, 1], u: [1, 0, 0], v: [0, 1, 0], r: [-2.5, 2.5], s: [-2.5, 2.5], label: 'E' },
                { p: [0, 0, 1 + h], u: fu, v: [0, 1, 0], r: [-2.5, 2.5], s: [-2.5, 2.5], farbe: GOLD, label: 'F', deckkraft: 0.2 },
              ],
              geraden: schnitt ? [{ p: [r0 * Math.cos(rad(phi)), 0, 1], u: [0, 1, 0], t: [-2.5, 2.5], farbe: ROT, label: 's' }] : [],
            },
          };
        },
        anzeige: ({ phi, h }) => (phi !== 0 ? 'Die Ebenen schneiden sich in der Schnittgeraden s.' : h === 0 ? 'identisch: dieselbe Ebene.' : 'echt parallel: kein gemeinsamer Punkt.'),
        merke: 'Zwei Ebenen schneiden sich in einer Geraden, sind echt parallel oder identisch. Einen einzelnen Schnittpunkt gibt es nie.',
      },
      {
        typ: 'mc',
        frage: 'Können sich zwei Ebenen in genau einem Punkt schneiden?',
        optionen: ['Nein, wenn sie sich schneiden, dann in einer Geraden', 'Ja, immer', 'Ja, wenn sie senkrecht stehen'],
        richtig: 0,
        tipp: 'Dreh die Ebene im Entdecken-Schritt: Die Schnittmenge ist immer eine ganze Linie.',
      },
      {
        typ: 'zuordnung',
        frage: 'Fasse zusammen: Welche Fälle gibt es?',
        zeilen: [
          { label: 'Gerade und Gerade', optionen: ['2 Fälle', '3 Fälle', '4 Fälle'], richtig: 2 },
          { label: 'Gerade und Ebene', optionen: ['2 Fälle', '3 Fälle', '4 Fälle'], richtig: 1 },
          { label: 'Ebene und Ebene', optionen: ['2 Fälle', '3 Fälle', '4 Fälle'], richtig: 1 },
        ],
        tipp: 'Gerade–Gerade hat als einzige den Fall „windschief“.',
      },
    ],
  },
];

export const VEKTOREN: Lernpfad = {
  id: 'vektoren-grundlagen',
  fach: 'Mathe · Abitur',
  titel: 'Vektoren · Grundlagen',
  ziel: 'Lagebeziehungen verstehen',
  stationen,
};

