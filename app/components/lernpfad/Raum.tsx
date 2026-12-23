'use client';

import { useRef, useState } from 'react';
import { GOLD, PETROL } from './Graph';

// 3D-Koordinatensystem wie in der Schule: x1 nach vorn links, x2 nach rechts, x3 nach oben.
// Parallelprojektion mit Drehung per Ziehen. Alles in Weltkoordinaten (x1, x2, x3).

export type V3 = [number, number, number];
export type RaumPunkt = { p: V3; label?: string; farbe?: string; hohl?: boolean; r?: number };
export type RaumPfeil = { von?: V3; nach: V3; label?: string; farbe?: string; gestrichelt?: boolean; breite?: number };
/** Gerade x = p + t·u, gezeichnet für t im Bereich */
export type RaumGerade = { p: V3; u: V3; t?: [number, number]; label?: string; farbe?: string; gestrichelt?: boolean };
/** Ebene x = p + r·u + s·v als Parallelogramm mit Gitter */
export type RaumEbene = { p: V3; u: V3; v: V3; r?: [number, number]; s?: [number, number]; label?: string; farbe?: string; deckkraft?: number; gitter?: boolean };
/** Streckenzug (z. B. Weg entlang der Achsen zu einem Punkt) */
export type RaumWeg = { punkte: V3[]; farbe?: string; gestrichelt?: boolean; breite?: number };

export type Szene = {
  punkte?: RaumPunkt[];
  pfeile?: RaumPfeil[];
  geraden?: RaumGerade[];
  ebenen?: RaumEbene[];
  wege?: RaumWeg[];
  /** halbe Achsenlänge */
  L?: number;
  /** Start-Blickwinkel in Grad */
  drehung?: number;
  neigung?: number;
  hoehe?: number;
  titel?: string;
};

const TINTE = '#161719';
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const mul = (k: number, a: V3): V3 => [k * a[0], k * a[1], k * a[2]];

