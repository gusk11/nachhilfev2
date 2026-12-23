'use client';

import { Graph } from '@/app/components/lernpfad/Graph';
import { Buehne, K, bahn, tz, fenster, lerp, sanft } from '../Zeit';

// Analysis: Ableitung und Integral als Bewegung. Farben: f Petrol, f′ Grün, Bewegtes Gold, negative Fläche Rot.
import { farben } from '../stil';
// Farben aus dem gemeinsamen Stil (Bedeutung: blau gegeben, gelb bewegt, grün Steigung, rot negativ, lila Sonderstelle)
const C = farben();
const PETROL = C.blau, GOLD = C.gelb, GRUEN = C.gruen, ROT = C.rot, LILA = C.lila;
const DUNKEL = C.grund !== '#ffffff';
/** Zahl mit Komma, ohne „−0“ und ohne überflüssige Nullen */
const z = (v: number, n = 2) => {
  const r = Number(v.toFixed(n));
  return (Object.is(r, -0) || r === 0 ? '0' : String(r)).replace('.', ',').replace('-', '−');
};
// deckende Tönungen statt Transparenz (Regel: aneinanderliegende Flächen ohne Nähte)
const PETROL_HELL = C.blauHell, GOLD_HELL = C.gelbHell;

/** Von der Sekante zur Tangente: f(x) = 0,5x², x₀ = 1, h → 0 */
export function SekanteTangente() {
  const f = (x: number) => 0.5 * x * x;
  const x0 = 1;
  return (
    <Buehne
      titel="Von der Sekante zur Tangente"
      dauer={12}
      standbild={0.8}
      schritte={[
        { ab: 0, text: 'Die Sekante durch $P(1\\,|\\,0{,}5)$ und $Q(1+h\\,|\\,f(1+h))$ hat die Steigung $\\frac{f(1+h)-f(1)}{h}$.' },
        { ab: 2.5, text: '$Q$ rückt an $P$ heran: $h$ wird kleiner, die Sekante dreht sich.' },
        { ab: 7, text: 'Für $h \\to 0$ wird die Sekante zur Tangente: $f\'(1) = 1$.' },
      ]}
    >
      {(t) => {
        const h = lerp(2, 0.001, sanft(fenster(t, 2.5, 7)));
        const m = (f(x0 + h) - f(x0)) / h;
        const g = (x: number) => f(x0) + m * (x - x0);
        const tangente = t >= 7;
        return (
          <>
            <Graph
              dunkel={DUNKEL}
              x={[-1.5, 3.5]}
              y={[-1, 5]}
              hoehe={250}
              kurven={[{ f, farbe: PETROL, label: 'f', labelX: -1.2 }, { f: g, farbe: tangente ? GRUEN : GOLD, breite: 2.2 }]}
              linien={h > 0.08 ? [{ x1: x0, y1: f(x0), x2: x0 + h, y2: f(x0), farbe: C.leise, gestrichelt: true }, { x1: x0 + h, y1: f(x0), x2: x0 + h, y2: f(x0 + h), farbe: C.leise, gestrichelt: true }] : []}
              punkte={[{ x: x0, y: f(x0), farbe: PETROL, label: 'P' }, ...(h > 0.02 ? [{ x: x0 + h, y: f(x0 + h), farbe: GOLD, label: 'Q' }] : [])]}
              texte={h > 0.3 ? [{ x: x0 + h / 2, y: f(x0) - 0.35, text: 'h', farbe: C.leise, mitte: true }] : []}
            />
            <div className="mt-2 text-center text-[15px]">
              <K tex={`h = ${tz(z(h))} \\qquad m = \\textcolor{${tangente ? GRUEN : GOLD}}{${tz(z(m, 3))}}`} />
            </div>
          </>
        );
      }}
    </Buehne>
  );
}

// Haltepunkte: am Hochpunkt, an der Wendestelle und am Tiefpunkt bleibt der Punkt kurz stehen
const A_HOCH = [3.2, 4.4], A_WENDE = [6.2, 7.2], A_TIEF = [9, 10.2], A_ENDE = 11.8;
const A_BAHN: [number, number][] = [[0.4, -2.2], [A_HOCH[0], -1], [A_HOCH[1], -1], [A_WENDE[0], 0], [A_WENDE[1], 0], [A_TIEF[0], 1], [A_TIEF[1], 1], [A_ENDE, 2.2]];

