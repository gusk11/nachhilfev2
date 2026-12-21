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
