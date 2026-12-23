'use client';

import { useRef, useState } from 'react';

// Räumliche Bilder für den Pfad m3 (Vektoren, Geraden, Ebenen): kleine Kamera, Körper mit Licht und Alltagsdinge.
// Achsen wie in der Schule: x1 nach vorn links, x2 nach rechts, x3 nach oben. Die Szenen in animation/szenen/m3.tsx nutzen dieselben Bausteine.

export type V3 = [number, number, number];
export const plus = (a: V3, b: V3, k = 1): V3 => [a[0] + k * b[0], a[1] + k * b[1], a[2] + k * b[2]];
export const zwischen = (a: V3, b: V3, x: number): V3 => [a[0] + (b[0] - a[0]) * x, a[1] + (b[1] - a[1]) * x, a[2] + (b[2] - a[2]) * x];
const skalar = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const quer = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a: V3): V3 => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

export const F = { text: '#1b1d21', leise: '#6b6e73', linie: '#c9c7c0', blau: '#1F9CC0', gelb: '#E39B1B', gold: '#8f5d08', gruen: '#4d8a36', rot: '#E0533F', lila: '#8E5FC0', wand: '#efe9dc', dach: '#d98668', gras: '#edf4e6' } as const;

/* ---------- Kamera ---------- */
export type Kamera = { P: (q: V3) => { x: number; y: number }; d: (q: V3) => number; zu: V3; m: number };
type Blickwinkel = { /** Drehung und Neigung in Grad */ a?: number; b?: number; /** Pixel je Einheit */ m: number; /** liegt in der Bildmitte */ mitte: V3; W?: number; H: number };
function kamera({ a = -35, b = 24, m, mitte, W = 340, H }: Blickwinkel): Kamera {
  const ca = Math.cos((a * Math.PI) / 180), sa = Math.sin((a * Math.PI) / 180), cb = Math.cos((b * Math.PI) / 180), sb = Math.sin((b * Math.PI) / 180);
  const roh = (q: V3) => { const z = q[0] * ca - q[1] * sa; return { x: q[1] * ca + q[0] * sa, y: q[2] * cb - z * sb, d: z * cb + q[2] * sb }; };
  const o = roh(mitte);
  return { P: (q) => { const r = roh(q); return { x: W / 2 + (r.x - o.x) * m, y: H / 2 - (r.y - o.y) * m }; }, d: (q) => roh(q).d, zu: [ca * cb, -sa * cb, sb], m };
}
/** Bild mit Kamera. Seitliches Ziehen dreht ein Stück (begrenzt, damit die Reihenfolge der Körper stimmt). */
export function Raumbild({ label, children, ...k }: Blickwinkel & { label: string; children: (K: Kamera) => React.ReactNode }) {
  const [zug, setZug] = useState(0);
  const start = useRef<{ x: number; zug: number } | null>(null);
  const ende = () => { start.current = null; };
  return (
    <svg
      viewBox={`0 0 ${k.W ?? 340} ${k.H}`} className="w-full h-auto block select-none cursor-grab active:cursor-grabbing" style={{ touchAction: 'pan-y' }} role="img" aria-label={label}
      onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); start.current = { x: e.clientX, zug }; }}
      onPointerMove={(e) => { if (start.current) setZug(Math.max(-14, Math.min(14, start.current.zug + (e.clientX - start.current.x) * 0.25))); }}
      onPointerUp={ende} onPointerCancel={ende}
    >
      {children(kamera({ ...k, a: (k.a ?? -35) + zug }))}
    </svg>
  );
}

/* ---------- Grundformen ---------- */
type Mit = { K: Kamera; deck?: number };
export const Wort = ({ x, y, farbe = F.text, anker = 'middle', gross = 14, deck = 1, kursiv, children }: { x: number; y: number; farbe?: string; anker?: 'start' | 'middle' | 'end'; gross?: number; deck?: number; kursiv?: boolean; children: React.ReactNode }) =>
  deck > 0.01 ? <text x={x} y={y} fontSize={gross} fontWeight={700} fontStyle={kursiv ? 'italic' : undefined} textAnchor={anker} fill={farbe} stroke="#fff" strokeWidth={3.5} strokeLinejoin="round" paintOrder="stroke" opacity={deck}>{children}</text> : null;
