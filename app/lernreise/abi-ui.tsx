'use client';

import { Mascot, type Expression } from '@/app/components/Mascot';
import { Ctx, Tex } from './ui';
import { useShared } from './shared';
import { fmt, tn } from './expo-ui';

/* Weihnachtsfarben passend zum LearnSum-Petrol */
export const RED = '#b8323a';
export const GREEN = '#2f6b4a';
export const GOLD = '#d9a520';

/* ---------- Sumi mit Weihnachtsmütze ---------- */
export function SantaSumi({ size = 96, expression, hold, follow }: { size?: number; expression?: Expression; hold?: boolean; follow?: boolean }) {
  return (
    <span className="relative inline-block" style={{ width: size, height: (size * 54) / 52, paddingTop: 0 }}>
      <Mascot size={size} expression={expression} hold={hold} follow={follow} />
      <svg
        viewBox="0 0 40 34"
        aria-hidden
        className="absolute"
        style={{ pointerEvents: 'none', width: size * 0.62, left: size * 0.36, top: -size * 0.36, transform: 'rotate(14deg)' }}
      >
        <path d="M5 27C7 15 15 5 27 4c6-.4 9 4 8 12l-4.5 1c.4-4-1-6.5-3.5-6-4 1-2 9 7 16Z" fill={RED} />
        <path d="M8 19c4-1 8-1 11 1" stroke="#fff" strokeOpacity=".25" strokeWidth="1.4" fill="none" />
        <rect x="2" y="23.5" width="34" height="8" rx="4" fill="#fff" stroke="#e4e2dc" strokeWidth=".8" />
        <circle cx="33" cy="17" r="4.2" fill="#fff" stroke="#e4e2dc" strokeWidth=".8" />
      </svg>
    </span>
  );
}

/* ---------- Leise fallender Schnee (nur Deko) ---------- */
const FLAKES = Array.from({ length: 18 }, (_, i) => ({
  left: (i * 37) % 100,
  delay: (i * 0.7) % 6,
  dur: 6 + ((i * 13) % 5),
  size: 3 + (i % 3) * 2,
}));
export function Snow() {
  return (
    <div aria-hidden className="absolute inset-0 overflow-hidden" style={{ pointerEvents: 'none' }}>
      <style>{`@keyframes ls-snow{0%{transform:translateY(-12px)}100%{transform:translateY(520px)}}`}</style>
      {FLAKES.map((f, i) => (
        <span
          key={i}
          className="absolute top-0 rounded-full"
          style={{
            left: `${f.left}%`,
            width: f.size,
            height: f.size,
            background: '#cfe3ea',
            opacity: 0.8,
            animation: `ls-snow ${f.dur}s linear ${f.delay}s infinite`,
          }}
        />
      ))}
    </div>
  );
}

/** Kicker im Weihnachtslook */
export function XKicker({ children }: { children: React.ReactNode }) {
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full border text-xs font-semibold tracking-wide px-3 py-1 mb-3"
      style={{ borderColor: '#ecc9cb', background: '#fbf1f1', color: RED }}
    >
      <span aria-hidden>✦</span>
      {children}
    </span>
  );
}

/** Aufgabentext wie im Abi: grauer Kasten mit BE */
export function Auftrag({ children, be }: { children: React.ReactNode; be?: number }) {
  return (
    <div className="rounded-xl border border-[var(--line)] bg-[var(--soft2)] p-4 mb-4 text-[var(--ink)] leading-relaxed relative">
      {be !== undefined && <span className="absolute top-2 right-3 text-xs text-[var(--muted)]">{be} BE</span>}
      {children}
    </div>
  );
}

