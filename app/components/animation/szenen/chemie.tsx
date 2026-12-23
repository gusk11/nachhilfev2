'use client';

import { Buehne, fenster, sanft } from '../Zeit';
import { zufall } from './stochastik';

// Chemie: Teilchenbilder. Jede Simulation ist vorab mit festem Startwert berechnet, damit jede Schleife gleich abläuft.
import { farben } from '../stil';
const C = farben();
const PETROL = C.blau, GOLD = C.gelb, LILA = C.lila;

// Gleichgewicht A ⇌ B: Hinreaktion 3 % je Takt, Rückreaktion 1,5 % je Takt, also K = [B]/[A] = 2.
const TAKT = 0.05; // s
const TAKTE = 300;
const ZUGABE = 150; // Takt, bei dem 20 A dazukommen
const START = 60, DAZU = 30;
// Startwert per Suche: Anzahlen bleiben im Gleichgewicht nah an A : B = 1 : 2 (Regel 18), B : A vor und nach der Störung genau 2
const r = zufall(1604);
type Zustand = Int8Array; // 0 = A, 1 = B, -1 = noch nicht da
const SIM: Zustand[] = [];
const WECHSEL: Int16Array[] = []; // Takt des letzten Wechsels je Teilchen
{
  let z = new Int8Array(START + DAZU).fill(-1);
  const w = new Int16Array(START + DAZU).fill(-100);
  for (let i = 0; i < START; i++) z[i] = 0;
  for (let s = 0; s < TAKTE; s++) {
    z = z.slice();
    if (s === ZUGABE) for (let i = START; i < START + DAZU; i++) z[i] = 0;
    for (let i = 0; i < z.length; i++) {
      if (z[i] === 0 && r() < 0.03) { z[i] = 1; w[i] = s; }
      else if (z[i] === 1 && r() < 0.015) { z[i] = 0; w[i] = s; }
    }
    SIM.push(z);
    WECHSEL.push(w.slice());
  }
}
const ANZ = SIM.map((z) => { let a = 0, b = 0; z.forEach((v) => { if (v === 0) a++; else if (v === 1) b++; }); return [a, b]; });
const r2 = zufall(5);
const BAHN = Array.from({ length: START + DAZU }, () => ({ x: r2(), y: r2(), vx: 0.06 + r2() * 0.1, vy: 0.05 + r2() * 0.1 }));
const zick = (u: number) => { const f = ((u % 2) + 2) % 2; return f < 1 ? f : 2 - f; };

export function Gleichgewicht() {
  const dauer = TAKTE * TAKT;
  const W = 340, BOX = 150, GH = 150;
  return (
    <Buehne
      titel="Dynamisches Gleichgewicht und Le Chatelier"
      dauer={dauer}
      standbild={0.45}
      schritte={[
        { ab: 0, text: 'Am Anfang gibt es nur $\\mathrm A$. Es läuft $\\mathrm A \\rightleftharpoons \\mathrm B$: Sobald $\\mathrm B$ da ist, reagiert es auch zurück.' },
        { ab: 3, text: 'Hin- und Rückreaktion laufen gleich schnell: Die Anzahlen bleiben im Mittel konstant, die Teilchen wechseln weiter.' },
        { ab: ZUGABE * TAKT, text: 'Es wird $\\mathrm A$ zugegeben. Das Gleichgewicht ist gestört.' },
        { ab: ZUGABE * TAKT + 1.5, text: 'Le Chatelier: Das System weicht aus und bildet mehr $\\mathrm B$, bis wieder $K = \\frac{c(\\mathrm B)}{c(\\mathrm A)} = 2$ gilt.' },
      ]}
    >
      {(t) => {
        const s = Math.min(TAKTE - 1, Math.max(0, Math.floor(t / TAKT)));
        const z = SIM[s], w = WECHSEL[s];
        const zug = sanft(fenster(t, ZUGABE * TAKT, ZUGABE * TAKT + 0.8));
        const sx = (k: number) => 30 + (k / TAKTE) * (W - 40);
        const sy = (n: number) => BOX + 20 + GH - 18 - (n / 70) * (GH - 30);
        const linie = (j: 0 | 1) => ANZ.slice(0, s + 1).map((a, k) => `${k ? 'L' : 'M'}${sx(k).toFixed(1)},${sy(a[j]).toFixed(1)}`).join('');
        return (
          <svg viewBox={`0 0 ${W} ${BOX + 20 + GH}`} className="w-full" role="img" aria-label={`${ANZ[s][0]} Teilchen A, ${ANZ[s][1]} Teilchen B`}>
            <rect x={20} y={6} width={W - 40} height={BOX} rx={10} fill={C.grund} stroke={C.gitter} />
            {BAHN.map((b, i) => {
              if (z[i] < 0) return null;
              const neu = i >= START ? zug : 1;
              const x = 30 + zick(b.x * 2 + b.vx * t) * (W - 60);
              const y0 = 16 + zick(b.y * 2 + b.vy * t) * (BOX - 20);
              const y = i >= START ? -10 + (y0 + 10) * neu : y0;
              const frisch = s - w[i] < 6;
              return (
                <g key={i}>
                  {frisch && <circle cx={x} cy={y} r={9} fill="none" stroke={LILA} strokeWidth={1.5} opacity={1 - (s - w[i]) / 6} />}
                  <circle cx={x} cy={y} r={4.2} fill={z[i] === 0 ? PETROL : GOLD} />
                </g>
              );
            })}
            <g fontSize={11} fill={C.text}>
              <circle cx={30} cy={BOX + 18} r={4.5} fill={PETROL} /><text x={38} y={BOX + 22}>A: <tspan fontWeight={700}>{ANZ[s][0]}</tspan></text>
              <circle cx={96} cy={BOX + 18} r={4.5} fill={GOLD} /><text x={104} y={BOX + 22}>B: <tspan fontWeight={700}>{ANZ[s][1]}</tspan></text>
              <text x={W - 20} y={BOX + 22} textAnchor="end" fill={C.leise}>B : A = {ANZ[s][0] ? (ANZ[s][1] / ANZ[s][0]).toFixed(1).replace('.', ',') : '–'}</text>
            </g>
            <line x1={30} x2={30} y1={BOX + 32} y2={sy(0)} stroke={C.achse} />
            <line x1={30} x2={W - 10} y1={sy(0)} y2={sy(0)} stroke={C.achse} />
            <text x={W - 10} y={sy(0) + 13} fontSize={10} textAnchor="end" fill={C.leise}>Zeit</text>
            <text x={26} y={BOX + 40} fontSize={10} textAnchor="end" fill={C.leise}>n</text>
            <line x1={sx(ZUGABE)} x2={sx(ZUGABE)} y1={BOX + 32} y2={sy(0)} stroke={LILA} strokeDasharray="3 3" opacity={s >= ZUGABE ? 1 : 0} />
            {s >= ZUGABE && <text x={sx(ZUGABE) + 3} y={BOX + 42} fontSize={10} fill={LILA}>+ 30 A</text>}
            <path d={linie(0)} fill="none" stroke={PETROL} strokeWidth={2} />
            <path d={linie(1)} fill="none" stroke={GOLD} strokeWidth={2} />
          </svg>
        );
      }}
    </Buehne>
  );
}
