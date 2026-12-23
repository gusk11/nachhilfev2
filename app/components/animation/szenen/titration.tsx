'use client';

import { Buehne, bahn, fenster, sanft } from '../Zeit';
import { farben } from '../stil';
import { Becher } from './chemie9';
import { zufall } from './stochastik';
import { phTitration, universal } from '@/lib/lernwelt/chemie';

// Titration von 10 ml Salzsäure (0,1 mol/l) mit Natronlauge (0,1 mol/l).
// Links das Glas: 100 Punkte = 100 % der H₃O⁺ am Anfang. Rechts entsteht dazu die Kurve.
// Kernidee: Jede pH-Stufe braucht nur ein Zehntel der Lauge von vorher (9 / 0,9 / 0,09 ml), daher der Sprung.
const C = farben();

/** Umkehrung von phTitration für die starke Säure: Volumen, bei dem der pH-Wert erreicht ist */
const volumen = (ph: number) => {
  const d = 10 ** -ph - 10 ** (ph - 14);
  return (10 * (0.1 - d)) / (0.1 + d);
};
const PH9 = phTitration(9), PH99 = phTitration(9.9), PH999 = phTitration(9.99);

/** Außerhalb des Sprungs läuft das Volumen gleichmäßig, im Sprung der pH-Wert, sonst wäre die Bewegung ein Ruck. */
function stand(t: number) {
  if (t < 9) {
    const v = bahn(t, [[3, 0], [8, 9]]);
    return { v, ph: phTitration(v) };
  }
  if (t < 25.5) {
    const ph = bahn(t, [[9.4, PH9], [11.2, PH99], [14, PH99], [15.8, PH999], [19, PH999], [20.8, 7], [24, 7], [25.5, 11]]);
    return { v: volumen(ph), ph };
  }
  const v = bahn(t, [[25.5, volumen(11)], [29.5, 20]]);
  return { v, ph: phTitration(v) };
}

// Kurvenpunkte, um 10 ml herum immer dichter
const NAH = [10, 9, 8, 7, 6, 5, 4, 3, 2.5, 2, 1.5, 1, 0.7, 0.5, 0.3, 0.2, 0.1, 0.05, 0.02, 0.01, 0.003, 0.001];
const KURVE = [...NAH.map((d) => 10 - d), 10, ...NAH.map((d) => 10 + d).reverse()].map((v) => ({ v, ph: phTitration(v) }));

const r = zufall(41);
const PLAETZE = Array.from({ length: 104 }, (_, i) => ({ x: ((i % 13) + 0.5 + (r() - 0.5) * 0.35) / 13, y: (Math.floor(i / 13) + 0.5 + (r() - 0.5) * 0.35) / 8, rang: r(), ph: r() * 6.28 }))
  .sort((a, b) => a.rang - b.rang).slice(0, 100);

const komma = (x: number, n: number) => x.toFixed(n).replace('.', ',');