/** f′ entsteht aus f: Tangentensteigung wird unten als Punkt gezeichnet */
export function AbleitungEntsteht() {
  const f = (x: number) => x ** 3 / 3 - x;
  const fs = (x: number) => x * x - 1;
  const dauer = 15;
  return (
    <Buehne
      titel="So entsteht der Graph von f′"
      dauer={dauer}
      standbild={0.43}
      schritte={[
        { ab: 0, text: 'Ein Punkt fährt über den Graphen von $f$. Die Tangente zeigt die Steigung.' },
        { ab: 0.6, text: '$f$ steigt: Die Steigung ist positiv, $f\'$ liegt über der $x$-Achse.' },
        { ab: A_HOCH[0], text: 'Hochpunkt bei $x=-1$: waagerechte Tangente, $f\'(-1)=0$.' },
        { ab: A_HOCH[1], text: '$f$ fällt: $f\'$ liegt unter der $x$-Achse.' },
        { ab: A_WENDE[0], text: 'Bei $x=0$ fällt $f$ am stärksten (Wendestelle): Tiefpunkt von $f\'$.' },
        { ab: A_TIEF[0], text: 'Tiefpunkt bei $x=1$: wieder $f\'(1)=0$. Danach steigt $f$, also $f\'>0$.' },
        { ab: A_ENDE, text: 'Extremstellen von $f$ sind Nullstellen von $f\'$, Wendestellen von $f$ sind Extremstellen von $f\'$.' },
      ]}
    >
      {(t) => {
        const x = bahn(t, A_BAHN);
        const m = fs(x);
        const d = 0.7 / Math.sqrt(1 + m * m);
        const farbe = Math.abs(m) < 0.06 ? LILA : m > 0 ? GRUEN : ROT;
        return (
          <>
            <Graph
              dunkel={DUNKEL}
              x={[-2.5, 2.5]}
              y={[-1.6, 1.6]}
              hoehe={170}
              kurven={[{ f, farbe: PETROL, label: 'f', labelX: 2.1 }]}
              linien={[{ x1: x - d, y1: f(x) - m * d, x2: x + d, y2: f(x) + m * d, farbe, breite: 3 }]}
              punkte={[{ x, y: f(x), farbe: GOLD }]}
            />
            <Graph
              dunkel={DUNKEL}
              x={[-2.5, 2.5]}
              y={[-1.6, 4]}
              hoehe={170}
              className="mt-1"
              kurven={[{ f: (u) => (u <= x ? fs(u) : NaN), farbe: GRUEN, breite: 2.6, label: "f′", labelX: -2.3 }]}
              linien={[{ x1: x, y1: 4, x2: x, y2: -1.6, farbe: C.leise, gestrichelt: true }]}
              punkte={[{ x, y: m, farbe }]}
            />
            <div className="text-center text-[15px] mt-1">
              <K tex={`f'(${tz(z(x, 1))}) = \\textcolor{${farbe}}{${tz(z(m, 2))}}`} />
            </div>
          </>
        );
      }}
    </Buehne>
  );
}

/** Ober- und Untersummen nähern sich dem Integral */
export function RiemannSummen() {
  const f = (x: number) => 0.3 * x * x + 0.5;
  const exakt = 4.2; // ∫₀³ (0,3x² + 0,5) dx = 0,1·27 + 1,5
  const stufen = [3, 6, 12, 24, 60];
  return (
    <Buehne
      titel="Ober- und Untersumme"
      dauer={13}
      standbild={0.9}
      schritte={[
        { ab: 0, text: 'Die Fläche unter $f$ auf $[0;\\,3]$ wird mit Rechtecken angenähert: unten Untersumme, oben Obersumme.' },
        { ab: 2.5, text: 'Mehr und schmalere Rechtecke: Der Unterschied (gold) wird kleiner.' },
        { ab: 9.5, text: 'Für $n \\to \\infty$ treffen sich beide im Integral: $\\int_0^3 f(x)\\,\\mathrm dx = 4{,}2$.' },
      ]}
    >
      {(t) => {
        const i = Math.min(stufen.length - 1, Math.floor(fenster(t, 0, 10) * stufen.length));
        const n = stufen[i];
        const b = 3 / n;
        const unter: { x1: number; y1: number; x2: number; y2: number; farbe: string; deckkraft: number; rand?: string }[] = [];
        let U = 0, O = 0;
        for (let k = 0; k < n; k++) {
          const a = k * b, e = a + b;
          U += f(a) * b;
          O += f(e) * b;
          unter.push({ x1: a, y1: f(a), x2: e + (n > 12 ? b * 0.02 : 0), y2: f(e), farbe: GOLD_HELL, deckkraft: 1, rand: n <= 12 ? C.grund : undefined });
          unter.push({ x1: a, y1: 0, x2: e + (n > 12 ? b * 0.02 : 0), y2: f(a), farbe: PETROL_HELL, deckkraft: 1, rand: n <= 12 ? C.grund : undefined });
        }
        return (
          <>
            <Graph dunkel={DUNKEL} x={[-0.4, 3.4]} y={[-0.4, 3.6]} hoehe={250} rechtecke={unter} kurven={[{ f, farbe: PETROL, breite: 2.6, label: 'f', labelX: 3.1 }]} />
            <div className="mt-2 grid grid-cols-3 text-center text-sm">
              <K tex={`n = ${n}`} />
              <K tex={`\\textcolor{${PETROL}}{U = ${tz(z(U, 3))}}`} />
              <K tex={`\\textcolor{${GOLD}}{O = ${tz(z(O, 3))}}`} />
            </div>
            <div className="text-center text-xs text-[var(--muted)] mt-0.5"><K tex={`O - U = ${tz(z(O - U, 3))} \\qquad \\int_0^3 f(x)\\,\\mathrm dx = ${tz(z(exakt))}`} /></div>
          </>
        );
      }}
    </Buehne>
  );
}