/* ---------- Allgemeiner Funktionsgraph mit negativen Werten ---------- */
export type XCurve = { f: (x: number) => number; color?: string; dashed?: boolean; width?: number };
export function Graph({
  curves,
  xmin,
  xmax,
  ymin,
  ymax,
  points = [],
  W = 380,
  H = 250,
  children,
  xstep = 1,
  ystep = 1,
}: {
  curves: XCurve[];
  xmin: number;
  xmax: number;
  ymin: number;
  ymax: number;
  points?: { x: number; y: number; color?: string; label?: string }[];
  W?: number;
  H?: number;
  children?: (sx: (x: number) => number, sy: (y: number) => number) => React.ReactNode;
  xstep?: number;
  ystep?: number;
}) {
  const P = 26;
  const sx = (x: number) => P + ((x - xmin) / (xmax - xmin)) * (W - 2 * P);
  const sy = (y: number) => H - P - ((y - ymin) / (ymax - ymin)) * (H - 2 * P);
  const path = (f: (x: number) => number) => {
    let d = '';
    let pen = false;
    for (let i = 0; i <= 240; i++) {
      const x = xmin + ((xmax - xmin) * i) / 240;
      const y = f(x);
      if (!isFinite(y) || y > ymax + (ymax - ymin) || y < ymin - (ymax - ymin)) {
        pen = false;
        continue;
      }
      d += `${pen ? 'L' : 'M'}${sx(x).toFixed(1)} ${sy(y).toFixed(1)}`;
      pen = true;
    }
    return d;
  };
  const xt: number[] = [];
  for (let v = Math.ceil(xmin / xstep) * xstep; v <= xmax + 1e-9; v += xstep) xt.push(Math.round(v * 1e6) / 1e6);
  const yt: number[] = [];
  for (let v = Math.ceil(ymin / ystep) * ystep; v <= ymax + 1e-9; v += ystep) yt.push(Math.round(v * 1e6) / 1e6);
  const cid = `g${W}${H}${xmin}${xmax}${ymin}${ymax}`.replace(/[.-]/g, '_');
  const x0 = sx(Math.max(xmin, Math.min(xmax, 0)));
  const y0 = sy(Math.max(ymin, Math.min(ymax, 0)));
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full max-w-lg mx-auto block rounded-xl bg-white border border-[var(--line)]" role="img" aria-label="Funktionsgraph">
      <defs>
        <clipPath id={cid}>
          <rect x={P} y={P - 6} width={W - 2 * P} height={H - 2 * P + 12} />
        </clipPath>
      </defs>
      {xt.map((v) => (
        <line key={`gx${v}`} x1={sx(v)} x2={sx(v)} y1={P - 6} y2={H - P + 6} stroke="#efeee9" />
      ))}
      {yt.map((v) => (
        <line key={`gy${v}`} x1={P - 6} x2={W - P + 6} y1={sy(v)} y2={sy(v)} stroke="#efeee9" />
      ))}
      <line x1={P - 6} x2={W - P + 8} y1={y0} y2={y0} stroke="#161719" strokeWidth="1.2" />
      <line x1={x0} x2={x0} y1={H - P + 6} y2={P - 8} stroke="#161719" strokeWidth="1.2" />
      {xt.filter((v) => v !== 0).map((v) => (
        <text key={`tx${v}`} x={sx(v)} y={y0 + 13} fontSize="10" textAnchor="middle" fill="#5f5f5c">{fmt(v, 2)}</text>
      ))}
      {yt.filter((v) => v !== 0).map((v) => (
        <text key={`ty${v}`} x={x0 - 4} y={sy(v) + 3.5} fontSize="10" textAnchor="end" fill="#5f5f5c">{fmt(v, 2)}</text>
      ))}
      <g clipPath={`url(#${cid})`}>
        {curves.map((c, i) => (
          <path key={i} d={path(c.f)} fill="none" stroke={c.color ?? '#2f6f84'} strokeWidth={c.width ?? 2.6} strokeLinecap="round" strokeDasharray={c.dashed ? '6 5' : undefined} />
        ))}
        {children?.(sx, sy)}
      </g>
      {points.map((p, i) => (
        <g key={i}>
          <circle cx={sx(p.x)} cy={sy(p.y)} r="5" fill={p.color ?? RED} stroke="#fff" strokeWidth="1.5" />
          {p.label && (
            <text x={sx(p.x) + 8} y={sy(p.y) - 8} fontSize="11" fill={p.color ?? RED} fontWeight="600">{p.label}</text>
          )}
        </g>
      ))}
    </svg>
  );
}