export function Titration() {
  const W = 340, H = 246;
  const BX = 8, BY = 64, BB = 118, BH = 138;
  const L = 172, RE = 330, OB = 16, UN = 198;
  const gx = (v: number) => L + (v / 20) * (RE - L), gy = (ph: number) => UN - (ph / 14) * (UN - OB);
  return (
    <Buehne
      titel="Wie eine Titrationskurve entsteht"
      dauer={33}
      schritte={[
        { ab: 0, text: 'Im Glas sind 10 ml Salzsäure mit $\\text{pH} = 1$. Die roten Punkte sind die $\\text{H}_3\\text{O}^+$. Hier startet die Kurve.' },
        { ab: 3, text: 'Natronlauge verbraucht die $\\text{H}_3\\text{O}^+$. Nach 9 ml sind noch 10 % übrig, aber der pH-Wert ist kaum gestiegen.' },
        { ab: 9, text: 'Bis nur noch 1 % übrig ist, reichen 0,9 ml. Der pH-Wert steigt um 1.' },
        { ab: 14, text: 'Für die nächste Stufe reichen 0,09 ml. Es ist jedes Mal nur ein Zehntel, deshalb springt die Kurve.' },
        { ab: 19, text: 'Äquivalenzpunkt bei 10 ml: Es kam genauso viel $\\text{OH}^-$ dazu, wie $\\text{H}_3\\text{O}^+$ da war. Hier ist $\\text{pH} = 7$.' },
        { ab: 24, text: 'Jetzt bleiben $\\text{OH}^-$ übrig (blau). Erst springt der pH-Wert weiter, dann wird die Kurve wieder flach.' },
        { ab: 30, text: 'Flach, steil, flach: So sieht die Kurve bei starker Säure und starker Base aus.' },
      ]}
    >
      {(t) => {
        const { v, ph } = stand(t);
        const rest = Math.max(0, 100 - 10 * v), mehr = Math.max(0, 10 * v - 100);
        const tropft = v - stand(Math.max(0, t - 0.1)).v > 1e-7;
        const fuell = (0.94 * (10 + v)) / 20 / 1.5; // 30 ml füllen das Glas fast ganz
        const oben = BY + BH * (1 - fuell) + 4, tief = BY + BH - 5 - oben;
        const punkte = [...KURVE.filter((p) => p.v < v), { v, ph }];
        const marke = (bei: number, wo: number, text: string) => (
          <g opacity={sanft(fenster(t, bei, bei + 0.6)) * (1 - sanft(fenster(t, 19, 19.6)))}>
            <circle cx={gx(volumen(wo))} cy={gy(wo)} r={3} fill={C.lila} />
            <text x={gx(10) + 12} y={gy(wo) + 4} fontSize={11.5} fontWeight={700} fill={C.lila}>{text}</text>
          </g>
        );
        const aep = sanft(fenster(t, 20.8, 21.8)), phasen = sanft(fenster(t, 30.2, 31.4));
        return (
          <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={`Titration: ${komma(v, 2)} ml Natronlauge, pH ${komma(ph, 1)}`}>
            {/* Bürette: der Pegel sinkt mit der Zugabe */}
            <rect x={BX + BB / 2 - 7} y={2 + v * 1.7} width={14} height={40 - v * 1.7} fill={C.blau} opacity={0.35} />
            <path d={`M${BX + BB / 2 - 7},0V42L${BX + BB / 2 - 2},50H${BX + BB / 2 + 2}L${BX + BB / 2 + 7},42V0`} fill="none" stroke={C.achse} strokeWidth={1.4} strokeLinejoin="round" />
            <text x={BX + BB / 2 + 12} y={14} fontSize={11} fill={C.leise}>NaOH</text>
            {tropft && <circle cx={BX + BB / 2} cy={52 + ((t * 2.2) % 1) * (oben - 54)} r={2.8} fill={C.blau} />}
            <Becher x={BX} y={BY} b={BB} h={BH} fuell={fuell} farbe={universal(ph)} deck={0.22} />
            {PLAETZE.map((p, i) => {
              const h = i < Math.round(rest), oh = i < Math.round(mehr);
              if (!h && !oh) return null;
              return <circle key={i} cx={BX + 7 + p.x * (BB - 14) + Math.sin(t * 1.2 + p.ph) * 0.9} cy={oben + p.y * tief + Math.cos(t + p.ph) * 0.9} r={3} fill={h ? C.rot : C.blau} />;
            })}
            <text x={BX + BB / 2} y={224} fontSize={13} fontWeight={600} textAnchor="middle" fill={v > 10.001 ? C.blau : C.rot}>
              {v > 10.001 ? 'OH⁻ im Überschuss' : `H₃O⁺ übrig: ${rest > 0.999 ? Math.round(rest) : rest < 0.05 ? 0 : komma(rest, 1)} %`}
            </text>
            <text x={BX + BB / 2} y={241} fontSize={12} textAnchor="middle" fill={C.leise}>zugegeben: {komma(v, 2)} ml</text>

            {/* Diagramm */}
            <g stroke={C.gitter} strokeWidth={1}>
              {[5, 10, 15, 20].map((x) => <path key={x} d={`M${gx(x)},${OB}V${UN}`} />)}
              {[2, 4, 6, 8, 10, 12, 14].map((y) => <path key={y} d={`M${L},${gy(y)}H${RE}`} />)}
            </g>
            <path d={`M${L},${OB - 6}V${UN}H${RE + 4}`} fill="none" stroke={C.achse} strokeWidth={1.6} strokeLinecap="round" />
            <g fontSize={11} fill={C.text}>
              {[0, 2, 4, 6, 8, 10, 12, 14].map((y) => <text key={y} x={L - 5} y={gy(y) + 4} textAnchor="end">{y}</text>)}
              {[0, 5, 10, 15, 20].map((x) => <text key={x} x={gx(x)} y={UN + 14} textAnchor="middle">{x}</text>)}
              <text x={L + 6} y={OB - 5} fontWeight={600}>pH</text>
              <text x={(L + RE) / 2} y={UN + 31} textAnchor="middle">Natronlauge in ml</text>
            </g>
            <path d={`M${gx(10)},${UN}V${gy(7)}H${L}`} fill="none" stroke={C.leise} strokeWidth={1.3} strokeDasharray="4 4" opacity={aep} />
            <path d={`M${punkte.map((p) => `${gx(p.v).toFixed(2)},${gy(p.ph).toFixed(2)}`).join('L')}`} fill="none" stroke={C.blau} strokeWidth={3} strokeLinejoin="round" strokeLinecap="round" />
            {marke(7.9, PH9, '9 ml')}
            {marke(11.2, PH99, '+ 0,9 ml')}
            {marke(15.8, PH999, '+ 0,09 ml')}
            <g opacity={aep}>
              <circle cx={gx(10)} cy={gy(7)} r={5} fill={C.lila} />
              <text x={gx(10) + 9} y={gy(7) + 14} fontSize={11.5} fontWeight={700} fill={C.lila}>Äquivalenz-</text>
              <text x={gx(10) + 9} y={gy(7) + 27} fontSize={11.5} fontWeight={700} fill={C.lila}>punkt</text>
            </g>
            <g opacity={phasen} fontSize={13} fontWeight={700} fill={C.text}>
              <text x={gx(4.5)} y={gy(2.3)} textAnchor="middle">flach</text>
              <text x={gx(10) - 8} y={gy(9)} textAnchor="end">steil</text>
              <text x={gx(15.5)} y={gy(13)} textAnchor="middle">flach</text>
            </g>
            <circle cx={gx(v)} cy={gy(ph)} r={5} fill={C.gelb} opacity={1 - phasen} />
          </svg>
        );
      }}
    </Buehne>
  );
}
