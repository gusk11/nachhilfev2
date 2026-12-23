'use client';

import { Buehne, K, bahn, fenster, lerp, sanft, tz } from '../Zeit';
import { farben } from '../stil';
import { zufall } from './stochastik';
import { universal } from '@/lib/lernwelt/chemie';

// Chemie Kl. 9, LB 1: Saure, basische und neutrale Lösungen.
// Farbbedeutung (stil.ts): rot = sauer (H₃O⁺), blau = basisch (OH⁻), lila = Reaktion/Ergebnis, leise = Zuschauer-Ionen und Wasser.
const C = farben();

/** einfaches Becherglas, Inhalt bis Höhe h (0–1) */
function Becher({ x, y, b, h, fuell, farbe, deck = 0.85 }: { x: number; y: number; b: number; h: number; fuell: number; farbe: string; deck?: number }) {
  const oben = y + h * (1 - fuell);
  return (
    <g>
      <path d={`M${x + 3},${oben}L${x + 3},${y + h - 6}Q${x + 3},${y + h - 1} ${x + 8},${y + h - 1}L${x + b - 8},${y + h - 1}Q${x + b - 3},${y + h - 1} ${x + b - 3},${y + h - 6}L${x + b - 3},${oben}Z`} fill={farbe} opacity={deck} />
      <path d={`M${x - 4},${y}L${x},${y + 4}L${x},${y + h - 6}Q${x},${y + h + 2} ${x + 8},${y + h + 2}L${x + b - 8},${y + h + 2}Q${x + b},${y + h + 2} ${x + b},${y + h - 6}L${x + b},${y}`} fill="none" stroke={C.achse} strokeWidth={2.2} strokeLinejoin="round" strokeLinecap="round" />
    </g>
  );
}

// ───────────────────────────── 1 pH-Skala
const PH_HALT: [number, number][] = [[0, 7], [1.2, 7], [2.6, 1], [4.4, 1], [5.6, 3], [7.4, 3], [8.6, 7], [10.2, 7], [11.4, 10], [13.2, 10], [14.4, 13], [16.4, 13], [17.6, 7]];
const PH_STOFF: [number, string][] = [[1, 'Magensaft'], [3, 'Essig'], [7, 'reines Wasser'], [10, 'Seifenlauge'], [13, 'Natronlauge']];