/** Beschriftung an einem Ort im Raum */
export const Schild = ({ K, p, dx = 0, dy = 0, ...r }: Mit & { p: V3; dx?: number; dy?: number; farbe?: string; anker?: 'start' | 'middle' | 'end'; gross?: number; kursiv?: boolean; children: React.ReactNode }) => {
  const q = K.P(p);
  return <Wort x={q.x + dx} y={q.y + dy} {...r} />;
};
export const Linie = ({ K, a, b, farbe = F.leise, breite = 1.4, strich, deck = 1 }: Mit & { a: V3; b: V3; farbe?: string; breite?: number; strich?: boolean }) => {
  const p = K.P(a), q = K.P(b);
  return deck > 0.01 ? <line x1={p.x} y1={p.y} x2={q.x} y2={q.y} stroke={farbe} strokeWidth={breite} strokeDasharray={strich ? '4 4' : undefined} strokeLinecap="round" opacity={deck} /> : null;
};
/** Pfeil in Bildpunkten, wächst mit `anteil` */
export const Pfeil2 = ({ x1, y1, x2, y2, farbe = F.gruen, breite = 3, deck = 1, anteil = 1 }: { x1: number; y1: number; x2: number; y2: number; farbe?: string; breite?: number; deck?: number; anteil?: number }) => {
  const l = Math.hypot(x2 - x1, y2 - y1) * anteil;
  if (l < 2 || deck < 0.01) return null;
  const ux = (x2 - x1) / (l / anteil), uy = (y2 - y1) / (l / anteil), s = Math.min(l, 6 + breite * 1.7), X = x1 + ux * l, Y = y1 + uy * l;
  return (
    <g opacity={deck}>
      <path d={`M${x1},${y1}L${X - ux * s * 0.8},${Y - uy * s * 0.8}`} stroke={farbe} strokeWidth={breite} strokeLinecap="round" />
      <path d={`M${X},${Y}L${X - ux * s - uy * s * 0.48},${Y - uy * s + ux * s * 0.48}L${X - ux * s + uy * s * 0.48},${Y - uy * s - ux * s * 0.48}Z`} fill={farbe} />
    </g>
  );
};
export const Pfeil = ({ K, a, b, ...r }: Mit & { a: V3; b: V3; farbe?: string; breite?: number; anteil?: number }) => {
  const p = K.P(a), q = K.P(b);
  return <Pfeil2 x1={p.x} y1={p.y} x2={q.x} y2={q.y} {...r} />;
};
export const Flaeche = ({ K, p, farbe, rand, deck = 1, breite = 1.4 }: Mit & { p: V3[]; farbe: string; rand?: string; breite?: number }) =>
  deck > 0.01 ? <polygon points={p.map((q) => { const r = K.P(q); return `${r.x.toFixed(2)},${r.y.toFixed(2)}`; }).join(' ')} fill={farbe} stroke={rand ?? 'none'} strokeWidth={breite} strokeLinejoin="round" opacity={deck} /> : null;
export const Punkt = ({ K, p, farbe = F.text, r = 4.5, deck = 1 }: Mit & { p: V3; farbe?: string; r?: number }) => {
  const q = K.P(p);
  return deck > 0.01 ? <circle cx={q.x} cy={q.y} r={r} fill={farbe} stroke="#fff" strokeWidth={1.6} opacity={deck} /> : null;
};
/** Boden mit Gitter in der x1x2-Ebene */
export const Boden = ({ K, x, y, farbe = '#f3f6f2', gitter = '#d5dfd6', deck = 1 }: Mit & { x: [number, number]; y: [number, number]; farbe?: string; gitter?: string }) => {
  const n = (a: number, b: number) => Array.from({ length: Math.floor(b) - Math.ceil(a) + 1 }, (_, i) => Math.ceil(a) + i);
  return (
    <g opacity={deck}>
      <Flaeche K={K} p={[[x[0], y[0], 0], [x[1], y[0], 0], [x[1], y[1], 0], [x[0], y[1], 0]]} farbe={farbe} />
      {n(...x).map((v) => <Linie key={`a${v}`} K={K} a={[v, y[0], 0]} b={[v, y[1], 0]} farbe={gitter} breite={0.9} />)}
      {n(...y).map((v) => <Linie key={`b${v}`} K={K} a={[x[0], v, 0]} b={[x[1], v, 0]} farbe={gitter} breite={0.9} />)}
    </g>
  );
};
/** Achsen vom Ursprung aus, mit Marken bei ganzen Zahlen */
export const Achsen = ({ K, l, deck = 1 }: Mit & { l: V3 }) => (
  <g opacity={deck}>
    {(['x₁', 'x₂', 'x₃'] as const).map((name, i) => {
      if (!l[i]) return null;
      const e = (v: number): V3 => [i === 0 ? v : 0, i === 1 ? v : 0, i === 2 ? v : 0];
      const o = K.P([0, 0, 0]), z = K.P(e(l[i]));
      return (
        <g key={name}>
          <Pfeil K={K} a={[0, 0, 0]} b={e(l[i])} farbe={F.text} breite={1.4} />
          {Array.from({ length: Math.ceil(l[i]) - 1 }, (_, j) => K.P(e(j + 1))).map((q, j) => <circle key={j} cx={q.x} cy={q.y} r={1.9} fill={F.text} />)}
          <Wort x={z.x + (i === 2 ? 13 : z.x > o.x ? 9 : -9)} y={z.y + (i === 2 ? 8 : 5)} farbe={F.leise} gross={14} kursiv>{name}</Wort>
        </g>
      );
    })}
  </g>
);

