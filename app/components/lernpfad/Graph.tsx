'use client';

import { useRef } from 'react';

// Kleines Koordinatensystem im LearnSum-Stil (Karopapier, Achsen in Tinte, Kurven in Petrol).
// Alles in Weltkoordinaten; die Umrechnung macht `toPx`.

export type Kurve = { f: (x: number) => number; farbe?: string; breite?: number; gestrichelt?: boolean };
export type Punkt = { x: number; y: number; farbe?: string; r?: number; label?: string };
export type Linie = { x1: number; y1: number; x2: number; y2: number; farbe?: string; gestrichelt?: boolean; breite?: number };

export const PETROL = '#2f6f84';
export const GOLD = '#d69a35';
export const ROT = '#d24b3a';
const TINTE = '#161719';

export function Graph({
  x = [-3, 3],
  y = [-3, 3],
  kurven = [],
  punkte = [],
  linien = [],
  breite = 340,
  hoehe = 260,
  onTipp,
  markiert,
  className = '',
}: {
  x?: [number, number];
  y?: [number, number];
  kurven?: Kurve[];
  punkte?: Punkt[];
  linien?: Linie[];
  breite?: number;
  hoehe?: number;
  /** Tippen auf die Fläche: Weltkoordinaten */
  onTipp?: (wx: number, wy: number) => void;
  /** Tipp-Markierung (z. B. wohin der Schüler getippt hat) */
  markiert?: Punkt | null;
  className?: string;
}) {
  const ref = useRef<SVGSVGElement>(null);
  const R = 18; // Rand
  const sx = (v: number) => R + ((v - x[0]) / (x[1] - x[0])) * (breite - 2 * R);
  const sy = (v: number) => hoehe - R - ((v - y[0]) / (y[1] - y[0])) * (hoehe - 2 * R);

  const gitter: React.ReactNode[] = [];
  for (let gx = Math.ceil(x[0]); gx <= x[1]; gx++)
    gitter.push(<line key={`gx${gx}`} x1={sx(gx)} x2={sx(gx)} y1={R / 2} y2={hoehe - R / 2} stroke="#e8e7e3" strokeWidth={1} />);
  for (let gy = Math.ceil(y[0]); gy <= y[1]; gy++)
    gitter.push(<line key={`gy${gy}`} y1={sy(gy)} y2={sy(gy)} x1={R / 2} x2={breite - R / 2} stroke="#e8e7e3" strokeWidth={1} />);

  const pfad = (k: Kurve) => {
    const n = 160;
    let d = '';
    let auf = false;
    for (let i = 0; i <= n; i++) {
      const wx = x[0] + ((x[1] - x[0]) * i) / n;
      const wy = k.f(wx);
      if (!Number.isFinite(wy) || wy < y[0] - 2 || wy > y[1] + 2) {
        auf = false;
        continue;
      }
      d += `${auf ? 'L' : 'M'}${sx(wx).toFixed(1)} ${sy(wy).toFixed(1)}`;
      auf = true;
    }
    return d;
  };

  const tipp = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!onTipp || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    const px = ((e.clientX - r.left) / r.width) * breite;
    const py = ((e.clientY - r.top) / r.height) * hoehe;
    onTipp(x[0] + ((px - R) / (breite - 2 * R)) * (x[1] - x[0]), y[0] + ((hoehe - R - py) / (hoehe - 2 * R)) * (y[1] - y[0]));
  };

  const ax = Math.min(Math.max(0, x[0]), x[1]);
  const ay = Math.min(Math.max(0, y[0]), y[1]);

  return (
    <svg
      ref={ref}
      viewBox={`0 0 ${breite} ${hoehe}`}
      className={`lp-graph w-full h-auto block rounded-xl bg-white ${onTipp ? 'cursor-crosshair' : ''} ${className}`}
      onPointerDown={tipp}
      role="img"
      aria-label="Koordinatensystem"
    >
      <defs>
        <clipPath id="lp-clip">
          <rect x={R / 2} y={R / 2} width={breite - R} height={hoehe - R} />
        </clipPath>
        <marker id="lp-pfeil" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0 0 10 5 0 10z" fill={TINTE} />
        </marker>
      </defs>
      {gitter}
      <line x1={R / 2} x2={breite - R / 2} y1={sy(ay)} y2={sy(ay)} stroke={TINTE} strokeWidth={1.4} markerEnd="url(#lp-pfeil)" />
      <line y1={hoehe - R / 2} y2={R / 2} x1={sx(ax)} x2={sx(ax)} stroke={TINTE} strokeWidth={1.4} markerEnd="url(#lp-pfeil)" />
      <text x={breite - R / 2 - 2} y={sy(ay) + 14} fontSize={11} textAnchor="end" fill="#5f5f5c">x</text>
      <text x={sx(ax) + 6} y={R / 2 + 8} fontSize={11} fill="#5f5f5c">y</text>
      {[x[0] + 1, x[1] - 1].map((t) => Math.round(t)).filter((t) => t !== 0).map((t) => (
        <text key={`tx${t}`} x={sx(t)} y={sy(ay) + 14} fontSize={10} textAnchor="middle" fill="#8a8c90">{t}</text>
      ))}
      <g clipPath="url(#lp-clip)">
        {linien.map((l, i) => (
          <line key={`l${i}`} x1={sx(l.x1)} y1={sy(l.y1)} x2={sx(l.x2)} y2={sy(l.y2)} stroke={l.farbe ?? GOLD} strokeWidth={l.breite ?? 2} strokeDasharray={l.gestrichelt ? '5 5' : undefined} strokeLinecap="round" />
        ))}
        {kurven.map((k, i) => (
          <path key={`k${i}`} d={pfad(k)} fill="none" stroke={k.farbe ?? PETROL} strokeWidth={k.breite ?? 2.6} strokeDasharray={k.gestrichelt ? '6 6' : undefined} strokeLinecap="round" strokeLinejoin="round" />
        ))}
      </g>
      {[...punkte, ...(markiert ? [markiert] : [])].map((p, i) => (
        <g key={`p${i}`}>
          <circle cx={sx(p.x)} cy={sy(p.y)} r={p.r ?? 5.5} fill={p.farbe ?? PETROL} stroke="#fff" strokeWidth={2} />
          {p.label && (
            <text x={sx(p.x) + 9} y={sy(p.y) - 9} fontSize={12} fontWeight={600} fill={TINTE}>
              {p.label}
            </text>
          )}
        </g>
      ))}
    </svg>
  );
}
