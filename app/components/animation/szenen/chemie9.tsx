'use client';

import { Buehne, bahn, fenster, lerp, sanft } from '../Zeit';
import { farben } from '../stil';
import { zufall } from './stochastik';
import { universal } from '@/lib/lernwelt/chemie';

// Chemie Kl. 9, LB 1: Saure, basische und neutrale Lösungen.
// Farbbedeutung (stil.ts): rot = sauer (H₃O⁺), blau = basisch (OH⁻), lila = Reaktion/Ergebnis, leise = Zuschauer-Ionen und Wasser.
const C = farben();

/** einfaches Becherglas, Inhalt bis Höhe h (0–1) */
export function Becher({ x, y, b, h, fuell, farbe, deck = 0.85 }: { x: number; y: number; b: number; h: number; fuell: number; farbe: string; deck?: number }) {
  const oben = y + h * (1 - fuell);
  return (
    <g>
      <path d={`M${x + 3},${oben}L${x + 3},${y + h - 6}Q${x + 3},${y + h - 1} ${x + 8},${y + h - 1}L${x + b - 8},${y + h - 1}Q${x + b - 3},${y + h - 1} ${x + b - 3},${y + h - 6}L${x + b - 3},${oben}Z`} fill={farbe} opacity={deck} />
      <path d={`M${x - 4},${y}L${x},${y + 4}L${x},${y + h - 6}Q${x},${y + h + 2} ${x + 8},${y + h + 2}L${x + b - 8},${y + h + 2}Q${x + b},${y + h + 2} ${x + b},${y + h - 6}L${x + b},${y}`} fill="none" stroke={C.achse} strokeWidth={2.2} strokeLinejoin="round" strokeLinecap="round" />
    </g>
  );
}

// ───────────────────────────── pH-Skala
const PH_HALT: [number, number][] = [[0, 7], [4.2, 7], [5.8, 1], [6.8, 1], [9, 13]];
const PH_STOFF: [number, string][] = [[1, 'Magensaft'], [7, 'reines Wasser'], [13, 'Natronlauge']];

/** Nur die Skala und ein Glas. Ionen und Faktor 10 kommen erst in eigenen Animationen. */
export function PhSkala() {
  const W = 340, H = 200;
  const sx = (p: number) => 24 + (p / 14) * (W - 48);
  return (
    <Buehne
      titel="Die pH-Skala"
      dauer={12}
      schritte={[
        { ab: 0, text: 'Die pH-Skala geht von 0 bis 14. Sie sagt dir, wie sauer oder basisch eine Lösung ist.' },
        { ab: 2, text: 'In der Mitte liegt die 7: neutral. Hier steht reines Wasser.' },
        { ab: 4.2, text: 'Unter 7 ist eine Lösung sauer. Magensaft hat etwa $\\text{pH} = 1$.' },
        { ab: 6.8, text: 'Über 7 ist eine Lösung basisch. Natronlauge hat etwa $\\text{pH} = 13$.' },
        { ab: 10, text: 'Je weiter weg von der 7, desto stärker sauer oder basisch.' },
      ]}
    >
      {(t) => {
        const ph = bahn(t, PH_HALT);
        const skala = sanft(fenster(t, 0, 1.6)), glas = sanft(fenster(t, 2, 2.8)), pfeile = sanft(fenster(t, 10, 11.4));
        const stoff = PH_STOFF.find(([p]) => Math.abs(p - ph) < 0.15);
        return (
          <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={`pH-Skala, Zeiger bei ${ph.toFixed(0)}`}>
            {Array.from({ length: 140 }, (_, i) => (
              <rect key={i} x={sx(i / 10)} y={26} width={(W - 48) / 140 + 0.6} height={20} fill={universal(i / 10)} opacity={skala * 140 > i ? 1 : 0} />
            ))}
            {Array.from({ length: 15 }, (_, p) => (
              <text key={p} x={sx(p)} y={60} fontSize={11} textAnchor="middle" fill={C.text} opacity={skala * 14 >= p - 0.1 ? 1 : 0}>{p}</text>
            ))}
            <text x={sx(7)} y={16} fontSize={12} textAnchor="middle" fill={C.leise} opacity={glas}>neutral</text>
            <text x={sx(2)} y={16} fontSize={12} textAnchor="middle" fill={C.rot} opacity={sanft(fenster(t, 4.2, 5))}>sauer</text>
            <text x={sx(12)} y={16} fontSize={12} textAnchor="middle" fill={C.blau} opacity={sanft(fenster(t, 6.8, 7.8))}>basisch</text>
            <g opacity={glas}>
              <path d={`M${sx(ph)},64l-6,10h12z`} fill={C.text} />
              <Becher x={124} y={92} b={92} h={98} fuell={0.72} farbe={universal(ph)} />
              {stoff && <text x={228} y={138} fontSize={14} fontWeight={600} fill={C.text}>{stoff[1]}</text>}
              {stoff && <text x={228} y={157} fontSize={13} fill={C.leise}>pH {stoff[0]}</text>}
            </g>
            <g opacity={pfeile} stroke={C.text} strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round">
              <path d={`M${sx(6.4)},36H${lerp(sx(6.4), sx(0.8), pfeile)}m6,-5l-6,5l6,5`} />
              <path d={`M${sx(7.6)},36H${lerp(sx(7.6), sx(13.2), pfeile)}m-6,-5l6,5l-6,5`} />
            </g>
          </svg>
        );
      }}
    </Buehne>
  );
}