/* ---------- Körper ---------- */
const LICHT = norm([0.75, 0.05, 1]);
const ton = (hex: string, f: number) => `rgb(${[1, 3, 5].map((i) => Math.min(255, Math.round(parseInt(hex.slice(i, i + 2), 16) * f))).join(',')})`;
/** Gewölbter Körper: Seiten, die nach hinten zeigen, fallen weg. So stimmt das Bild auch beim Drehen. */
export const Koerper = ({ K, e, s, farbe, rand = '#5b5a56', deck = 1 }: Mit & { e: V3[]; s: number[][]; farbe: string | string[]; rand?: string }) => {
  const m = e.reduce((a, q) => plus(a, q, 1 / e.length), [0, 0, 0] as V3);
  return (
    <g opacity={deck}>
      {s.map((ix, i) => {
        const p = ix.map((k) => e[k]);
        let n = norm(quer(plus(p[1], p[0], -1), plus(p[2], p[0], -1)));
        if (skalar(n, plus(p[0], m, -1)) < 0) n = [-n[0], -n[1], -n[2]];
        if (skalar(n, K.zu) <= 0) return null;
        return <Flaeche key={i} K={K} p={p} farbe={ton(Array.isArray(farbe) ? farbe[i] : farbe, 0.74 + 0.29 * Math.max(0, skalar(n, LICHT)))} rand={rand} breite={1.1} />;
      })}
    </g>
  );
};
export const Quader = ({ K, von: [a, b, c], bis: [d, e, f], ...r }: Mit & { von: V3; bis: V3; farbe: string; rand?: string }) => (
  <Koerper K={K} e={[[a, b, c], [d, b, c], [d, e, c], [a, e, c], [a, b, f], [d, b, f], [d, e, f], [a, e, f]]} s={[[0, 1, 2, 3], [4, 5, 6, 7], [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]]} {...r} />
);
export const Pyramide = ({ K, e, spitze, ...r }: Mit & { e: V3[]; spitze: V3; farbe: string; rand?: string }) => <Koerper K={K} e={[...e, spitze]} s={[...e.map((_, i) => [i, (i + 1) % e.length, e.length]), e.map((_, i) => i)]} {...r} />;