export function Raum({ punkte = [], pfeile = [], geraden = [], ebenen = [], wege = [], L = 5, drehung = -35, neigung = 22, hoehe = 300, titel, className = '' }: Szene & { className?: string }) {
  const [blick, setBlick] = useState({ a: (drehung * Math.PI) / 180, b: (neigung * Math.PI) / 180 });
  const zieh = useRef<{ x: number; y: number; a: number; b: number } | null>(null);
  const B = 340;
  const H = hoehe;
  const k = Math.min(B, H) / (1.95 * L);

  // Projektion: X = x2 (rechts), Y = x3 (oben), Z = x1 (zum Betrachter)
  const proj = (q: V3) => {
    const [x1, x2, x3] = q;
    const ca = Math.cos(blick.a), sa = Math.sin(blick.a), cb = Math.cos(blick.b), sb = Math.sin(blick.b);
    const X = x2 * ca + x1 * sa;
    const Z = -x2 * sa + x1 * ca;
    const oben = x3 * cb - Z * sb;
    return { x: B / 2 + X * k, y: H / 2 + 0.08 * H - oben * k, t: Z * cb + x3 * sb };
  };
  const P = (q: V3) => {
    const r = proj(q);
    return `${r.x.toFixed(1)},${r.y.toFixed(1)}`;
  };

  const achsen: { e: V3; name: string }[] = [
    { e: [1, 0, 0], name: 'x₁' },
    { e: [0, 1, 0], name: 'x₂' },
    { e: [0, 0, 1], name: 'x₃' },
  ];

  const start = (e: React.PointerEvent) => {
    (e.currentTarget as Element).setPointerCapture(e.pointerId);
    zieh.current = { x: e.clientX, y: e.clientY, a: blick.a, b: blick.b };
  };
  const bewege = (e: React.PointerEvent) => {
    const z = zieh.current;
    if (!z) return;
    setBlick({ a: z.a + (e.clientX - z.x) * 0.01, b: Math.max(-0.2, Math.min(1.4, z.b + (e.clientY - z.y) * 0.01)) });
  };

  const pfeilKopf = (von: V3, nach: V3, farbe: string, w: number) => {
    const a = proj(von), b = proj(nach);
    const dx = b.x - a.x, dy = b.y - a.y;
    const l = Math.hypot(dx, dy);
    if (l < 1) return null;
    const ux = dx / l, uy = dy / l;
    const s = 7 + w * 1.5;
    return <path d={`M${b.x},${b.y}L${b.x - ux * s - uy * s * 0.5},${b.y - uy * s + ux * s * 0.5}L${b.x - ux * s + uy * s * 0.5},${b.y - uy * s - ux * s * 0.5}Z`} fill={farbe} />;
  };

  // Ebenen nach Tiefe sortiert (hinten zuerst)
  const ebenenSortiert = [...ebenen].sort((e1, e2) => proj(e1.p).t - proj(e2.p).t);

  return (
    <div className={`relative ${className}`}>
      <svg
        viewBox={`0 0 ${B} ${H}`}
        className="lp-graph w-full h-auto block rounded-xl bg-white border border-[var(--line)] cursor-grab active:cursor-grabbing select-none"
        style={{ touchAction: 'none' }}
        onPointerDown={start}
        onPointerMove={bewege}
        onPointerUp={() => (zieh.current = null)}
        onPointerCancel={() => (zieh.current = null)}
        role="img"
        aria-label={titel ?? '3D-Koordinatensystem, zum Drehen ziehen'}
      >
        {/* Achsen */}
        {achsen.map(({ e, name }) => {
          const ende = mul(L, e);
          const q = proj(ende);
          const marken = [];
          for (let i = 1; i < L; i++) {
            const m = proj(mul(i, e));
            marken.push(<circle key={i} cx={m.x} cy={m.y} r={1.6} fill="#9a9b97" />);
          }
          return (
            <g key={name}>
              <line x1={proj(mul(-L * 0.35, e)).x} y1={proj(mul(-L * 0.35, e)).y} x2={q.x} y2={q.y} stroke={TINTE} strokeWidth={1.3} />
              {pfeilKopf([0, 0, 0], ende, TINTE, 0)}
              {marken}
              <text x={q.x + (q.x >= B / 2 ? 6 : -6)} y={q.y + (name === 'x₃' ? -6 : 14)} fontSize={13} fontStyle="italic" textAnchor={q.x >= B / 2 ? 'start' : 'end'} fill="#5f5f5c">
                {name}
              </text>
            </g>
          );
        })}
        {/* Ebenen */}
        {ebenenSortiert.map((e, i) => {
          const [r0, r1] = e.r ?? [-1.5, 1.5];
          const [s0, s1] = e.s ?? [-1.5, 1.5];
          const ecke = (r: number, s: number) => add(e.p, add(mul(r, e.u), mul(s, e.v)));
          const farbe = e.farbe ?? PETROL;
          const linien = [];
          if (e.gitter !== false) {
            for (let j = Math.ceil(r0); j <= r1; j++) linien.push(<polyline key={`r${j}`} points={`${P(ecke(j, s0))} ${P(ecke(j, s1))}`} stroke={farbe} strokeOpacity={0.35} strokeWidth={0.8} />);
            for (let j = Math.ceil(s0); j <= s1; j++) linien.push(<polyline key={`s${j}`} points={`${P(ecke(r0, j))} ${P(ecke(r1, j))}`} stroke={farbe} strokeOpacity={0.35} strokeWidth={0.8} />);
          }
          const l = proj(ecke(r1, s1));
          return (
            <g key={`e${i}`}>
              <polygon points={`${P(ecke(r0, s0))} ${P(ecke(r1, s0))} ${P(ecke(r1, s1))} ${P(ecke(r0, s1))}`} fill={farbe} fillOpacity={e.deckkraft ?? 0.16} stroke={farbe} strokeOpacity={0.7} strokeWidth={1.2} />
              {linien}
              {e.label && (
                <text x={l.x + 4} y={l.y - 4} fontSize={14} fontWeight={700} fontStyle="italic" fill={farbe} stroke="#fff" strokeWidth={3} paintOrder="stroke">
                  {e.label}
                </text>
              )}
            </g>
          );
        })}
        {/* Wege */}
        {wege.map((w, i) => (
          <polyline key={`w${i}`} points={w.punkte.map(P).join(' ')} fill="none" stroke={w.farbe ?? GOLD} strokeWidth={w.breite ?? 2} strokeDasharray={w.gestrichelt === false ? undefined : '5 4'} strokeLinecap="round" />
        ))}
        {/* Geraden */}
        {geraden.map((g, i) => {
          const [t0, t1] = g.t ?? [-3, 3];
          const a = add(g.p, mul(t0, g.u));
          const b = add(g.p, mul(t1, g.u));
          const l = proj(b);
          return (
            <g key={`g${i}`}>
              <polyline points={`${P(a)} ${P(b)}`} stroke={g.farbe ?? PETROL} strokeWidth={2.6} strokeDasharray={g.gestrichelt ? '7 6' : undefined} strokeLinecap="round" />
              {g.label && (
                <text x={l.x + 5} y={l.y - 5} fontSize={14} fontWeight={700} fontStyle="italic" fill={g.farbe ?? PETROL} stroke="#fff" strokeWidth={3} paintOrder="stroke">
                  {g.label}
                </text>
              )}
            </g>
          );
        })}
        {/* Pfeile */}
        {pfeile.map((v, i) => {
          const von = v.von ?? [0, 0, 0];
          const a = proj(von), b = proj(v.nach);
          const farbe = v.farbe ?? GOLD;
          const w = v.breite ?? 2.6;
          const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
          // Beschriftung seitlich zur Pfeilmitte
          const dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy) || 1;
          return (
            <g key={`v${i}`}>
              <line x1={a.x} y1={a.y} x2={b.x - (dx / l) * 6} y2={b.y - (dy / l) * 6} stroke={farbe} strokeWidth={w} strokeDasharray={v.gestrichelt ? '6 5' : undefined} strokeLinecap="round" />
              {pfeilKopf(von, v.nach, farbe, w)}
              {v.label && (
                <text x={mx + (-dy / l) * 13} y={my + (dx / l) * 13 + 4} fontSize={13} fontWeight={700} textAnchor="middle" fill={farbe} stroke="#fff" strokeWidth={3} paintOrder="stroke">
                  {v.label}
                </text>
              )}
            </g>
          );
        })}
        {/* Punkte */}
        {punkte.map((p, i) => {
          const q = proj(p.p);
          return (
            <g key={`p${i}`}>
              <circle cx={q.x} cy={q.y} r={p.r ?? 5.5} fill={p.hohl ? '#fff' : (p.farbe ?? PETROL)} stroke={p.hohl ? (p.farbe ?? PETROL) : '#fff'} strokeWidth={2} />
              {p.label && (
                <text x={q.x + 8} y={q.y - 8} fontSize={12.5} fontWeight={600} fill={TINTE} stroke="#fff" strokeWidth={3} paintOrder="stroke">
                  {p.label}
                </text>
              )}
            </g>
          );
        })}
        {titel && (
          <text x={12} y={20} fontSize={12} fontWeight={600} fill={PETROL}>
            {titel}
          </text>
        )}
      </svg>
      <span className="absolute bottom-2 right-3 text-[11px] text-[var(--muted)] pointer-events-none">ziehen zum Drehen</span>
    </div>
  );
}