/* ---------- Kleine Weihnachtszeichnungen ---------- */
export function Tree({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x="-2" y="-2" width="4" height="6" fill="#7a4a24" />
      <path d="M0-30 12-12H6L14 0H-14L-6-12H-12Z" fill={GREEN} />
      <circle cx="-4" cy="-8" r="1.6" fill={RED} />
      <circle cx="5" cy="-15" r="1.6" fill={GOLD} />
      <circle cx="3" cy="-4" r="1.6" fill="#4f95aa" />
      <path d="M0-35l1.3 3h3.2l-2.6 2 1 3.2L0-28.8l-2.9 2 1-3.2-2.6-2h3.2Z" fill={GOLD} />
    </g>
  );
}

function Sled({ x, y, rot = 0 }: { x: number; y: number; rot?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      <path d="M-14 0h24q5 0 6-5" stroke="#7a4a24" strokeWidth="2" fill="none" strokeLinecap="round" />
      <line x1="-9" y1="0" x2="-9" y2="-5" stroke="#7a4a24" strokeWidth="1.6" />
      <line x1="5" y1="0" x2="5" y2="-5" stroke="#7a4a24" strokeWidth="1.6" />
      <rect x="-14" y="-8" width="24" height="3.5" rx="1.5" fill={RED} />
    </g>
  );
}

/** Schlittenhügel: Graph von f(x) = x(x−3)² mit Bäumchen und Schlitten */
export const hill = (x: number) => x * (x - 3) ** 2;
export function HuegelBild({ tangent = false, area = false }: { tangent?: boolean; area?: boolean }) {
  return (
    <Graph curves={[{ f: hill, color: '#2f6f84', width: 3 }, ...(tangent ? [{ f: (x: number) => -3 * x + 8, color: RED, dashed: true, width: 2 }] : [])]} xmin={-0.4} xmax={3.6} ymin={-0.6} ymax={5}>
      {(sx, sy) => (
        <>
          {area && (
            <path
              d={`M${sx(0)} ${sy(0)} ${Array.from({ length: 61 }, (_, i) => `L${sx((3 * i) / 60).toFixed(1)} ${sy(hill((3 * i) / 60)).toFixed(1)}`).join(' ')} L${sx(3)} ${sy(0)}Z`}
              fill="#4f95aa"
              opacity=".18"
            />
          )}
          {/* Schnee auf dem Hügel */}
          <path d={`M${sx(0)} ${sy(0)} ${Array.from({ length: 61 }, (_, i) => `L${sx((3 * i) / 60).toFixed(1)} ${(sy(hill((3 * i) / 60)) - 3).toFixed(1)}`).join(' ')}`} stroke="#d7e8ee" strokeWidth="4" fill="none" strokeLinecap="round" />
          <Tree x={sx(3.3)} y={sy(0)} s={0.9} />
          <Tree x={sx(-0.2)} y={sy(0)} s={0.7} />
          <Sled x={sx(1.35)} y={sy(hill(1.35)) - 3} rot={-8} />
          {[0.4, 0.9, 1.7, 2.3, 2.8, 3.1].map((x, i) => (
            <circle key={i} cx={sx(x)} cy={sy(4.2 - (i % 3) * 0.5)} r="1.6" fill="#cfe3ea" />
          ))}
        </>
      )}
    </Graph>
  );
}