export function PhSkala() {
  const W = 340, H = 196;
  return (
    <Buehne
      titel="Die pH-Skala"
      dauer={18}
      standbild={0.2}
      schritte={[
        { ab: 0, text: 'Reines Wasser hat $\\text{pH} = 7$: neutral. Der Universalindikator ist grün.' },
        { ab: 2.6, text: 'Saure Lösungen haben $\\text{pH} < 7$. Je kleiner der pH-Wert, desto mehr Oxonium-Ionen $\\text{H}_3\\text{O}^+$.' },
        { ab: 5.6, text: 'Ein pH-Schritt bedeutet den Faktor 10: Bei pH 1 gibt es 100-mal so viele $\\text{H}_3\\text{O}^+$ wie bei pH 3.' },
        { ab: 11.4, text: 'Basische Lösungen haben $\\text{pH} > 7$. Dort überwiegen die Hydroxid-Ionen $\\text{OH}^-$.' },
      ]}
    >
      {(t) => {
        const ph = bahn(t, PH_HALT);
        const sx = (p: number) => 24 + (p / 14) * (W - 48);
        const stoff = PH_STOFF.find(([p]) => Math.abs(p - ph) < 0.15)?.[1];
        // Balken auf log-Skala: Höhe ∝ Exponent über 10⁻¹⁴
        const hH = ((14 - ph) / 14) * 92, hO = (ph / 14) * 92;
        const BY = 186;
        return (
          <div>
            <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={`pH ${ph.toFixed(1)}`}>
              {Array.from({ length: 140 }, (_, i) => (
                <rect key={i} x={sx(i / 10)} y={14} width={(W - 48) / 140 + 0.6} height={16} fill={universal(i / 10)} />
              ))}
              {Array.from({ length: 15 }, (_, p) => (
                <text key={p} x={sx(p)} y={44} fontSize={10} textAnchor="middle" fill={p === 7 ? C.text : C.leise}>{p}</text>
              ))}
              <text x={sx(1.5)} y={9} fontSize={10} textAnchor="middle" fill={C.rot}>sauer</text>
              <text x={sx(7)} y={9} fontSize={10} textAnchor="middle" fill={C.leise}>neutral</text>
              <text x={sx(12.5)} y={9} fontSize={10} textAnchor="middle" fill={C.blau}>basisch</text>
              <path d={`M${sx(ph)},31l-6,-9h12z`} fill={C.text} />
              <Becher x={36} y={70} b={92} h={110} fuell={0.72} farbe={universal(ph)} />
              <text x={82} y={64} fontSize={12} textAnchor="middle" fill={C.text} opacity={stoff ? 1 : 0}>{stoff ?? ''}</text>
              {/* Vergleich der Ionen auf logarithmischer Skala */}
              <line x1={176} x2={W - 16} y1={BY} y2={BY} stroke={C.achse} />
              <rect x={196} y={BY - hH} width={38} height={hH} rx={3} fill={C.rot} />
              <rect x={262} y={BY - hO} width={38} height={hO} rx={3} fill={C.blau} />
              <text x={215} y={BY - hH - 6} fontSize={12} textAnchor="middle" fill={C.rot}>H₃O⁺</text>
              <text x={281} y={BY - hO - 6} fontSize={12} textAnchor="middle" fill={C.blau}>OH⁻</text>
              <text x={W - 16} y={68} fontSize={9.5} textAnchor="end" fill={C.leise}>logarithmisch</text>
            </svg>
            <div className="flex justify-center gap-5 text-[15px] -mt-1 mb-1">
              <K tex={`\\text{pH} = ${tz(ph.toFixed(1).replace('.', ','))}`} />
              <K tex={`c(\\text{H}_3\\text{O}^+) = 10^{-${tz(ph.toFixed(1).replace('.', ','))}}\\ \\text{mol/l}`} className="text-[#E0533F]" />
            </div>
          </div>
        );
      }}
    </Buehne>
  );
}

// ───────────────────────────── 2 Natriumhydroxid löst sich
const GITTER = 4; // 4 × 4 Ionen
const r2 = zufall(911);
const IONEN = Array.from({ length: GITTER * GITTER }, (_, i) => {
  const gx = i % GITTER, gy = Math.floor(i / GITTER);
  return { gx, gy, na: (gx + gy) % 2 === 0, rand: Math.max(Math.abs(gx - 1.5), Math.abs(gy - 1.5)), zx: 0.08 + r2() * 0.84, zy: 0.1 + r2() * 0.8, ph: r2() * 6.28 };
});
// außen zuerst lösen, innerhalb einer Schale zufällig
const REIHE = IONEN.map((_, i) => i).sort((a, b) => IONEN[b].rand - IONEN[a].rand || IONEN[a].ph - IONEN[b].ph);
const LOS = new Map(REIHE.map((i, k) => [i, 2.4 + k * 0.42]));

