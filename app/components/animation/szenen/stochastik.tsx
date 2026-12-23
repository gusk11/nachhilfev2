'use client';

import { Buehne, fenster, sanft } from '../Zeit';

// Stochastik: Galton-Brett, Binomialverteilung. Zufall mit festem Startwert, damit jede Schleife gleich aussieht.

export function zufall(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let x = Math.imul(s ^ (s >>> 15), 1 | s);
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}
const binom = (n: number, k: number) => {
  let r = 1;
  for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i;
  return r;
};
export const BUNT = ['#e4572e', '#f3a712', '#e8c547', '#6cc551', '#29bf9f', '#2e86ab', '#5b5fc7', '#a24bc9', '#d93f87'];

const REIHEN = 8;
const KUGELN = 80;
const ABSTAND = 0.1; // s zwischen zwei Kugeln
const PRO_REIHE = 0.16;
// Startwert per Chi²-Test gewählt: typische Stichprobe, nah an B(8; 0,5), mit einer seltenen Kugel in Fach 0
const r0 = zufall(371);
const WEGE = Array.from({ length: KUGELN }, () => Array.from({ length: REIHEN }, (): number => (r0() < 0.5 ? 0 : 1)));

export function GaltonBrett({ variante = 'bunt' }: { variante?: 'bunt' | 'konfetti' | 'ruhig' }) {
  const dauer = 16;
  const W = 340, H = 450;
  const dx = 30, dy = 21, top = 26;
  const unten = top + REIHEN * dy + 10;
  const fach = (k: number) => W / 2 + (k - REIHEN / 2) * dx;
  const r = 3.5;
  const schrittH = 6.9;
  const bunt = variante !== 'ruhig';
  return (
    <Buehne
      titel="Galton-Brett und Binomialverteilung"
      dauer={dauer}
      standbild={0.85}
      schritte={[
        { ab: 0, text: 'Jede Kugel trifft auf 8 Nägel und fällt jeweils mit p = 0,5 nach links oder rechts.' },
        { ab: 4, text: 'Die Anzahl k der Rechts-Sprünge bestimmt das Fach: 0 bis 8.' },
        { ab: 10.5, text: 'Gestrichelt: was B(8; 0,5) erwartet, P(X = k) = (8 über k) · 0,5⁸. Die Stichprobe weicht nur wenig ab.' },
      ]}
    >
      {(t) => {
        const hoehen = Array(REIHEN + 1).fill(0);
        const kugeln: React.ReactNode[] = [];
        for (let i = 0; i < KUGELN; i++) {
          const s = t - i * ABSTAND;
          if (s < 0) break;
          const weg = WEGE[i];
          const k = weg.reduce((a, b) => a + b, 0);
          const farbe = variante === 'bunt' ? BUNT[k] : variante === 'konfetti' ? BUNT[(i * 5) % BUNT.length] : '#2f6f84';
          const fallZeit = REIHEN * PRO_REIHE;
          let x: number, y: number;
          if (s < fallZeit) {
            const reihe = Math.floor(s / PRO_REIHE);
            const f = (s - reihe * PRO_REIHE) / PRO_REIHE;
            const vorher = weg.slice(0, reihe).reduce((a, b) => a + b, 0);
            const x0 = W / 2 + (vorher - reihe / 2) * dx;
            const x1 = x0 + (weg[reihe] ? dx / 2 : -dx / 2);
            x = x0 + (x1 - x0) * f;
            y = top + reihe * dy + f * dy - Math.sin(f * Math.PI) * 7;
          } else {
            const stapel = hoehen[k];
            const ziel = H - 30 - stapel * schrittH - r;
            const f = Math.min(1, (s - fallZeit) / 0.25);
            x = fach(k) + ((stapel % 2) - 0.5) * (f >= 1 ? 1.6 : 0);
            y = unten + (ziel - unten) * f * f;
            if (f >= 1) hoehen[k]++;
            else hoehen[k] += 0;
          }
          kugeln.push(<circle key={i} cx={x} cy={y} r={r} fill={farbe} stroke={bunt ? 'rgba(0,0,0,.18)' : '#fff'} strokeWidth={bunt ? 0.6 : 1} />);
        }
        const kurve = sanft(fenster(t, 10.5, 12));
        const balkenH = (k: number) => KUGELN * (binom(REIHEN, k) / 2 ** REIHEN) * schrittH;
        return (
          <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto block" role="img" aria-label="Galton-Brett">
            {Array.from({ length: REIHEN }, (_, reihe) =>
              Array.from({ length: reihe + 1 }, (_, j) => <circle key={`${reihe}-${j}`} cx={W / 2 + (j - reihe / 2) * dx} cy={top + reihe * dy + dy / 2 + 2} r={2.6} fill={bunt ? '#5b6266' : '#8f9a9e'} />),
            )}
            {Array.from({ length: REIHEN + 2 }, (_, k) => (
              <line key={k} x1={fach(k) - dx / 2} x2={fach(k) - dx / 2} y1={unten + 8} y2={H - 30} stroke="#c9ccc6" strokeWidth={1.2} />
            ))}
            <line x1={fach(0) - dx / 2} x2={fach(REIHEN) + dx / 2} y1={H - 30} y2={H - 30} stroke="#161719" strokeWidth={1.4} />
            {kugeln}
            {kurve > 0 &&
              Array.from({ length: REIHEN + 1 }, (_, k) => (
                <rect key={k} x={fach(k) - dx / 2 + 2} y={H - 30 - balkenH(k)} width={dx - 4} height={balkenH(k)} fill="none" stroke={bunt ? '#161719' : '#c98a22'} strokeWidth={2} strokeDasharray={bunt ? '4 3' : undefined} opacity={kurve} />
              ))}
            {Array.from({ length: REIHEN + 1 }, (_, k) => (
              <text key={k} x={fach(k)} y={H - 12} textAnchor="middle" fontSize={12} fontWeight={600} fill={variante === 'bunt' ? BUNT[k] : '#5f5f5c'}>
                {k}
              </text>
            ))}
          </svg>
        );
      }}
    </Buehne>
  );
}