/** Weihnachtsmarkt-Zelt: Pyramide ABCDS, A(0|0|0), B(6|0|0), C(6|6|0), D(0|6|0), S(3|3|4) */
export function ZeltBild({ strahl = false }: { strahl?: boolean } = {}) {
  const P = (x: number, y: number, z: number): [number, number] => [70 + 38 * x + 22 * y, 214 - 34 * z - 13 * y];
  const pt = { A: P(0, 0, 0), B: P(6, 0, 0), C: P(6, 6, 0), D: P(0, 6, 0), S: P(3, 3, 4), M: P(3, 0, 0) };
  const L = (a: [number, number], b: [number, number], o: React.SVGProps<SVGLineElement> = {}) => (
    <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="#161719" strokeWidth="1.8" strokeLinecap="round" {...o} />
  );
  const bulbs = (a: [number, number], b: [number, number], n: number, off = 0) =>
    Array.from({ length: n }, (_, i) => {
      const t = (i + 0.5) / n;
      return <circle key={`${a[0]}${i}`} cx={a[0] + (b[0] - a[0]) * t} cy={a[1] + (b[1] - a[1]) * t} r="3" fill={[GOLD, RED, '#4f95aa', GREEN][(i + off) % 4]} />;
    });
  const lab = (p: [number, number], t: string, dx = 0, dy = 0) => (
    <text x={p[0] + dx} y={p[1] + dy} fontSize="13" fontStyle="italic" fill="#161719">{t}</text>
  );
  return (
    <svg viewBox={`0 0 470 ${strahl ? 290 : 240}`} className="w-full max-w-lg mx-auto block rounded-xl bg-white border border-[var(--line)]" role="img" aria-label="Pyramidenförmiges Weihnachtsmarkt-Zelt">
      <polygon points={`${pt.A} ${pt.B} ${pt.S}`} fill="#f7e9e9" />
      <polygon points={`${pt.B} ${pt.C} ${pt.S}`} fill="#efdcdc" />
      {L(pt.A, pt.D, { strokeDasharray: '5 5', strokeWidth: 1.2 })}
      {L(pt.D, pt.C, { strokeDasharray: '5 5', strokeWidth: 1.2 })}
      {L(pt.D, pt.S, { strokeDasharray: '5 5', strokeWidth: 1.2 })}
      {L(pt.A, pt.B)}
      {L(pt.B, pt.C)}
      {L(pt.A, pt.S)}
      {L(pt.B, pt.S)}
      {L(pt.C, pt.S)}
      {L(pt.M, pt.S, { stroke: RED, strokeDasharray: '4 4', strokeWidth: 1.4 })}
      {bulbs(pt.A, pt.S, 6)}
      {bulbs(pt.B, pt.S, 6, 1)}
      {bulbs(pt.C, pt.S, 6, 2)}
      <path transform={`translate(${pt.S[0]} ${pt.S[1] - 10})`} d="M0-11l3 7 7.5.6-5.7 5 1.8 7.4L0 5.2-6.6 9l1.8-7.4-5.7-5L-3-4Z" fill={GOLD} stroke="#9e570e" strokeWidth=".8" />
      {strahl && (
        <g>
          <polygon points={`${P(3, -4.5, 0)} ${P(3, 1.5, 2).map((v, i) => v + (i ? -6 : 0)).join(',')} ${P(3, 1.5, 2).map((v, i) => v + (i ? 6 : 0)).join(',')}`} fill={GOLD} opacity=".25" />
          <line x1={P(3, -4.5, 0)[0]} y1={P(3, -4.5, 0)[1]} x2={P(3, 1.5, 2)[0]} y2={P(3, 1.5, 2)[1]} stroke={GOLD} strokeWidth="2.2" />
          <circle cx={P(3, 1.5, 2)[0]} cy={P(3, 1.5, 2)[1]} r="7" fill={GOLD} opacity=".5" />
          <circle cx={P(3, 1.5, 2)[0]} cy={P(3, 1.5, 2)[1]} r="3" fill="#161719" />
          <rect x={P(3, -4.5, 0)[0] - 8} y={P(3, -4.5, 0)[1] - 6} width="16" height="10" rx="2" fill="#161719" />
          {lab(P(3, 1.5, 2), 'P', 8, -6)}
          {lab(P(3, -4.5, 0), 'Strahler', 12, 4)}
        </g>
      )}
      {lab(pt.A, 'A', -14, 14)}
      {lab(pt.B, 'B', 4, 14)}
      {lab(pt.C, 'C', 6, 6)}
      {lab(pt.D, 'D', -16, -4)}
      {lab(pt.S, 'S', 14, 4)}
      {lab(pt.M, 'M', -4, 16)}
      <circle cx={pt.M[0]} cy={pt.M[1]} r="3" fill={RED} />
      <Tree x={430} y={214} s={1.3} />
      <Tree x={30} y={214} s={1} />
    </svg>
  );
}