export function NatronlaugeLoesen() {
  const W = 340, H = 200;
  const BX = 20, BY = 24, BB = 210, BH = 166;
  return (
    <Buehne
      titel="Natriumhydroxid löst sich in Wasser"
      dauer={14}
      standbild={0.85}
      schritte={[
        { ab: 0, text: 'Festes Natriumhydroxid ist ein Ionenkristall aus Natrium-Ionen $\\text{Na}^+$ und Hydroxid-Ionen $\\text{OH}^-$.' },
        { ab: 2.4, text: 'Wassermoleküle lösen die Ionen aus dem Gitter und umhüllen sie (Hydratation). Dabei wird es warm.' },
        { ab: 6.5, text: 'Die Ionen sind jetzt frei beweglich: Die Lösung leitet den elektrischen Strom.' },
        { ab: 10, text: '$\\text{NaOH}(s) \\rightarrow \\text{Na}^+(aq) + \\text{OH}^-(aq)$. Die Hydroxid-Ionen machen die Lösung basisch.' },
      ]}
    >
      {(t) => {
        let frei = 0;
        const teile = IONEN.map((io, i) => {
          const los = LOS.get(i)!;
          const u = sanft(fenster(t, los, los + 1.4));
          if (u > 0.5) frei++;
          const gx = BX + BB / 2 - 33 + io.gx * 22, gy = BY + BH - 82 + io.gy * 22;
          const zx = BX + 14 + io.zx * (BB - 28) + Math.sin(t * 1.3 + io.ph) * 5 * u;
          const zy = BY + 14 + io.zy * (BH - 28) + Math.cos(t * 1.1 + io.ph) * 5 * u;
          return { io, x: lerp(gx, zx, u), y: lerp(gy, zy, u), u };
        });
        const anteil = frei / IONEN.length;
        const temp = 20 + 18 * anteil;
        return (
          <div>
            <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={`${frei} von 16 Ionen gelöst`}>
              <Becher x={BX} y={BY} b={BB} h={BH} fuell={0.92} farbe="#e6f3f8" />
              {teile.map(({ io, x, y, u }, i) => (
                <g key={i}>
                  {u > 0.3 && Array.from({ length: 5 }, (_, k) => {
                    const w = io.ph + k * 1.2566 + t * 0.4;
                    return <circle key={k} cx={x + Math.cos(w) * 11} cy={y + Math.sin(w) * 11} r={2.2} fill={C.leise} opacity={(u - 0.3) * 0.9} />;
                  })}
                  <circle cx={x} cy={y} r={io.na ? 7 : 8} fill={io.na ? C.lila : C.blau} />
                  <text x={x} y={y + 3} fontSize={io.na ? 7.5 : 7} textAnchor="middle" fill="#fff" fontWeight={700}>{io.na ? '+' : '−'}</text>
                </g>
              ))}
              {/* Thermometer */}
              <g>
                <rect x={252} y={34} width={10} height={110} rx={5} fill="none" stroke={C.achse} strokeWidth={1.4} />
                <rect x={254.5} y={34 + 110 - (temp - 10) * 3} width={5} height={(temp - 10) * 3} rx={2.5} fill={C.rot} />
                <circle cx={257} cy={150} r={8} fill={C.rot} />
                <text x={257} y={24} fontSize={11} textAnchor="middle" fill={C.text}>{Math.round(temp)} °C</text>
              </g>
              {/* Lampe als Leitfähigkeitsprüfer */}
              <g transform="translate(305,60)">
                <circle r={16 + 10 * anteil} fill={C.gelb} opacity={0.25 * anteil} />
                <circle r={12} fill={anteil > 0.05 ? C.gelb : C.grund} stroke={C.achse} strokeWidth={1.4} opacity={0.3 + 0.7 * anteil} />
                <rect x={-6} y={12} width={12} height={9} fill={C.leise} />
                <text y={44} fontSize={10.5} textAnchor="middle" fill={C.leise}>Strom</text>
              </g>
            </svg>
            <div className="flex justify-center gap-4 text-[13px] text-[#55595f] -mt-1 mb-1">
              <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full" style={{ background: C.lila }} /> Na⁺</span>
              <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full" style={{ background: C.blau }} /> OH⁻</span>
              <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full" style={{ background: C.leise }} /> H₂O</span>
            </div>
          </div>
        );
      }}
    </Buehne>
  );
}