/* ---------- Dinge aus dem Alltag ---------- */
const kreis = (m: V3, r: number, n = 18): V3[] => Array.from({ length: n }, (_, i) => [m[0] + r * Math.cos((2 * Math.PI * i) / n), m[1] + r * Math.sin((2 * Math.PI * i) / n), m[2]]);
export const Schattenfleck = ({ K, p, r = 0.4, deck = 1 }: Mit & { p: V3; r?: number }) => <Flaeche K={K} p={kreis([p[0], p[1], 0], r)} farbe="#3a4246" deck={0.28 * deck} />;
/** Drohne, p ist die Mitte, g die Größe in Einheiten, w dreht die Rotoren */
export const Drohne = ({ K, p, g = 1, w = 0.6, paket, deck = 1 }: Mit & { p: V3; g?: number; w?: number; paket?: boolean }) => {
  const arme = [0.785, 2.356, 3.927, 5.498].map((v): V3 => [p[0] + 0.52 * g * Math.cos(v), p[1] + 0.52 * g * Math.sin(v), p[2] + 0.08 * g]).sort((a, b) => K.d(a) - K.d(b));
  const Q = (d: number, h: number) => ({ von: [p[0] - d * g, p[1] - d * g, p[2] - h * g] as V3, bis: [p[0] + d * g, p[1] + d * g, p[2] + 0.12 * g] as V3 });
  return (
    <g opacity={deck}>
      {paket && <Quader K={K} von={[p[0] - 0.2 * g, p[1] - 0.2 * g, p[2] - 0.5 * g]} bis={[p[0] + 0.2 * g, p[1] + 0.2 * g, p[2] - 0.12 * g]} farbe="#dcb27c" rand="#7a5a2c" />}
      {arme.map((q, i) => <Linie key={i} K={K} a={p} b={q} farbe={F.text} breite={3} />)}
      <Quader K={K} {...Q(0.2, 0.1)} farbe={F.gelb} rand="#7a5208" />
      {arme.map((q, i) => (
        <g key={i}>
          <Flaeche K={K} p={kreis([q[0], q[1], q[2] + 0.06 * g], 0.32 * g)} farbe="rgba(214,232,240,.8)" rand={F.text} breite={1.1} />
          <Linie K={K} a={[q[0] + 0.3 * g * Math.cos(w), q[1] + 0.3 * g * Math.sin(w), q[2] + 0.06 * g]} b={[q[0] - 0.3 * g * Math.cos(w), q[1] - 0.3 * g * Math.sin(w), q[2] + 0.06 * g]} farbe={F.text} breite={1.5} />
        </g>
      ))}
    </g>
  );
};
/** Flugzeug, fliegt in Richtung u */
export const Flugzeug = ({ K, p, u, g = 1, farbe = F.gelb, deck = 1 }: Mit & { p: V3; u: V3; g?: number; farbe?: string }) => {
  const f = norm(u), r = norm(quer(f, [0, 0, 1])), h = quer(r, f);
  const Q = (a: number, b: number, c = 0): V3 => plus(plus(plus(p, f, a * g), r, b * g), h, c * g);
  const rumpf = (farbe: string, breite: number) => <Linie K={K} a={Q(-0.85, 0)} b={Q(0.8, 0)} farbe={farbe} breite={breite} />;
  const R = 0.27 * g * K.m;
  return (
    <g opacity={deck}>
      <Flaeche K={K} p={[Q(-0.6, 0), Q(-0.95, 0.42), Q(-1.08, 0.42), Q(-0.95, 0), Q(-1.08, -0.42), Q(-0.95, -0.42)]} farbe={farbe} rand={F.text} breite={1.1} />
      <Flaeche K={K} p={[Q(0.32, 0), Q(-0.2, 1.15), Q(-0.42, 1.15), Q(-0.2, 0), Q(-0.42, -1.15), Q(-0.2, -1.15)]} farbe={farbe} rand={F.text} breite={1.1} />
      {rumpf(F.text, R + 2.2)}
      {rumpf('#fff', R)}
      <Flaeche K={K} p={[Q(-0.55, 0, 0.1), Q(-0.92, 0, 0.55), Q(-1.1, 0, 0.55), Q(-0.95, 0, 0.08)]} farbe={farbe} rand={F.text} breite={1.1} />
    </g>
  );
};
/** Mensch, steht bei p, h ist die Körpergröße in Einheiten, schritt bewegt die Beine */
export const Mensch = ({ K, p, h = 1.7, schritt = 0, farbe = F.gelb, deck = 1 }: Mit & { p: V3; h?: number; schritt?: number; farbe?: string }) => {
  const q = K.P(p), s = (h * K.m) / 40, b = 5 * Math.sin(schritt);
  return (
    <g transform={`translate(${q.x.toFixed(2)} ${q.y.toFixed(2)}) scale(${s})`} opacity={deck} strokeLinecap="round" strokeLinejoin="round" fill="none">
      <path d={`M0,-17L${b},0M0,-17L${-b},0`} stroke={F.text} strokeWidth={4} />
      <path d={`M0,-28L${-b - 2},-17M0,-28L${b + 2},-17`} stroke={farbe} strokeWidth={3.4} />
      <path d="M0,-28V-17" stroke={farbe} strokeWidth={8} />
      <circle cx={0} cy={-36} r={4.6} fill="#f0c9a4" stroke={F.text} strokeWidth={1.2} />
    </g>
  );
};
export const Baum = ({ K, p, h = 1.6, deck = 1 }: Mit & { p: V3; h?: number }) => {
  const q = K.P(p), s = (h * K.m) / 40;
  return (
    <g transform={`translate(${q.x} ${q.y}) scale(${s})`} opacity={deck}>
      <path d="M0,0V-16" stroke="#8a6a48" strokeWidth={5} strokeLinecap="round" />
      <circle cx={0} cy={-26} r={14} fill="#a9cf95" stroke="#5d8a4a" strokeWidth={1.5} />
    </g>
  );
};
export const Sonne = ({ x, y, r = 11, deck = 1 }: { x: number; y: number; r?: number; deck?: number }) => (
  <g transform={`translate(${x} ${y})`} opacity={deck}>
    <path d={Array.from({ length: 8 }, (_, k) => (k * Math.PI) / 4).map((w) => `M${(r * 1.35 * Math.cos(w)).toFixed(1)},${(r * 1.35 * Math.sin(w)).toFixed(1)}L${(r * 1.8 * Math.cos(w)).toFixed(1)},${(r * 1.8 * Math.sin(w)).toFixed(1)}`).join('')} stroke={F.gelb} strokeWidth={2.4} strokeLinecap="round" />
    <circle r={r} fill={F.gelb} />
  </g>
);

