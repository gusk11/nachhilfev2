'use client';

import { useId, useRef } from 'react';

// Kleines Koordinatensystem im LearnSum-Stil (Karopapier, Achsen in Tinte, Kurven in Petrol).
// Alles in Weltkoordinaten; die Umrechnung macht sx/sy.

export type Kurve = { f: (x: number) => number; farbe?: string; breite?: number; gestrichelt?: boolean; label?: string; labelX?: number };
export type Punkt = { x: number; y: number; farbe?: string; r?: number; label?: string; hohl?: boolean };
export type Linie = { x1: number; y1: number; x2: number; y2: number; farbe?: string; gestrichelt?: boolean; breite?: number; pfeil?: boolean };
/** Fläche zwischen f und g (ohne g: x-Achse) von `von` bis `bis` */
export type Flaeche = { f: (x: number) => number; g?: (x: number) => number; von: number; bis: number; farbe?: string; deckkraft?: number };
export type Rechteck = { x1: number; y1: number; x2: number; y2: number; farbe?: string; deckkraft?: number; rand?: string };
export type Text = { x: number; y: number; text: string; farbe?: string; groesse?: number; mitte?: boolean };

export const PETROL = '#2f6f84';
export const GOLD = '#d69a35';
export const ROT = '#d24b3a';
export const GRUEN = '#2f8a55';
export const LILA = '#7b4fc9';
const TINTE = '#161719';