/** Glücksrad mit 4 gleich großen Feldern, eins davon gewinnt */
export function Gluecksrad({ size = 170 }: { size?: number }) {
  const seg = (i: number) => {
    const a0 = (i * Math.PI) / 2 - Math.PI / 2;
    const a1 = a0 + Math.PI / 2;
    return `M50 50L${50 + 40 * Math.cos(a0)} ${50 + 40 * Math.sin(a0)}A40 40 0 0 1 ${50 + 40 * Math.cos(a1)} ${50 + 40 * Math.sin(a1)}Z`;
  };
  const cols = [RED, '#ffffff', GREEN, '#ffffff'];
  return (
    <svg viewBox="0 0 100 104" style={{ width: size }} className="block mx-auto" role="img" aria-label="Glücksrad">
      {[0, 1, 2, 3].map((i) => (
        <path key={i} d={seg(i)} fill={cols[i]} stroke="#161719" strokeWidth=".8" />
      ))}
      <path transform="translate(65.6 30) scale(.9)" d="M0-8l2.2 5 5.4.5-4.1 3.6 1.3 5.3L0 3.8-4.8 6.4l1.3-5.3-4.1-3.6 5.4-.5Z" fill={GOLD} />
      <text x="65.6" y="42" fontSize="5" textAnchor="middle" fill="#fff" fontWeight="700">GEWINN</text>
      {[1, 2, 3].map((i) => {
        const a = ((-45 + 90 * i) * Math.PI) / 180;
        return (
          <text key={i} x={50 + 22 * Math.cos(a)} y={50 + 22 * Math.sin(a) + 2} fontSize="5" textAnchor="middle" fill={i === 2 ? '#fff' : '#5f5f5c'}>
            Niete
          </text>
        );
      })}
      <circle cx="50" cy="50" r="4" fill={GOLD} stroke="#161719" strokeWidth=".8" />
      <path d="M50 4l-4-6h8Z" transform="translate(0 6)" fill="#161719" />
      <rect x="44" y="90" width="12" height="12" fill="#7a4a24" />
    </svg>
  );
}

/* ---------- Funktionenschar f_a(x) = x(x−a)² ---------- */
export function ScharExplorer({ ctx, id = 'schar' }: { ctx: Ctx; id?: string }) {
  const [a, setA] = useShared<number>(`${ctx.sk}:${id}:a`, 3);
  const [trace, setTrace] = useShared<boolean>(`${ctx.sk}:${id}:trace`, false);
  const f = (x: number) => x * (x - a) ** 2;
  const hx = a / 3;
  const hy = (4 * a ** 3) / 27;
  return (
    <div className="grid gap-3">
      <Graph
        curves={[
          { f, width: 3 },
          { f: hill, color: '#9fbfca', dashed: true, width: 1.6 },
          ...(trace ? [{ f: (x: number) => 4 * x ** 3, color: RED, width: 1.8, dashed: true }] : []),
        ]}
        xmin={-1}
        xmax={7}
        ymin={-2}
        ymax={34}
        ystep={4}
        points={[
          { x: hx, y: hy, label: `H(${fmt(hx, 2)} | ${fmt(hy, 2)})` },
          { x: a, y: 0, color: GREEN },
        ]}
      />
      <div className="text-center text-lg">
        <Tex t={`f_{${tn(a, 1)}}(x)=x\\,(x-${tn(a, 1)})^2`} />
      </div>
      <Slider label={<Tex t="a" />} min={0.5} max={6} step={0.5} value={a} onChange={setA} show={fmt(a, 1)} />
      <label className="flex items-center gap-2 text-sm text-[var(--ink)]">
        <input type="checkbox" checked={trace} onChange={(e) => setTrace(e.target.checked)} className="accent-[var(--steel)] w-4 h-4" />
        Ortskurve der Hochpunkte zeigen
      </label>
      <p className="text-xs text-[var(--muted)]">Gestrichelt: unser Schlittenhügel <Tex t="f_3" />. Grüner Punkt: Hügelende <Tex t="x=a" />.</p>
    </div>
  );
}