/* ---------- Hof mit Haus und Balkon (Station 1) ---------- */
export const HOF: Omit<Blickwinkel, 'W'> = { a: -35, b: 24, m: 29, mitte: [1, 2.5, 1.35], H: 236 };
export const Hof = ({ K }: Mit) => (
  <g>
    <Boden K={K} x={[-1, 4]} y={[-1, 6]} />
    <Achsen K={K} l={[4.6, 0, 0]} />
    <Achsen K={K} l={[0, 6.8, 0]} />
    <Achsen K={K} l={[0, 0, 3.4]} />
    <Quader K={K} von={[-0.9, 2.7, 0]} bis={[1.5, 5.4, 3]} farbe={F.wand} />
    <Koerper K={K} e={[[-1.1, 2.5, 3], [1.7, 2.5, 3], [1.7, 5.6, 3], [-1.1, 5.6, 3], [0.3, 2.5, 4], [0.3, 5.6, 4]]} s={[[0, 1, 4], [2, 3, 5], [1, 2, 5, 4], [3, 0, 4, 5], [0, 1, 2, 3]]} farbe={F.dach} />
    <Flaeche K={K} p={[[1.51, 3.6, 1.5], [1.51, 4.4, 1.5], [1.51, 4.4, 2.7], [1.51, 3.6, 2.7]]} farbe="#bcd9e4" rand="#5b5a56" breite={1} />
    <Quader K={K} von={[1.5, 3.3, 1.35]} bis={[2.3, 4.7, 1.5]} farbe="#d9cfbb" />
    {[[1.5, 3.3], [2.3, 3.3], [2.3, 3.77], [2.3, 4.23], [2.3, 4.7], [1.5, 4.7]].map(([a, b]) => <Linie key={`${a}${b}`} K={K} a={[a, b, 1.5]} b={[a, b, 2]} farbe="#5b5a56" />)}
    {([[[1.5, 3.3, 2], [2.3, 3.3, 2]], [[2.3, 3.3, 2], [2.3, 4.7, 2]], [[2.3, 4.7, 2], [1.5, 4.7, 2]]] as [V3, V3][]).map(([a, b], i) => <Linie key={i} K={K} a={a} b={b} farbe="#5b5a56" breite={2} />)}
  </g>
);

