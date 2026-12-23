'use client';

import { useId, useRef, useState } from 'react';

// 3D-Renderer für Animationen (Schul-Koordinaten: x1 nach vorn links, x2 nach rechts, x3 nach oben).
// Richtige Verdeckung auch bei Durchstoßpunkten: Ebenen werden aneinander zerschnitten, Linien an Ebenen
// geteilt, und jedes Stück wird vor oder hinter die Ebene gelegt, die es im Bild überdeckt.

export type V3 = [number, number, number];
export type Stil = 'buch' | 'tiefe' | 'neon' | 'manim' | 'b3';

export type Obj =
  | { art: 'punkt'; p: V3; farbe?: string; label?: string; r?: number; hohl?: boolean; deck?: number; lot?: boolean }
  | { art: 'linie'; a: V3; b: V3; farbe?: string; breite?: number; strich?: boolean; pfeil?: boolean; label?: string; deck?: number }
  | { art: 'flaeche'; ecken: V3[]; farbe?: string; deck?: number; rand?: boolean; label?: string; labelBei?: number }
  | { art: 'winkel'; s: V3; u: V3; v: V3; farbe?: string; g?: number }
  | { art: 'text'; p: V3; text: string; farbe?: string };

// ── Vektorrechnung
export const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const mul = (k: number, a: V3): V3 => [k * a[0], k * a[1], k * a[2]];
export const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const kreuz = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const betrag = (a: V3) => Math.hypot(...a);
export const einheit = (a: V3) => mul(1 / (betrag(a) || 1), a);
export const misch = (a: V3, b: V3, x: number): V3 => add(a, mul(x, sub(b, a)));

/** Farben je Stil: gleiche Bedeutung, andere Helligkeit */
export const FARBEN = {
  buch: { grund: '#ffffff', achse: '#161719', text: '#161719', halo: '#ffffff', petrol: '#2f6f84', gold: '#c98a22', rot: '#d24b3a', gruen: '#2f8a55', lila: '#7b4fc9', grau: '#8f9a9e' },
  tiefe: { grund: '#f7f6f2', achse: '#3a4246', text: '#161719', halo: '#f7f6f2', petrol: '#2f6f84', gold: '#c98a22', rot: '#d24b3a', gruen: '#2f8a55', lila: '#7b4fc9', grau: '#8f9a9e' },
  // hell mit 3Blue1Brown-Farben (Standard)
  b3: { grund: '#fbfaf7', achse: '#2a2d33', text: '#1b1d21', halo: '#fbfaf7', petrol: '#1F9CC0', gold: '#E39B1B', rot: '#E0533F', gruen: '#5E9E45', lila: '#8E5FC0', grau: '#8f969e' },
  manim: { grund: '#0f1115', achse: '#d9dde3', text: '#ece9e2', halo: '#0f1115', petrol: '#58C4DD', gold: '#F7D96F', rot: '#FC6255', gruen: '#83C167', lila: '#C59CF5', grau: '#7a8594' },
  neon: { grund: '#0f1d24', achse: '#9fb3bb', text: '#e9f4f7', halo: '#0f1d24', petrol: '#4fc3df', gold: '#ffc857', rot: '#ff6b5b', gruen: '#5ee08f', lila: '#b79bff', grau: '#6d828a' },
} as const;
export type Palette = (typeof FARBEN)[Stil];

type Prim =
  | { k: 'seg'; a: V3; b: V3; farbe: string; breite: number; strich: boolean; deck: number; kopf?: boolean }
  | { k: 'poly'; ecken: V3[]; farbe: string; deck: number; ebene: { n: V3; c: number } }
  | { k: 'punkt'; p: V3; farbe: string; r: number; hohl: boolean; deck: number };

const EPS = 1e-6;

function ebeneVon(ecken: V3[]) {
  const n = einheit(kreuz(sub(ecken[1], ecken[0]), sub(ecken[2], ecken[0])));
  return { n, c: dot(n, ecken[0]) };
}