/* ---------- Spielwiese: y = a · g(b · (x − c)) + d ---------- */
const BASES: Record<string, { label: string; tex: string; g: (x: number) => number }> = {
  x2: { label: 'x²', tex: 'x^2', g: (x) => x * x },
  x3: { label: 'x³', tex: 'x^3', g: (x) => x ** 3 },
  e: { label: 'eˣ', tex: 'e^{x}', g: (x) => Math.exp(x) },
  sin: { label: 'sin x', tex: '\\sin(x)', g: (x) => Math.sin(x) },
  inv: { label: '1/x', tex: '\\tfrac{1}{x}', g: (x) => (Math.abs(x) < 1e-3 ? NaN : 1 / x) },
  sqrt: { label: '√x', tex: '\\sqrt{x}', g: (x) => (x < 0 ? NaN : Math.sqrt(x)) },
};

export function Spielwiese({ ctx, id = 'sw' }: { ctx: Ctx; id?: string }) {
  const [base, setBase] = useShared<string>(`${ctx.sk}:${id}:base`, 'x2');
  const [a, setA] = useShared<number>(`${ctx.sk}:${id}:a`, 1);
  const [b, setB] = useShared<number>(`${ctx.sk}:${id}:b`, 1);
  const [c, setC] = useShared<number>(`${ctx.sk}:${id}:c`, 0);
  const [d, setD] = useShared<number>(`${ctx.sk}:${id}:d`, 0);
  const [ghost, setGhost] = useShared<boolean>(`${ctx.sk}:${id}:ghost`, true);
  const B = BASES[base] ?? BASES.x2;
  const f = (x: number) => a * B.g(b * (x - c)) + d;
  const sgn = (v: number) => (v < 0 ? '+' : '-');
  const term =
    `${a === 1 ? '' : a === -1 ? '-' : tn(a, 1) + '\\cdot '}` +
    B.tex.replace(/x/g, `${b === 1 ? '' : tn(b, 1)}${c === 0 ? 'x' : `(x${sgn(c)}${tn(Math.abs(c), 1)})`}`).replace('\\tfrac{1}{', '\\tfrac{1}{') +
    (d === 0 ? '' : `${d > 0 ? '+' : '-'}${tn(Math.abs(d), 1)}`);
  const reset = () => {
    setA(1);
    setB(1);
    setC(0);
    setD(0);
  };
  return (
    <div className="grid gap-3">
      <div className="flex flex-wrap gap-1.5 justify-center">
        {Object.entries(BASES).map(([k, v]) => (
          <button
            key={k}
            onClick={() => setBase(k)}
            className={`px-3 py-1.5 rounded-full border text-sm ${k === base ? 'bg-[var(--ink)] !text-white border-[var(--ink)]' : 'bg-white border-[var(--line)] text-[var(--ink)]'}`}
          >
            {v.label}
          </button>
        ))}
      </div>
      <Graph
        curves={[...(ghost ? [{ f: B.g, color: '#b9b8b2', dashed: true, width: 1.6 }] : []), { f, width: 3 }]}
        xmin={-6}
        xmax={6}
        ymin={-5}
        ymax={7}
        xstep={1}
        ystep={1}
      />
      <div className="text-center text-lg">
        <Tex t={`f(x)=${term}`} />
      </div>
      <Slider label={<Tex t="a" />} min={-3} max={3} step={0.5} value={a} onChange={setA} show={fmt(a, 1)} hint="streckt in y-Richtung, spiegelt an der x-Achse" />
      <Slider label={<Tex t="b" />} min={-3} max={3} step={0.5} value={b} onChange={setB} show={fmt(b, 1)} hint="staucht in x-Richtung, spiegelt an der y-Achse" />
      <Slider label={<Tex t="c" />} min={-4} max={4} step={0.5} value={c} onChange={setC} show={fmt(c, 1)} hint="verschiebt nach links/rechts" />
      <Slider label={<Tex t="d" />} min={-4} max={4} step={0.5} value={d} onChange={setD} show={fmt(d, 1)} hint="verschiebt nach oben/unten" />
      <div className="flex flex-wrap items-center gap-4 text-sm">
        <label className="flex items-center gap-2 text-[var(--ink)]">
          <input type="checkbox" checked={ghost} onChange={(e) => setGhost(e.target.checked)} className="accent-[var(--steel)] w-4 h-4" />
          Ausgangsfunktion zeigen
        </label>
        <button onClick={reset} className="text-[var(--muted)] underline underline-offset-2">Zurücksetzen</button>
      </div>
    </div>
  );
}