/* ---------- Fluss von oben (Station 2) ---------- */
export const FL = { W: 340, H: 226, X: 170, Y: 194, E: 35 };
export const flx = (x: number) => FL.X + x * FL.E, fly = (y: number) => FL.Y - y * FL.E;
export const Fluss = ({ lauf = 0 }: { lauf?: number }) => (
  <g>
    <rect x={0} y={0} width={FL.W} height={FL.H} fill={F.gras} />
    <rect x={0} y={fly(4)} width={FL.W} height={FL.E * 4} fill="#d8edf5" />
    <path d={`M0,${fly(4)}H${FL.W}M0,${fly(0)}H${FL.W}`} stroke="#b9a988" strokeWidth={3} />
    {[0.55, 1.35, 2.2, 3, 3.6].map((y, i) => [0, 1, 2].map((k) => {
      const x = ((k * 125 + i * 47 + lauf * 26) % 375) - 30;
      return <path key={`${i}${k}`} d={`M${x},${fly(y)}q5,-4 10,0t10,0`} fill="none" stroke="#a3d0e0" strokeWidth={1.8} strokeLinecap="round" />;
    }))}
    {[[0, 0], [0, 4]].map(([x, y]) => <rect key={y} x={flx(x) - 11} y={y ? fly(4) - 17 : fly(0)} width={22} height={17} rx={2} fill="#c39a68" stroke="#7a5a2c" strokeWidth={1.4} />)}
  </g>
);
/** Fähre von oben, w = Kurs in Grad (0 = quer über den Fluss) */
export const Faehre = ({ x, y, w = 0 }: { x: number; y: number; w?: number }) => (
  <g transform={`translate(${flx(x).toFixed(2)} ${fly(y).toFixed(2)}) rotate(${w})`}>
    <path d="M0,-17Q9,-8 9,2V13Q0,16 -9,13V2Q-9,-8 0,-17Z" fill="#fff" stroke={F.text} strokeWidth={1.8} />
    <rect x={-5.5} y={-2} width={11} height={10} rx={2} fill={F.gelb} stroke={F.text} strokeWidth={1.2} />
  </g>
);

/* ---------- Sonnensegel (Station 5): x1 − x2 + 4x3 = 12 ---------- */
export const SEGEL: Omit<Blickwinkel, 'W'> = { a: -35, b: 20, m: 32, mitte: [1.9, 2.1, 1.75], H: 236 };
export const SA: V3 = [0, 0, 3], SB: V3 = [4, 0, 2], SC: V3 = [0, 4, 4], SD: V3 = [4, 4, 3];
export const Stange = ({ K, p, deck = 1 }: Mit & { p: V3 }) => <><Linie K={K} a={[p[0], p[1], 0]} b={p} farbe="#8a6a48" breite={4.5} deck={deck} /><Linie K={K} a={[p[0], p[1], 0]} b={p} farbe="#c39a68" breite={2.2} deck={deck} /></>;

/* ---------- Turm und Schatten (Station 7): T(0|0|6), Strahl (−1|2|−2) ---------- */
export const TURM: Omit<Blickwinkel, 'W'> = { a: -30, b: 24, m: 25, mitte: [-0.8, 2.2, 3.1], H: 250 };
export const Turm = ({ K }: Mit) => (
  <g>
    <Quader K={K} von={[-0.35, -0.35, 0]} bis={[0.35, 0.35, 4.6]} farbe={F.wand} />
    {[1.1, 2.4, 3.6].map((h) => <Flaeche key={h} K={K} p={[[0.36, -0.12, h], [0.36, 0.12, h], [0.36, 0.12, h + 0.5], [0.36, -0.12, h + 0.5]]} farbe="#8fb9c8" />)}
    <Pyramide K={K} e={[[-0.5, -0.5, 4.6], [0.5, -0.5, 4.6], [0.5, 0.5, 4.6], [-0.5, 0.5, 4.6]]} spitze={[0, 0, 6]} farbe={F.dach} />
  </g>
);