// ───────────────────────────── Natriumhydroxid löst sich
const GITTER = 4; // 4 × 4 Ionen
const r2 = zufall(911);
const IONEN = Array.from({ length: GITTER * GITTER }, (_, i) => {
  const gx = i % GITTER, gy = Math.floor(i / GITTER);
  return { gx, gy, na: (gx + gy) % 2 === 0, rand: Math.max(Math.abs(gx - 1.5), Math.abs(gy - 1.5)), zx: 0.08 + r2() * 0.84, zy: 0.1 + r2() * 0.8, ph: r2() * 6.28 };
});
// außen zuerst lösen, innerhalb einer Schale zufällig
const REIHE = IONEN.map((_, i) => i).sort((a, b) => IONEN[b].rand - IONEN[a].rand || IONEN[a].ph - IONEN[b].ph);
const LOS = new Map(REIHE.map((i, k) => [i, 1.8 + k * 0.3]));

export function NatronlaugeLoesen() {
  const W = 340, H = 200;
  const BX = 20, BY = 24, BB = 210, BH = 166;
  return (
    <Buehne
      titel="Natriumhydroxid löst sich in Wasser"
      dauer={14.5}
      schritte={[
        { ab: 0, text: 'Im festen Natriumhydroxid sitzen Natrium-Ionen $\\text{Na}^+$ und Hydroxid-Ionen $\\text{OH}^-$ fest nebeneinander.' },
        { ab: 1.8, text: 'Wassermoleküle ziehen die Ionen nach und nach heraus und umhüllen sie. Das heißt Hydratation.' },
        { ab: 7.9, text: 'Dabei wird viel Wärme frei. Das Lösen ist exotherm.' },
        { ab: 10.6, text: 'Die Ionen können sich jetzt frei bewegen. Deshalb leitet die Lösung den Strom.' },
        { ab: 12.8, text: 'Kurz als Gleichung: $\\text{NaOH}(s) \\rightarrow \\text{Na}^+(aq) + \\text{OH}^-(aq)$' },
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
        const waerme = sanft(fenster(t, 7.9, 10.2)), strom = sanft(fenster(t, 10.6, 11.8));
        const temp = 20 + 18 * waerme;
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
              {/* Thermometer: erst, wenn es um die Wärme geht */}
              <g opacity={sanft(fenster(t, 7.9, 8.5))}>
                <rect x={252} y={34} width={10} height={110} rx={5} fill="none" stroke={C.achse} strokeWidth={1.4} />
                <rect x={254.5} y={34 + 110 - (temp - 10) * 3} width={5} height={(temp - 10) * 3} rx={2.5} fill={C.rot} />
                <circle cx={257} cy={150} r={8} fill={C.rot} />
                <text x={257} y={24} fontSize={11} textAnchor="middle" fill={C.text}>{Math.round(temp)} °C</text>
              </g>
              {/* Lampe als Leitfähigkeitsprüfer */}
              <g transform="translate(305,60)" opacity={sanft(fenster(t, 10.6, 11.1))}>
                <circle r={16 + 10 * strom} fill={C.gelb} opacity={0.25 * strom} />
                <circle r={12} fill={strom > 0.05 ? C.gelb : C.grund} stroke={C.achse} strokeWidth={1.4} opacity={0.3 + 0.7 * strom} />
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

// ───────────────────────────── Neutralisation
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
      schritte={[
        { ab: 0, text: 'Salzsäure ist sauer: Sie enthält viele Oxonium-Ionen $\\text{H}_3\\text{O}^+$ (rot).' },
        { ab: 1.5, text: 'Natronlauge tropft dazu. Jedes $\\text{OH}^-$ (blau) reagiert mit einem $\\text{H}_3\\text{O}^+$ zu Wasser.' },
        { ab: 4.4, text: 'Dabei wird Wärme frei: Die Temperatur steigt.' },
        { ab: 6.6, text: 'Die Leitfähigkeit sinkt, denn die schnellen $\\text{H}_3\\text{O}^+$ verschwinden.' },
        { ab: 9.25, text: 'Neutralpunkt: Alle $\\text{H}_3\\text{O}^+$ sind verbraucht, $\\text{pH} = 7$. Übrig bleiben $\\text{Na}^+$ und $\\text{Cl}^-$.' },
        { ab: 11.4, text: 'Kommt noch mehr Natronlauge dazu, bleiben $\\text{OH}^-$ übrig. Die Lösung wird basisch.' },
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
                <g opacity={sanft(fenster(t, 4.4, 5))}>
                <text x={236} y={108}>Temperatur</text>
                <text x={236} y={126} fontSize={15} fontWeight={600}>{temp.toFixed(1).replace('.', ',')} °C</text>
                </g>
                <g opacity={sanft(fenster(t, 6.6, 7.2))}>
                <text x={236} y={156}>Leitfähigkeit</text>
                <rect x={236} y={164} width={92} height={10} rx={5} fill={C.gitter} />
                <rect x={236} y={164} width={92 * Math.min(1, leit / leitMax)} height={10} rx={5} fill={C.gelb} />
                </g>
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