/* ---------- Binomialverteilung zum Einstellen ---------- */
export function binomPmf(n: number, p: number): number[] {
  const out: number[] = [];
  let c = 1; // Binomialkoeffizient (n über k), schrittweise
  for (let k = 0; k <= n; k++) {
    out.push(c * p ** k * (1 - p) ** (n - k));
    c = (c * (n - k)) / (k + 1);
  }
  return out;
}

export function BinomExplorer({ ctx, id = 'bin', n0 = 20, p0 = 0.25 }: { ctx: Ctx; id?: string; n0?: number; p0?: number }) {
  const [n, setN] = useShared<number>(`${ctx.sk}:${id}:n`, n0);
  const [p, setP] = useShared<number>(`${ctx.sk}:${id}:p`, p0);
  const [lo, setLo] = useShared<number>(`${ctx.sk}:${id}:lo`, 0);
  const [hi, setHi] = useShared<number>(`${ctx.sk}:${id}:hi`, 5);
  const [showMu, setShowMu] = useShared<boolean>(`${ctx.sk}:${id}:mu`, true);
  const pmf = binomPmf(n, p);
  const a = Math.min(lo, n);
  const b = Math.min(Math.max(hi, a), n);
  const sum = pmf.slice(a, b + 1).reduce((s, v) => s + v, 0);
  const mu = n * p;
  const sigma = Math.sqrt(n * p * (1 - p));
  const W = 400;
  const H = 230;
  const L = 34;
  const R = 10;
  const T = 14;
  const B = 28;
  const ymax = Math.max(...pmf) * 1.15;
  const bw = (W - L - R) / (n + 1);
  const sx = (k: number) => L + k * bw;
  const sy = (v: number) => H - B - (v / ymax) * (H - B - T);
  const every = n <= 20 ? 1 : n <= 40 ? 2 : 5;
  const ystep = ymax > 0.5 ? 0.1 : ymax > 0.2 ? 0.05 : ymax > 0.08 ? 0.02 : 0.01;
  const yt: number[] = [];
  for (let v = ystep; v < ymax; v += ystep) yt.push(v);
  return (
    <div className="grid gap-3">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full max-w-lg mx-auto block rounded-xl bg-white border border-[var(--line)]" role="img" aria-label="Histogramm der Binomialverteilung">
        {yt.map((v) => (
          <g key={v}>
            <line x1={L} x2={W - R} y1={sy(v)} y2={sy(v)} stroke="#efeee9" />
            <text x={L - 4} y={sy(v) + 3.5} fontSize="9" textAnchor="end" fill="#5f5f5c">{fmt(v, 2)}</text>
          </g>
        ))}
        {showMu && (
          <rect x={sx(mu - sigma) + bw / 2} y={T} width={Math.max(0, 2 * sigma * bw)} height={H - B - T} fill="#4f95aa" opacity=".08" />
        )}
        {pmf.map((v, k) => (
          <rect
            key={k}
            x={sx(k) + bw * 0.08}
            y={sy(v)}
            width={bw * 0.84}
            height={Math.max(0, H - B - sy(v))}
            fill={k >= a && k <= b ? RED : '#4f95aa'}
            opacity={k >= a && k <= b ? 0.9 : 0.75}
          />
        ))}
        <line x1={L} x2={W - R} y1={H - B} y2={H - B} stroke="#161719" strokeWidth="1.2" />
        {pmf.map((_, k) =>
          k % every === 0 ? (
            <text key={k} x={sx(k) + bw / 2} y={H - B + 13} fontSize="9" textAnchor="middle" fill="#5f5f5c">{k}</text>
          ) : null,
        )}
        {showMu && (
          <g>
            <line x1={sx(mu) + bw / 2} x2={sx(mu) + bw / 2} y1={T - 4} y2={H - B} stroke="#161719" strokeDasharray="4 4" />
            <text x={sx(mu) + bw / 2 + 4} y={T + 6} fontSize="10" fill="#161719">μ = {fmt(mu, 2)}</text>
          </g>
        )}
        <text x={W - R} y={H - 4} fontSize="11" textAnchor="end" fontStyle="italic" fill="#161719">k</text>
      </svg>
      <div className="text-center text-base">
        <Tex t={`X\\sim B(${n};\\,${tn(p, 2)}),\\quad P(${a}\\le X\\le ${b})\\approx ${tn(sum, 3)}`} />
      </div>
      <Slider label={<Tex t="n" />} min={1} max={50} step={1} value={n} onChange={setN} show={String(n)} hint="Anzahl der Durchführungen" />
      <Slider label={<Tex t="p" />} min={0.05} max={0.95} step={0.05} value={p} onChange={setP} show={fmt(p, 2)} hint="Trefferwahrscheinlichkeit" />
      <Slider label={<Tex t="k_1" />} min={0} max={n} step={1} value={a} onChange={setLo} show={String(a)} hint="Intervall von …" />
      <Slider label={<Tex t="k_2" />} min={0} max={n} step={1} value={b} onChange={setHi} show={String(b)} hint="… bis (rot markiert)" />
      <label className="flex items-center gap-2 text-sm text-[var(--ink)]">
        <input type="checkbox" checked={showMu} onChange={(e) => setShowMu(e.target.checked)} className="accent-[var(--steel)] w-4 h-4" />
        Erwartungswert <Tex t="\mu" /> und Bereich <Tex t="\mu\pm\sigma" /> zeigen (<Tex t={`\\sigma\\approx${tn(sigma, 2)}`} />)
      </label>
    </div>
  );
}

function Slider({
  label,
  min,
  max,
  step,
  value,
  onChange,
  show,
  hint,
}: {
  label: React.ReactNode;
  min: number;
  max: number;
  step: number;
  value: number;
  onChange: (v: number) => void;
  show?: string;
  hint?: string;
}) {
  return (
    <label className="grid gap-0.5 text-sm">
      <span className="flex items-center gap-3">
        <span className="w-8 shrink-0 text-[var(--ink)] text-base">{label}</span>
        <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} className="flex-1 accent-[var(--steel)] h-8" style={{ touchAction: 'pan-y' }} />
        <span className="w-12 text-right tabular-nums font-semibold text-[var(--steel-dk)]">{show ?? fmt(value, 2)}</span>
      </span>
      {hint && <span className="pl-11 text-xs text-[var(--muted)]">{hint}</span>}
    </label>
  );
}