// ───────────────────────────── 3 Neutralisation
const SAEURE = 12; // H₃O⁺ in der Salzsäure
const LAUGE = 15; // OH⁻ aus der Bürette, die letzten 3 bleiben übrig
const r3 = zufall(207);
const HPLATZ = Array.from({ length: SAEURE }, () => ({ x: 0.1 + r3() * 0.8, y: 0.25 + r3() * 0.65, ph: r3() * 6.28 }));
const CLPLATZ = Array.from({ length: SAEURE }, () => ({ x: 0.08 + r3() * 0.84, y: 0.2 + r3() * 0.75, ph: r3() * 6.28 }));
const FREI = Array.from({ length: LAUGE - SAEURE }, () => ({ x: 0.15 + r3() * 0.7, y: 0.3 + r3() * 0.6 }));
const START_OH = Array.from({ length: LAUGE }, (_, k) => (k < SAEURE ? 1.6 + k * 0.62 : 11.6 + (k - SAEURE) * 0.62));
const FLUG = 0.8;
const ziel = (k: number) => (k < SAEURE ? HPLATZ[(k * 5) % SAEURE] : FREI[k - SAEURE]);
const zielIdx = (k: number) => (k * 5) % SAEURE; // 5 und 12 teilerfremd: jedes H₃O⁺ genau einmal