const I_HALT = [2.8, 3.8, 8.0, 9.0], I_ENDE = 11.4;
const I_BAHN: [number, number][] = [[0.4, 0.001], [I_HALT[0], Math.PI / 2], [I_HALT[1], Math.PI / 2], [I_HALT[2], (3 * Math.PI) / 2], [I_HALT[3], (3 * Math.PI) / 2], [I_ENDE, 2 * Math.PI]];

/** Integralfunktion: Fläche läuft mit, oberhalb positiv, unterhalb negativ */
export function Integralfunktion() {
  const f = (x: number) => 1.5 * Math.cos(x);
  const I = (x: number) => 1.5 * Math.sin(x);
  const ende = 2 * Math.PI;
  return (
    <Buehne
      titel="Die Integralfunktion zählt Fläche"
      dauer={14}
      standbild={0.55}
      schritte={[
        { ab: 0, text: '$I(x)=\\int_0^x f(t)\\,\\mathrm dt$ mit $f(t)=1{,}5\\cos t$: Die Fläche von $0$ bis $x$ wird mitgezählt.' },
        { ab: 0.6, text: 'Fläche über der Achse zählt positiv: $I$ wächst.' },
        { ab: I_HALT[0], text: 'Bei $x=\\frac{\\pi}{2}$ wechselt $f$ das Vorzeichen: $I$ hat dort ein Maximum.' },
        { ab: I_HALT[1] + 0.2, text: 'Fläche unter der Achse zählt negativ (rot): $I$ nimmt ab, bei $x=\\pi$ ist $I$ wieder $0$.' },
        { ab: I_HALT[2], text: 'Bei $x=\\frac{3\\pi}{2}$ ist $I$ minimal. Danach kommt wieder positive Fläche dazu.' },
        { ab: I_ENDE, text: 'Es gilt $I\'=f$: Nullstellen von $f$ sind Extremstellen von $I$.' },
      ]}
    >
      {(t) => {
        const x = bahn(t, I_BAHN);
        const flaechen = [];
        const nullst = [Math.PI / 2, (3 * Math.PI) / 2];
        let a = 0;
        for (const n of [...nullst, ende]) {
          const e = Math.min(n, x);
          if (e > a) flaechen.push({ f, von: a, bis: e, farbe: f((a + e) / 2) >= 0 ? PETROL : ROT, deckkraft: 0.35 });
          a = n;
          if (n >= x) break;
        }
        return (
          <>
            <Graph dunkel={DUNKEL} x={[-0.4, 6.7]} y={[-1.8, 1.8]} hoehe={160} flaechen={flaechen} kurven={[{ f, farbe: PETROL, label: 'f', labelX: 6.4 }]} linien={[{ x1: x, y1: -1.8, x2: x, y2: 1.8, farbe: GOLD, breite: 1.6 }]} />
            <Graph dunkel={DUNKEL} x={[-0.4, 6.7]} y={[-1.8, 1.8]} hoehe={160} className="mt-1" kurven={[{ f: (u) => (u <= x ? I(u) : NaN), farbe: LILA, breite: 2.6, label: 'I', labelX: 0.2 }]} punkte={[{ x, y: I(x), farbe: GOLD }]} />
            <div className="text-center text-[15px] mt-1">
              <K tex={`I(${tz(z(x, 2))}) = \\textcolor{${Math.abs(I(x)) < 0.005 ? LILA : I(x) > 0 ? PETROL : ROT}}{${tz(z(I(x), 2))}}`} />
            </div>
          </>
        );
      }}
    </Buehne>
  );
}