/* ---------- Standbilder für Fragen ---------- */
const Skizze1 = () => <Raumbild {...HOF} label="Hof mit Haus und Balkon, die Drohne steht im Ursprung">{(K) => <><Hof K={K} /><Drohne K={K} p={[0, 0, 0.45]} g={1.15} paket /></>}</Raumbild>;
const SkizzeHaus = () => (
  <Raumbild a={-35} b={22} m={24} mitte={[3, 2, 2.1]} H={232} label="Haus, 6 Meter lang, 4 Meter breit, Wände 3 Meter hoch, Dachspitze 2 Meter darüber">
    {(K) => (
      <>
        <Boden K={K} x={[0, 7]} y={[0, 6]} />
        <Quader K={K} von={[0, 0, 0]} bis={[6, 4, 3]} farbe={F.wand} />
        <Pyramide K={K} e={[[0, 0, 3], [6, 0, 3], [6, 4, 3], [0, 4, 3]]} spitze={[3, 2, 5]} farbe={F.dach} />
        <Achsen K={K} l={[0, 6.4, 0]} deck={0.45} />
        <Achsen K={K} l={[7.4, 0, 0]} />
        <Punkt K={K} p={[3, 2, 5]} farbe={F.lila} r={5} />
        <Schild K={K} p={[3, 2, 5]} dx={12} dy={-4} farbe={F.lila} anker="start" kursiv gross={17}>S</Schild>
        <Schild K={K} p={[3, 0, 0]} dx={-13} dy={15} gross={13}>6</Schild>
        <Schild K={K} p={[6, 2, 0]} dy={17} gross={13}>4</Schild>
        <Schild K={K} p={[6, 4, 1.5]} dx={9} dy={5} gross={13}>3</Schild>
      </>
    )}
  </Raumbild>
);
const SkizzeFluss = () => (
  <svg viewBox={`0 0 ${FL.W} ${FL.H}`} className="w-full h-auto block rounded-xl" role="img" aria-label="Fluss von oben mit zwei Stegen, die Strömung zeigt nach rechts">
    <Fluss />
    <Pfeil2 x1={flx(0)} y1={fly(0.4)} x2={flx(0)} y2={fly(2.2)} />
    <Pfeil2 x1={250} y1={fly(2.6)} x2={314} y2={fly(2.6)} farbe={F.blau} />
    <Wort x={282} y={fly(2.6) - 10} farbe="#14728e" gross={13}>Strömung</Wort>
    <Wort x={flx(0) + 20} y={fly(4) - 5} anker="start" gross={13}>Ziel</Wort>
    <Faehre x={0} y={0.4} />
  </svg>
);
const Knopf = ({ x, y, name, an }: { x: number; y: number; name: string; an?: number }) => (
  <g>
    <circle cx={x} cy={y} r={12.5} fill={an ? F.gelb : '#fff'} fillOpacity={an ? 0.25 + 0.75 * an : 1} stroke={F.text} strokeWidth={1.8} />
    <text x={x} y={y + 5} fontSize={15} fontWeight={700} fontStyle="italic" textAnchor="middle" fill={F.text}>{name}</text>
  </g>
);
/** Fernsteuerung mit drei Knöpfen, an = welcher leuchtet (0 bis 1) */
export const Fernsteuerung = ({ x, y, an = [0, 0, 0], namen = ['u', 'v', 'w'] }: { x: number; y: number; an?: number[]; namen?: string[] }) => (
  <g>
    <path d={`M${x + 90},${y}v-13`} stroke={F.text} strokeWidth={2.4} strokeLinecap="round" />
    <rect x={x} y={y} width={106} height={36} rx={12} fill="#e6ebed" stroke={F.text} strokeWidth={1.8} />
    {namen.map((n, i) => <Knopf key={n} x={x + 19 + i * 34} y={y + 18} name={n} an={an[i]} />)}
  </g>
);
const SkizzeKnoepfe = () => (
  <Raumbild a={-35} b={24} m={29} mitte={[1, 2.5, 1.35]} H={236} label="Drohne im Hof mit einer Fernsteuerung, die Pfeile der drei Knöpfe liegen flach am Boden">
    {(K) => (
      <>
        <Hof K={K} />
        <Pfeil K={K} a={[0, 0, 0]} b={[1.5, 0, 0]} />
        <Pfeil K={K} a={[0, 0, 0]} b={[0, 1.5, 0]} />
        <Pfeil K={K} a={[0, 0, 0]} b={[1.5, 1.5, 0]} />
        <Schild K={K} p={[1.5, 0, 0]} dx={-10} dy={-7} farbe={F.gruen} kursiv gross={16}>u</Schild>
        <Schild K={K} p={[0, 1.5, 0]} dx={4} dy={-8} farbe={F.gruen} kursiv gross={16}>v</Schild>
        <Schild K={K} p={[1.5, 1.5, 0]} dx={6} dy={17} farbe={F.gruen} kursiv gross={16}>w</Schild>
        <Drohne K={K} p={[0, 0, 0.3]} g={0.95} />
        <Fernsteuerung x={8} y={20} />
      </>
    )}
  </Raumbild>
);
const SkizzeRadar = () => (
  <Raumbild {...FLUG} label="Flugzeug bei P, eine Minute später bei Q">
    {(K) => (
      <>
        <Flugfeld K={K} />
        {[0, 1].map((k) => <g key={k}><Linie K={K} a={flug(k)} b={[flug(k)[0], flug(k)[1], 0]} strich /><Schattenfleck K={K} p={flug(k)} r={0.3} /></g>)}
        <Flugzeug K={K} p={flug(0)} u={FU} deck={0.45} />
        <Flugzeug K={K} p={flug(1)} u={FU} />
        <Schild K={K} p={flug(0)} dx={-6} dy={-25} gross={13}>P(3|−3|1)</Schild>
        <Schild K={K} p={flug(1)} dx={2} dy={-28} gross={13}>Q(2|0|2)</Schild>
      </>
    )}
  </Raumbild>
);
const SkizzeSegel = () => (
  <Raumbild {...SEGEL} label="Drei Stangen mit 3, 2 und 4 Metern Höhe, eine vierte Stange mit Fragezeichen">
    {(K) => (
      <>
        <Boden K={K} x={[0, 5]} y={[0, 5]} />
        {[SA, SC, SB].map((p, i) => <g key={i}><Stange K={K} p={p} /><Punkt K={K} p={p} farbe={F.blau} /></g>)}
        <Linie K={K} a={[4, 4, 0]} b={[4, 4, 3.6]} farbe={F.gelb} breite={3} strich />
        <Schild K={K} p={[4, 4, 3.6]} dy={-6} farbe={F.gold} gross={20}>?</Schild>
        <Schild K={K} p={SA} dy={-10} gross={13}>3 m</Schild>
        <Schild K={K} p={SB} dy={-10} gross={13}>2 m</Schild>
        <Schild K={K} p={SC} dy={-10} gross={13}>4 m</Schild>
      </>
    )}
  </Raumbild>
);
const SkizzeTurm = () => (
  <Raumbild {...TURM} label="Turm in der Sonne, sein Schatten fällt nach hinten rechts">
    {(K) => (
      <>
        <Boden K={K} x={[-4, 2]} y={[-1, 7]} />
        <Flaeche K={K} p={[[0.3, 0.15, 0], [-0.3, -0.15, 0], [-3.3, 5.85, 0], [-2.7, 6.15, 0]]} farbe="#3a4246" deck={0.3} />
        <Turm K={K} />
        <Sonne x={34} y={30} />
        <Schild K={K} p={[-3, 6, 0]} dx={6} dy={-10} farbe={F.gold} gross={20}>?</Schild>
      </>
    )}
  </Raumbild>
);
export const ZELT: Omit<Blickwinkel, 'W'> = { a: -48, b: 20, m: 30, mitte: [2.4, 2.1, 1.75], H: 232 };
const SkizzeZelt = () => (
  <Raumbild {...ZELT} label="Zelt aus zwei Planen">
    {(K) => (
      <>
        <Boden K={K} x={[-1, 6]} y={[-1, 5.5]} farbe={F.gras} gitter="#d6e4cb" />
        <Flaeche K={K} p={[[0, 0, 0], [5, 0, 0], [5, 2, 4], [0, 2, 4]]} farbe="#9fd4e5" rand={F.blau} />
        <Flaeche K={K} p={[[0, 4, 0], [5, 4, 0], [5, 2, 4], [0, 2, 4]]} farbe="#f4cf92" rand={F.gelb} />
      </>
    )}
  </Raumbild>
);