export function Neutralisation() {
  const W = 340, H = 214;
  const BX = 20, BY = 40, BB = 200, BH = 166;
  const px = (u: number) => BX + 10 + u * (BB - 20), py = (u: number) => BY + 10 + u * (BH - 20);
  return (
    <Buehne
      titel="Neutralisation: Salzsäure + Natronlauge"
      dauer={16}
      standbild={0.4}
      schritte={[
        { ab: 0, text: 'In Salzsäure gibt es Oxonium-Ionen $\\text{H}_3\\text{O}^+$ und Chlorid-Ionen $\\text{Cl}^-$: Die Lösung ist sauer.' },
        { ab: 1.6, text: 'Natronlauge tropft dazu. Jedes $\\text{OH}^-$ nimmt einem $\\text{H}_3\\text{O}^+$ ein Proton ab: $\\text{H}_3\\text{O}^+ + \\text{OH}^- \\rightarrow 2\\,\\text{H}_2\\text{O}$.' },
        { ab: 5.5, text: 'Es ist ein Protonenübergang. Dabei wird Wärme frei, und die Leitfähigkeit sinkt: Die schnellen $\\text{H}_3\\text{O}^+$ verschwinden.' },
        { ab: START_OH[SAEURE - 1] + FLUG, text: 'Neutralpunkt: Alle $\\text{H}_3\\text{O}^+$ sind verbraucht, $\\text{pH} = 7$. Übrig bleibt Kochsalzlösung $\\text{Na}^+ + \\text{Cl}^-$.' },
        { ab: 11.6, text: 'Mehr Natronlauge: Jetzt bleiben $\\text{OH}^-$ übrig, die Lösung wird basisch und leitet wieder besser.' },
      ]}
    >
      {(t) => {
        const verbraucht = new Set<number>();
        let ohFrei = 0, neu = 0;
        const oh = START_OH.map((s, k) => {
          const u = sanft(fenster(t, s, s + FLUG));
          if (t < s) return null;
          const z = ziel(k);
          const x = lerp(BX + BB / 2, px(z.x), u), y = lerp(BY - 22, py(z.y), u);
          if (u >= 1 && k < SAEURE) { verbraucht.add(zielIdx(k)); neu++; return { k, x, y, weg: Math.min(1, (t - s - FLUG) / 0.5) }; }
          if (u >= 1) ohFrei++;
          return { k, x, y, weg: 0 };
        });
        const hRest = SAEURE - verbraucht.size;
        const na = START_OH.filter((s) => t >= s + FLUG).length;
        // pH nach Stoffmengen (je Teilchen 1/120 mol/l im Modell)
        const ph = hRest > 0 ? -Math.log10(hRest / 120) : ohFrei > 0 ? 14 + Math.log10(ohFrei / 120) : 7;
        const leit = hRest * 3.5 + ohFrei * 2 + (SAEURE + na) * 0.7; // H₃O⁺ und OH⁻ sind besonders beweglich
        const leitMax = SAEURE * 3.5 + SAEURE * 0.7;
        const temp = 20 + neu * 0.55;
        return (
          <div>
            <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={`pH ${ph.toFixed(1)}`}>
              {/* Bürette */}
              <path d={`M${BX + BB / 2 - 6},0V20L${BX + BB / 2 - 2},28H${BX + BB / 2 + 2}L${BX + BB / 2 + 6},20V0`} fill={C.blau} fillOpacity={0.18} stroke={C.achse} strokeWidth={1.4} strokeLinejoin="round" />
              <text x={BX + BB / 2 + 12} y={12} fontSize={10} fill={C.leise}>Natronlauge</text>
              <Becher x={BX} y={BY} b={BB} h={BH} fuell={0.9} farbe={universal(ph)} deck={0.22} />
              {CLPLATZ.map((c, i) => (
                <circle key={`c${i}`} cx={px(c.x) + Math.sin(t + c.ph) * 3} cy={py(c.y) + Math.cos(t * 0.8 + c.ph) * 3} r={3.6} fill={C.leise} opacity={0.75} />
              ))}
              {HPLATZ.map((h, i) => {
                const k = START_OH.findIndex((_, kk) => kk < SAEURE && zielIdx(kk) === i);
                const ende = START_OH[k] + FLUG;
                const weg = sanft(fenster(t, ende, ende + 0.5));
                const x = px(h.x) + Math.sin(t * 1.2 + h.ph) * 3 * (1 - weg), y = py(h.y) + Math.cos(t + h.ph) * 3 * (1 - weg);
                return (
                  <g key={`h${i}`}>
                    {weg > 0 && weg < 1 && <circle cx={x} cy={y} r={6 + 12 * weg} fill="none" stroke={C.lila} strokeWidth={2} opacity={1 - weg} />}
                    <circle cx={x} cy={y} r={6.5} fill={C.rot} opacity={1 - weg} />
                    {weg > 0 && <>
                      <circle cx={x - 6 * weg} cy={y + 2} r={2.6} fill={C.leise} opacity={0.4 * weg} />
                      <circle cx={x + 6 * weg} cy={y - 2} r={2.6} fill={C.leise} opacity={0.4 * weg} />
                    </>}
                  </g>
                );
              })}
              {oh.map((o) => o && (o.k >= SAEURE || o.weg < 1) && (
                <circle key={`o${o.k}`} cx={o.x} cy={o.y} r={6} fill={C.blau} opacity={o.k < SAEURE ? 1 - o.weg : 1} />
              ))}
              {/* Anzeigen rechts */}
              <g fontSize={11} fill={C.text}>
                <text x={236} y={52}>pH</text>
                <text x={236} y={76} fontSize={22} fontWeight={600} fill={ph < 6.9 ? C.rot : ph > 7.1 ? C.blau : C.lila}>{ph.toFixed(1).replace('.', ',')}</text>
                <text x={236} y={108}>Temperatur</text>
                <text x={236} y={126} fontSize={15} fontWeight={600}>{temp.toFixed(1).replace('.', ',')} °C</text>
                <text x={236} y={156}>Leitfähigkeit</text>
                <rect x={236} y={164} width={92} height={10} rx={5} fill={C.gitter} />
                <rect x={236} y={164} width={92 * Math.min(1, leit / leitMax)} height={10} rx={5} fill={C.gelb} />
              </g>
            </svg>
            <div className="flex justify-center flex-wrap gap-x-4 gap-y-1 text-[13px] text-[#55595f] -mt-1 mb-1">
              <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full" style={{ background: C.rot }} /> H₃O⁺</span>
              <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full" style={{ background: C.blau }} /> OH⁻</span>
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full" style={{ background: C.leise }} /> Cl⁻</span>
              <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full opacity-50" style={{ background: C.leise }} /> H₂O</span>
            </div>
          </div>
        );
      }}
    </Buehne>
  );
}