/** Polygon an einer Ebene teilen: [Seite n·x > c, Seite n·x < c] */
function schneide(ecken: V3[], e: { n: V3; c: number }): [V3[], V3[]] {
  const vorn: V3[] = [], hinten: V3[] = [];
  for (let i = 0; i < ecken.length; i++) {
    const a = ecken[i], b = ecken[(i + 1) % ecken.length];
    const da = dot(e.n, a) - e.c, db = dot(e.n, b) - e.c;
    if (da >= -EPS) vorn.push(a);
    if (da <= EPS) hinten.push(a);
    if ((da > EPS && db < -EPS) || (da < -EPS && db > EPS)) {
      const x = misch(a, b, da / (da - db));
      vorn.push(x);
      hinten.push(x);
    }
  }
  return [vorn.length >= 3 ? vorn : [], hinten.length >= 3 ? hinten : []];
}

function imPolygon(x: number, y: number, pts: { x: number; y: number }[]) {
  let innen = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const a = pts[i], b = pts[j];
    if (a.y > y !== b.y > y && x < ((b.x - a.x) * (y - a.y)) / (b.y - a.y || 1e-9) + a.x) innen = !innen;
  }
  return innen;
}

export function Raum3D({
  objekte,
  stil = 'buch',
  L = 6,
  drehung = -35,
  neigung = 22,
  schwenk = 0,
  perspektive,
  boden,
  achsen = true,
  hoehe = 320,
  zoom = 1,
  mitte = [0, 0, 0],
  pruefe = [],
  pruefeEbene = [],
}: {
  objekte: Obj[];
  stil?: Stil;
  /** halbe Achsenlänge */
  L?: number;
  drehung?: number;
  neigung?: number;
  /** zusätzlicher Drehwinkel in Grad (z. B. sanftes Pendeln aus der Animation) */
  schwenk?: number;
  /** Abstand der Kamera in Vielfachen von L; ohne Angabe Parallelprojektion (bei Stil „tiefe“ 4) */
  perspektive?: number;
  /** Gitter in der x1x2-Ebene (Standard bei „tiefe“) */
  boden?: boolean;
  achsen?: boolean;
  hoehe?: number;
  zoom?: number;
  /** Punkt, der in der Bildmitte liegt */
  mitte?: V3;
  /** Hauptrichtungen der Animation: Warnung in der Konsole, wenn eine davon zu sehr auf den Betrachter zeigt */
  pruefe?: V3[];
  /** Normalen wichtiger Ebenen: Warnung, wenn die Ebene fast von der Kante oder ganz frontal gesehen wird */
  pruefeEbene?: V3[];
}) {
  const F = FARBEN[stil];
  const uid = useId().replace(/:/g, '');
  const [zug, setZug] = useState({ a: 0, b: 0 });
  const zieh = useRef<{ x: number; y: number; a: number; b: number } | null>(null);
  const B = 340, H = hoehe;
  const k = (Math.min(B, H) / (1.9 * L)) * zoom;
  const a = ((drehung + schwenk) * Math.PI) / 180 + zug.a;
  const b = Math.max(-0.2, Math.min(1.4, (neigung * Math.PI) / 180 + zug.b));
  const ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b);
  const blick: V3 = [ca * cb, -sa * cb, sb]; // zum Betrachter
  // Regel: Hauptrichtungen höchstens 60° aus der Bildebene heraus, sonst wirken sie verkürzt
  if (process.env.NODE_ENV !== 'production')
    for (const r of pruefe) {
      const c = Math.abs(dot(einheit(r), blick));
      if (c > 0.5) console.warn(`Raum3D: Richtung (${r.join('|')}) zeigt zu sehr zum Betrachter (cos = ${c.toFixed(2)})`);
    }
  if (process.env.NODE_ENV !== 'production')
    for (const n of pruefeEbene) {
      const c = Math.abs(dot(einheit(n), blick));
      if (c < 0.3 || c > 0.85) console.warn(`Raum3D: Ebene mit n = (${n.join('|')}) ${c < 0.3 ? 'fast von der Kante' : 'zu frontal'} (cos = ${c.toFixed(2)})`);
    }
  const raum = stil === 'tiefe' || stil === 'manim' || stil === 'b3';
  const m3 = stil === 'manim' || stil === 'b3'; // Zeichenweise wie manim: flache Flächen mit klarer Kante, LaTeX-Schrift
  const persp = perspektive ?? (raum ? 4 : 0);
  const D = persp * L;
  const mit = (() => {
    const [x1, x2, x3] = mitte;
    const X = x2 * ca + x1 * sa, Z = -x2 * sa + x1 * ca;
    return { X, Y: x3 * cb - Z * sb };
  })();

  const proj = (q: V3) => {
    const [x1, x2, x3] = q;
    const X = x2 * ca + x1 * sa;
    const Z = -x2 * sa + x1 * ca;
    const Y = x3 * cb - Z * sb;
    const d = Z * cb + x3 * sb;
    const f = D ? D / (D - d) : 1;
    return { x: B / 2 + (X - mit.X) * k * f, y: H / 2 - (Y - mit.Y) * k * f, d, f };
  };

  // ── Primitive sammeln
  const prims: Prim[] = [];
  const texte: { p: V3; text: string; farbe: string; bold?: boolean; dx?: number; dy?: number }[] = [];

  // Bodengitter: ein einziger Pfad ganz hinten (nimmt nicht an der Verdeckung teil)
  let bodenPfad = '';
  if (boden ?? raum) {
    const P2 = (q: V3) => { const r = proj(q); return `${r.x.toFixed(1)},${r.y.toFixed(1)}`; };
    for (let i = -Math.floor(L * 0.6); i <= L; i++) {
      bodenPfad += `M${P2([i, -L * 0.6, 0])}L${P2([i, L, 0])}M${P2([-L * 0.6, i, 0])}L${P2([L, i, 0])}`;
    }
  }
  if (achsen) {
    (['x₁', 'x₂', 'x₃'] as const).forEach((name, i) => {
      const e: V3 = [0, 0, 0];
      e[i] = 1;
      prims.push({ k: 'seg', a: mul(-L * 0.4, e), b: mul(L, e), farbe: F.achse, breite: 1.3, strich: false, deck: 1, kopf: true });
      for (let j = 1; j < L; j++) prims.push({ k: 'punkt', p: mul(j, e), farbe: F.grau, r: 1.5, hohl: false, deck: 1 });
      texte.push({ p: mul(L * 1.06, e), text: name, farbe: F.grau });
    });
  }

  for (const o of objekte) {
    if (o.art === 'linie') {
      prims.push({ k: 'seg', a: o.a, b: o.b, farbe: o.farbe ?? F.petrol, breite: o.breite ?? 2.6, strich: !!o.strich, deck: o.deck ?? 1, kopf: o.pfeil });
      if (o.label) texte.push({ p: misch(o.a, o.b, 0.55), text: o.label, farbe: o.farbe ?? F.petrol, bold: true, dx: 8, dy: -8 });
    } else if (o.art === 'flaeche') {
      const deck = o.deck ?? (stil === 'neon' ? 0.22 : 0.18);
      prims.push({ k: 'poly', ecken: o.ecken, farbe: o.farbe ?? F.petrol, deck, ebene: ebeneVon(o.ecken) });
      if (o.rand !== false)
        o.ecken.forEach((p, i) => prims.push({ k: 'seg', a: p, b: o.ecken[(i + 1) % o.ecken.length], farbe: o.farbe ?? F.petrol, breite: 1.4, strich: false, deck: Math.min(1, deck * 4) }));
      if (o.label) texte.push({ p: o.ecken[o.labelBei ?? 0], text: o.label, farbe: o.farbe ?? F.petrol, bold: true, dx: 6, dy: -6 });
    } else if (o.art === 'punkt') {
      prims.push({ k: 'punkt', p: o.p, farbe: o.farbe ?? F.petrol, r: o.r ?? 5.5, hohl: !!o.hohl, deck: o.deck ?? 1 });
      if (o.lot && Math.abs(o.p[2]) > 0.05) {
        prims.push({ k: 'seg', a: o.p, b: [o.p[0], o.p[1], 0], farbe: F.grau, breite: 1, strich: true, deck: 0.8 * (o.deck ?? 1) });
        prims.push({ k: 'punkt', p: [o.p[0], o.p[1], 0], farbe: F.grau, r: 2.2, hohl: false, deck: 0.7 * (o.deck ?? 1) });
      }
      if (o.label) texte.push({ p: o.p, text: o.label, farbe: F.text, dx: 9, dy: -9 });
    } else if (o.art === 'winkel') {
      const g = o.g ?? 0.45;
      const u = mul(g, einheit(o.u)), v = mul(g, einheit(o.v));
      const farbe = o.farbe ?? F.text;
      const eu = einheit(o.u), ev = einheit(o.v);
      const cosw = dot(eu, ev);
      if (Math.abs(cosw) < 0.02) {
        // rechter Winkel: Quadrat mit Punkt
        const p1 = add(o.s, u), p2 = add(add(o.s, u), v), p3 = add(o.s, v);
        prims.push({ k: 'seg', a: p1, b: p2, farbe, breite: 1.3, strich: false, deck: 1 });
        prims.push({ k: 'seg', a: p2, b: p3, farbe, breite: 1.3, strich: false, deck: 1 });
        prims.push({ k: 'punkt', p: add(o.s, mul(0.5, add(u, v))), farbe, r: 1.4, hohl: false, deck: 1 });
      } else {
        // sonst Bogen (Regel: Quadrat nur bei 90°)
        const e2 = einheit(sub(ev, mul(cosw, eu)));
        const w = Math.acos(Math.max(-1, Math.min(1, cosw)));
        const bp = (th: number) => add(o.s, mul(g, add(mul(Math.cos(th), eu), mul(Math.sin(th), e2))));
        for (let i = 0; i < 8; i++) prims.push({ k: 'seg', a: bp((w * i) / 8), b: bp((w * (i + 1)) / 8), farbe, breite: 1.3, strich: false, deck: 1 });
      }
    } else if (o.art === 'text') {
      texte.push({ p: o.p, text: o.text, farbe: o.farbe ?? F.text, bold: true });
    }
  }

  // ── Flächen aneinander zerschneiden
  let polys = prims.filter((p): p is Extract<Prim, { k: 'poly' }> => p.k === 'poly');
  const ebenen = polys.map((p) => p.ebene);
  for (const e of ebenen) {
    const neu: typeof polys = [];
    for (const p of polys) {
      if (Math.abs(Math.abs(dot(p.ebene.n, e.n)) - 1) < 1e-6) {
        neu.push(p);
        continue;
      }
      const [v, h] = schneide(p.ecken, e);
      if (v.length && h.length) {
        neu.push({ ...p, ecken: v }, { ...p, ecken: h });
      } else neu.push(p);
    }
    polys = neu;
  }
  // hinten zuerst
  const mittel = (ps: V3[]) => mul(1 / ps.length, ps.reduce((s, q) => add(s, q), [0, 0, 0] as V3));
  polys.sort((p, q) => proj(mittel(p.ecken)).d - proj(mittel(q.ecken)).d);
  const poly2d = polys.map((p) => p.ecken.map((q) => proj(q)));

  // Linien an allen Ebenen teilen und in kurze Stücke zerlegen
  type Stueck = { prim: Prim; mitte: V3; schicht: number; verdeckt?: boolean };
  const stuecke: Stueck[] = [];
  for (const p of prims) {
    if (p.k === 'seg') {
      const ts = [0, 1];
      for (const e of ebenen) {
        const da = dot(e.n, p.a) - e.c, db = dot(e.n, p.b) - e.c;
        if ((da > EPS && db < -EPS) || (da < -EPS && db > EPS)) ts.push(da / (da - db));
      }
      // ohne Ebenen ein Stück, sonst wenige Stücke (Leistung: Regel 21)
      const teile = ebenen.length ? 3 : 1;
      for (let i = 1; i < teile; i++) ts.push(i / teile);
      ts.sort((x, y) => x - y);
      for (let i = 0; i < ts.length - 1; i++) {
        if (ts[i + 1] - ts[i] < 1e-6) continue;
        const a = misch(p.a, p.b, ts[i]), bb = misch(p.a, p.b, ts[i + 1]);
        stuecke.push({ prim: { ...p, a, b: bb, kopf: p.kopf && i === ts.length - 2 }, mitte: misch(a, bb, 0.5), schicht: 0 });
      }
    } else if (p.k === 'punkt') stuecke.push({ prim: p, mitte: p.p, schicht: 0 });
  }
  // Schicht: nach der letzten Fläche davor, aber vor der ersten Fläche, hinter der das Stück liegt (wenn im Bild überdeckt)
  for (const s of stuecke) {
    const m = proj(s.mitte);
    let hinterIdx = Infinity, vorIdx = -1;
    polys.forEach((p, i) => {
      if (!imPolygon(m.x, m.y, poly2d[i])) return;
      const abst = dot(p.ebene.n, s.mitte) - p.ebene.c;
      const vorn = Math.abs(abst) < 1e-4 || abst * dot(p.ebene.n, blick) > 0;
      if (vorn) vorIdx = Math.max(vorIdx, i);
      else hinterIdx = Math.min(hinterIdx, i);
    });
    s.schicht = hinterIdx < Infinity ? hinterIdx : vorIdx + 1;
    s.verdeckt = hinterIdx < Infinity && polys[hinterIdx].deck > 0.08;
    if (hinterIdx === Infinity) s.schicht = polys.length;
  }

  // Tiefenwirkung
  const tiefe = raum;
  const verlauf = stil === 'tiefe';
  const dRange = L * 1.2;
  const nebel = (d: number) => (tiefe ? 0.5 + 0.5 * Math.max(0, Math.min(1, (d + dRange) / (2 * dRange))) : 1);

  const zeichne = (s: Stueck, key: string) => {
    const p = s.prim;
    if (p.k === 'seg') {
      const A = proj(p.a), Bq = proj(p.b);
      const w = p.breite * (tiefe ? (A.f + Bq.f) / 2 : 1);
      // Regel: Verdecktes sieht verdeckt aus (gestrichelt und blasser, wie im Schulbuch)
      const op = p.deck * nebel((A.d + Bq.d) / 2) * (s.verdeckt ? 0.55 : 1);
      const strich = p.strich || (s.verdeckt && p.breite >= 1.2);
      const glow = stil === 'neon' && p.breite >= 2 && !s.verdeckt;
      return (
        <g key={key}>
          <line x1={A.x} y1={A.y} x2={Bq.x} y2={Bq.y} stroke={p.farbe} strokeWidth={w} strokeOpacity={op} strokeDasharray={strich ? '6 5' : undefined} strokeLinecap={strich ? 'butt' : 'round'} filter={glow ? `url(#gl${uid})` : undefined} />
          {p.kopf && kopf(p.a, p.b, p.farbe, w, op)}
        </g>
      );
    }
    if (p.k === 'punkt') {
      const q = proj(p.p);
      const r = p.r * (tiefe ? q.f : 1);
      const op = p.deck * nebel(q.d) * (s.verdeckt ? 0.6 : 1);
      return (
        <g key={key} opacity={op}>
          {stil === 'neon' && !p.hohl && p.r > 3 && <circle cx={q.x} cy={q.y} r={r * 2} fill={p.farbe} opacity={0.25} />}
          <circle cx={q.x} cy={q.y} r={r} fill={p.hohl ? F.grund : p.farbe} stroke={p.hohl ? p.farbe : p.r > 3 ? F.grund : 'none'} strokeWidth={p.hohl ? 2.2 : 1.8} />
        </g>
      );
    }
    return null;
  };
  const kopf = (von: V3, nach: V3, farbe: string, w: number, op: number) => {
    const a = proj(von), bq = proj(nach);
    const dx = bq.x - a.x, dy = bq.y - a.y, l = Math.hypot(dx, dy);
    if (l < 0.5) return null;
    const ux = dx / l, uy = dy / l, s = 6 + w * 1.6;
    return <path d={`M${bq.x},${bq.y}L${bq.x - ux * s - uy * s * 0.45},${bq.y - uy * s + ux * s * 0.45}L${bq.x - ux * s + uy * s * 0.45},${bq.y - uy * s - ux * s * 0.45}Z`} fill={farbe} opacity={op} />;
  };

  const schichten: React.ReactNode[] = [];
  for (let i = 0; i <= polys.length; i++) {
    const hier = stuecke.filter((s) => s.schicht === i).sort((x, y) => proj(x.mitte).d - proj(y.mitte).d);
    hier.forEach((s, j) => schichten.push(zeichne(s, `s${i}-${j}`)));
    if (i < polys.length) {
      const p = polys[i];
      const pts = poly2d[i].map((q) => `${q.x.toFixed(1)},${q.y.toFixed(1)}`).join(' ');
      const m = proj(mittel(p.ecken));
      schichten.push(<polygon key={`p${i}`} points={pts} fill={verlauf ? `url(#vl${uid}-${i})` : p.farbe} fillOpacity={verlauf ? 1 : p.deck * nebel(m.d) * (m3 ? 1.2 : 1)} stroke={p.farbe} strokeOpacity={m3 ? Math.min(1, p.deck * 4) : p.deck * 0.6} strokeWidth={m3 ? 1.4 : 0.6} strokeLinejoin="round" />);
    }
  }

  return (
    <svg
      viewBox={`0 0 ${B} ${H}`}
      className="w-full h-auto block select-none cursor-grab active:cursor-grabbing rounded-xl"
      style={{ touchAction: 'none', background: F.grund }}
      onPointerDown={(e) => {
        (e.currentTarget as Element).setPointerCapture(e.pointerId);
        zieh.current = { x: e.clientX, y: e.clientY, a: zug.a, b: zug.b };
      }}
      onPointerMove={(e) => {
        const z = zieh.current;
        if (z) setZug({ a: z.a + (e.clientX - z.x) * 0.01, b: z.b + (e.clientY - z.y) * 0.01 });
      }}
      onPointerUp={() => (zieh.current = null)}
      onPointerCancel={() => (zieh.current = null)}
      role="img"
      aria-label="3D-Darstellung, zum Drehen ziehen"
    >
      <defs>
        <filter id={`gl${uid}`} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="2.2" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        {verlauf &&
          polys.map((p, i) => {
            const ds = poly2d[i];
            const lo = ds.reduce((m, q) => (q.d < m.d ? q : m)), hi = ds.reduce((m, q) => (q.d > m.d ? q : m));
            return (
              <linearGradient key={i} id={`vl${uid}-${i}`} gradientUnits="userSpaceOnUse" x1={lo.x} y1={lo.y} x2={hi.x} y2={hi.y}>
                <stop offset="0" stopColor={p.farbe} stopOpacity={p.deck * 0.55} />
                <stop offset="1" stopColor={p.farbe} stopOpacity={p.deck * 1.5} />
              </linearGradient>
            );
          })}
      </defs>
      {bodenPfad && <path d={bodenPfad} stroke={m3 ? '#29ABCA' : F.grau} strokeWidth={m3 ? 0.8 : 0.6} strokeOpacity={m3 ? 0.28 : 0.35} fill="none" />}
      {schichten}
      {texte.map((t, i) => {
        const q = proj(t.p);
        // Regel: Beschriftungen bleiben im Bild
        const x = Math.max(12, Math.min(B - (t.dx ? 22 : 12), q.x + (t.dx ?? 0)));
        const y = Math.max(16, Math.min(H - 6, q.y + (t.dy ?? 4)));
        return (
          <text key={`t${i}`} x={x} y={y} fontSize={(t.bold ? 13.5 : 12.5) * (m3 ? 1.25 : 1)} fontWeight={m3 ? 400 : t.bold ? 700 : 600} fontFamily={m3 ? (/^[A-Za-zα-ω]/.test(t.text) ? 'KaTeX_Math, serif' : 'KaTeX_Main, serif') : undefined} fontStyle={!m3 && /^x/.test(t.text) ? 'italic' : undefined} fill={t.farbe} stroke={F.halo} strokeWidth={3.2} paintOrder="stroke" textAnchor={t.dx ? 'start' : 'middle'}>
            {t.text}
          </text>
        );
      })}
    </svg>
  );
}