/** schöner Rasterabstand (1, 2, 5 · 10^k) für einen Bereich */
function schoen(spanne: number, ziel = 8) {
  const roh = spanne / ziel;
  const p = 10 ** Math.floor(Math.log10(roh));
  const m = roh / p;
  return (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * p;
}
const zahl = (v: number) => (Math.abs(v) < 1e-9 ? '0' : String(+v.toFixed(3)).replace('.', ','));

export function Graph({
  x = [-3, 3],
  y = [-3, 3],
  kurven = [],
  punkte = [],
  linien = [],
  flaechen = [],
  rechtecke = [],
  texte = [],
  schritt,
  breite = 340,
  hoehe = 260,
  onTipp,
  markiert,
  className = '',
  dunkel = false,
  titel,
  achseX = 'x',
  achseY = 'y',
}: {
  x?: [number, number];
  y?: [number, number];
  kurven?: Kurve[];
  punkte?: Punkt[];
  linien?: Linie[];
  flaechen?: Flaeche[];
  rechtecke?: Rechteck[];
  texte?: Text[];
  /** Rasterabstand [x, y]; ohne Angabe automatisch */
  schritt?: [number, number];
  breite?: number;
  hoehe?: number;
  /** Tippen auf die Fläche: Weltkoordinaten */
  onTipp?: (wx: number, wy: number) => void;
  /** Tipp-Markierung (z. B. wohin der Schüler getippt hat) */
  markiert?: Punkt | null;
  className?: string;
  /** dunkler Grund mit blauem Gitter (Animationen im Stil 3Blue1Brown) */
  dunkel?: boolean;
  /** kleine Überschrift oben links im Graphen */
  titel?: string;
  /** Achsenbeschriftung, z. B. „V in mL“ und „pH“ */
  achseX?: string;
  achseY?: string;
}) {
  const T = dunkel ? '#ece9e2' : TINTE, HALO = dunkel ? '#0f1115' : '#fff', GIT = dunkel ? '#1f4b5a' : '#e8e7e3', LEISE = dunkel ? '#8b96a3' : '#8a8c90', ACHSTXT = dunkel ? '#8b96a3' : '#5f5f5c';
  const ref = useRef<SVGSVGElement>(null);
  const uid = useId().replace(/:/g, '');
  const R = 18; // Rand
  const sx = (v: number) => R + ((v - x[0]) / (x[1] - x[0])) * (breite - 2 * R);
  const sy = (v: number) => hoehe - R - ((v - y[0]) / (y[1] - y[0])) * (hoehe - 2 * R);
  const [stx, sty] = schritt ?? [schoen(x[1] - x[0], (breite / 340) * 8), schoen(y[1] - y[0], (hoehe / 260) * 6)];

  const ax = Math.min(Math.max(0, x[0]), x[1]);
  const ay = Math.min(Math.max(0, y[0]), y[1]);

  const gitter: React.ReactNode[] = [];
  const marken: React.ReactNode[] = [];
  for (let k = Math.ceil(x[0] / stx); k * stx <= x[1] + 1e-9; k++) {
    const gx = k * stx;
    gitter.push(<line key={`gx${k}`} x1={sx(gx)} x2={sx(gx)} y1={R / 2} y2={hoehe - R / 2} stroke={GIT} strokeWidth={1} />);
    if (k !== 0 && gx > x[0] + stx * 0.3 && gx < x[1] - stx * 0.3)
      marken.push(
        <text key={`tx${k}`} x={sx(gx)} y={Math.min(sy(ay) + 13, hoehe - 3)} fontSize={9.5} textAnchor="middle" fill={LEISE}>
          {zahl(gx)}
        </text>,
      );
  }
  for (let k = Math.ceil(y[0] / sty); k * sty <= y[1] + 1e-9; k++) {
    const gy = k * sty;
    gitter.push(<line key={`gy${k}`} y1={sy(gy)} y2={sy(gy)} x1={R / 2} x2={breite - R / 2} stroke={GIT} strokeWidth={1} />);
    if (k !== 0 && gy > y[0] + sty * 0.3 && gy < y[1] - sty * 0.3)
      marken.push(
        <text key={`ty${k}`} x={sx(ax) - 4} y={sy(gy) + 3} fontSize={9.5} textAnchor="end" fill={LEISE}>
          {zahl(gy)}
        </text>,
      );
  }

  const n = 200;
  const pfad = (k: Kurve) => {
    let d = '';
    let auf = false;
    const spanne = y[1] - y[0];
    for (let i = 0; i <= n; i++) {
      const wx = x[0] + ((x[1] - x[0]) * i) / n;
      const wy = k.f(wx);
      if (!Number.isFinite(wy) || wy < y[0] - spanne || wy > y[1] + spanne) {
        auf = false;
        continue;
      }
      d += `${auf ? 'L' : 'M'}${sx(wx).toFixed(1)} ${sy(wy).toFixed(1)}`;
      auf = true;
    }
    return d;
  };
  const klemm = (v: number) => Math.max(y[0] - (y[1] - y[0]), Math.min(y[1] + (y[1] - y[0]), v));
  const flaechenPfad = (fl: Flaeche) => {
    const a = Math.max(fl.von, x[0]);
    const b = Math.min(fl.bis, x[1]);
    if (b <= a) return '';
    const m = 120;
    const oben: string[] = [];
    const unten: string[] = [];
    for (let i = 0; i <= m; i++) {
      const wx = a + ((b - a) * i) / m;
      const f = fl.f(wx);
      const g = fl.g ? fl.g(wx) : 0;
      if (!Number.isFinite(f) || !Number.isFinite(g)) continue;
      oben.push(`${sx(wx).toFixed(1)} ${sy(klemm(f)).toFixed(1)}`);
      unten.unshift(`${sx(wx).toFixed(1)} ${sy(klemm(g)).toFixed(1)}`);
    }
    return oben.length ? `M${oben.join('L')}L${unten.join('L')}Z` : '';
  };

  const tipp = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!onTipp || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    const px = ((e.clientX - r.left) / r.width) * breite;
    const py = ((e.clientY - r.top) / r.height) * hoehe;
    onTipp(x[0] + ((px - R) / (breite - 2 * R)) * (x[1] - x[0]), y[0] + ((hoehe - R - py) / (hoehe - 2 * R)) * (y[1] - y[0]));
  };

  return (
    <svg
      ref={ref}
      viewBox={`0 0 ${breite} ${hoehe}`}
      className={`lp-graph w-full h-auto block rounded-xl ${dunkel ? 'bg-[#0f1115]' : 'bg-white'} ${onTipp ? 'cursor-crosshair' : ''} ${className}`}
      onPointerDown={tipp}
      role="img"
      aria-label={titel ?? 'Koordinatensystem'}
    >
      <defs>
        <clipPath id={`c${uid}`}>
          <rect x={R / 2} y={R / 2} width={breite - R} height={hoehe - R} />
        </clipPath>
        <marker id={`p${uid}`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0 0 10 5 0 10z" fill={T} />
        </marker>
        <marker id={`g${uid}`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M0 0 10 5 0 10z" fill="context-stroke" />
        </marker>
      </defs>
      {gitter}
      <g clipPath={`url(#c${uid})`}>
        {flaechen.map((fl, i) => (
          <path key={`f${i}`} d={flaechenPfad(fl)} fill={fl.farbe ?? GOLD} fillOpacity={fl.deckkraft ?? 0.28} />
        ))}
        {rechtecke.map((r, i) => (
          <rect
            key={`r${i}`}
            x={Math.min(sx(r.x1), sx(r.x2))}
            y={Math.min(sy(r.y1), sy(r.y2))}
            width={Math.abs(sx(r.x2) - sx(r.x1))}
            height={Math.abs(sy(r.y2) - sy(r.y1))}
            fill={r.farbe ?? GOLD}
            fillOpacity={r.deckkraft ?? 0.3}
            stroke={r.rand ?? r.farbe ?? GOLD}
            strokeWidth={1.2}
          />
        ))}
      </g>
      <line x1={R / 2} x2={breite - R / 2} y1={sy(ay)} y2={sy(ay)} stroke={T} strokeWidth={1.4} markerEnd={`url(#p${uid})`} />
      <line y1={hoehe - R / 2} y2={R / 2} x1={sx(ax)} x2={sx(ax)} stroke={T} strokeWidth={1.4} markerEnd={`url(#p${uid})`} />
      <text x={breite - R / 2 - 2} y={sy(ay) - 5} fontSize={11} textAnchor="end" fill={ACHSTXT}>{achseX}</text>
      <text x={sx(ax) + 6} y={R / 2 + 8} fontSize={11} fill={ACHSTXT}>{achseY}</text>
      {marken}
      {titel && (
        <text x={R} y={R + 4} fontSize={12} fontWeight={600} fill={PETROL}>
          {titel}
        </text>
      )}
      <g clipPath={`url(#c${uid})`}>
        {linien.map((l, i) => (
          <line
            key={`l${i}`}
            x1={sx(l.x1)}
            y1={sy(l.y1)}
            x2={sx(l.x2)}
            y2={sy(l.y2)}
            stroke={l.farbe ?? GOLD}
            strokeWidth={l.breite ?? 2}
            strokeDasharray={l.gestrichelt ? '5 5' : undefined}
            strokeLinecap="round"
            markerEnd={l.pfeil ? `url(#g${uid})` : undefined}
          />
        ))}
        {kurven.map((k, i) => (
          <path key={`k${i}`} d={pfad(k)} fill="none" stroke={k.farbe ?? PETROL} strokeWidth={k.breite ?? 2.6} strokeDasharray={k.gestrichelt ? '6 6' : undefined} strokeLinecap="round" strokeLinejoin="round" />
        ))}
      </g>
      {kurven
        .filter((k) => k.label)
        .map((k, i) => {
          const lx = k.labelX ?? x[1] - (x[1] - x[0]) * 0.08;
          const ly = k.f(lx);
          if (!Number.isFinite(ly)) return null;
          const py = Math.max(R + 4, Math.min(hoehe - R - 4, sy(ly) - 8));
          return (
            <text key={`kl${i}`} x={sx(lx)} y={py} fontSize={13} fontWeight={700} fontStyle="italic" textAnchor="middle" fill={k.farbe ?? PETROL} stroke={HALO} strokeWidth={3} paintOrder="stroke">
              {k.label}
            </text>
          );
        })}
      {texte.map((t, i) => (
        <text key={`t${i}`} x={sx(t.x)} y={sy(t.y)} fontSize={t.groesse ?? 12} fontWeight={600} textAnchor={t.mitte ? 'middle' : 'start'} fill={t.farbe ?? T} stroke={HALO} strokeWidth={3} paintOrder="stroke">
          {t.text}
        </text>
      ))}
      {[...punkte, ...(markiert ? [markiert] : [])].map((p, i) =>
        p.x < x[0] || p.x > x[1] || p.y < y[0] || p.y > y[1] ? null : (
          <g key={`p${i}`}>
            <circle cx={sx(p.x)} cy={sy(p.y)} r={p.r ?? 5.5} fill={p.hohl ? '#fff' : (p.farbe ?? PETROL)} stroke={p.hohl ? (p.farbe ?? PETROL) : '#fff'} strokeWidth={2} />
            {p.label && (
              <text x={sx(p.x) + 9} y={sy(p.y) - 9} fontSize={12} fontWeight={600} fill={T} stroke={HALO} strokeWidth={3} paintOrder="stroke">
                {p.label}
              </text>
            )}
          </g>
        ),
      )}
    </svg>
  );
}