/* ---------- Flugzeug (Station 4): P(3|−3|1), Richtung (−1|3|1) ---------- */
export const FLUG: Omit<Blickwinkel, 'W'> = { a: -30, b: 22, m: 24, mitte: [2, -0.1, 1.9], H: 236 };
export const FP: V3 = [3, -3, 1], FU: V3 = [-1, 3, 1];
export const flug = (t: number) => plus(FP, FU, t);
export const Flugfeld = ({ K }: Mit) => (
  <g>
    <Boden K={K} x={[-1, 5]} y={[-7, 7]} farbe={F.gras} gitter="#d6e4cb" />
    <Flaeche K={K} p={[plus([4, -6, 0], [0.95, 0.32, 0], 0.4), plus([4, -6, 0], [0.95, 0.32, 0], -0.4), plus([3.2, -3.6, 0], [0.95, 0.32, 0], -0.4), plus([3.2, -3.6, 0], [0.95, 0.32, 0], 0.4)]} farbe="#b9bcbd" />
    <Linie K={K} a={[3.95, -5.85, 0]} b={[3.25, -3.75, 0]} farbe="#fff" breite={1.5} strich />
  </g>
);

export const SKIZZEN_M3 = {
  'm3-hof': <Skizze1 />,
  'm3-haus': <SkizzeHaus />,
  'm3-fluss': <SkizzeFluss />,
  'm3-knoepfe': <SkizzeKnoepfe />,
  'm3-radar': <SkizzeRadar />,
  'm3-segel': <SkizzeSegel />,
  'm3-turm': <SkizzeTurm />,
  'm3-zelt': <SkizzeZelt />,
};
