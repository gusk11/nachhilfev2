'use client';

import { useState } from 'react';
import { Btn, Ctx, Tex, parseNum } from './ui';
import { useShared } from './shared';

/* ---------- Zahlen für Text und LaTeX ---------- */
export function fmt(x: number, d = 2) {
  const s = Number(x.toFixed(d)).toString();
  const [i, f] = s.split('.');
  const g = i.replace(/\B(?=(\d{3})+(?!\d))/g, '\u2009');
  return f ? `${g},${f}` : g;
}
/** Zahl für LaTeX mit deutschem Komma */
export function tn(x: number, d = 2) {
  const s = Number(x.toFixed(d)).toString();
  const [i, f] = s.split('.');
  const g = i.replace(/\B(?=(\d{3})+(?!\d))/g, '\\,');
  return f ? `${g}{,}${f}` : g;
}

/* ---------- Kleine Rechenaufgaben mit Lösungsweg direkt darunter ---------- */
export type QItem = {
  q: React.ReactNode;
  answer: number;
  unit?: string;
  tol?: number; // relative Toleranz
  hint?: React.ReactNode;
  solution: React.ReactNode; // kurzer Lösungsweg (LaTeX)
};

export function QuickSet({ items, ctx, id = 'qs' }: { items: QItem[]; ctx: Ctx; id?: string }) {
  const k = `${ctx.sk}:${id}`;
  const [vals, setVals] = useShared<string[]>(`${k}:vals`, items.map(() => ''));
  const [ok, setOk] = useShared<boolean[]>(`${k}:ok`, items.map(() => false));
  const [bad, setBad] = useShared<boolean[]>(`${k}:bad`, items.map(() => false));
  const [hint, setHint] = useShared<boolean[]>(`${k}:hint`, items.map(() => false));
  const [peek, setPeek] = useShared<boolean>(`${k}:peek`, false);

  const finish = (no: boolean[], peeked: boolean) => {
    if (no.every(Boolean)) ctx.complete(peeked ? 0 : 1);
  };
  const check = (i: number) => {
    const v = parseNum(vals[i] ?? '');
    const it = items[i];
    const good = !isNaN(v) && Math.abs(v - it.answer) <= Math.max(Math.abs(it.answer) * (it.tol ?? 0.004), 1e-9);
    setBad((b) => b.map((x, j) => (j === i ? !good : x)));
    if (good) {
      const no = ok.map((x, j) => (j === i ? true : x));
      setOk(no);
      finish(no, peek);
    }
  };
  const reveal = (i: number) => {
    setPeek(true);
    setVals((vs) => vs.map((x, j) => (j === i ? fmt(items[i].answer, 4) : x)));
    const no = ok.map((x, j) => (j === i ? true : x));
    setOk(no);
    finish(no, true);
  };

  return (
    <div className="grid gap-3">
      {items.map((it, i) => {
        const unlocked = i === 0 || ok[i - 1];
        return (
          <div
            key={i}
            className={`rounded-xl border p-4 transition ${
              ok[i] ? 'border-[var(--ok)] bg-[var(--ok-soft)]' : unlocked ? 'border-[var(--line)] bg-[var(--card)]' : 'border-[var(--line)] bg-[var(--soft)] opacity-40'
            }`}
          >
            <div className="text-[var(--ink)] mb-2 leading-snug">{it.q}</div>
            <div className="flex flex-wrap items-center gap-2">
              <input
                disabled={!unlocked || ok[i]}
                inputMode="decimal"
                value={vals[i] ?? ''}
                onChange={(e) => {
                  const val = e.target.value;
                  setVals((vs) => vs.map((x, j) => (j === i ? val : x)));
                }}
                onKeyDown={(e) => e.key === 'Enter' && check(i)}
                placeholder="Ergebnis"
                className="w-32 px-3 py-2 outline-none"
              />
              {it.unit && <span className="text-[var(--muted)] text-sm">{it.unit}</span>}
              {!ok[i] && unlocked && (
                <>
                  <Btn onClick={() => check(i)} className="!py-2">Prüfen</Btn>
                  {it.hint && (
                    <Btn variant="ghost" className="!py-2" onClick={() => setHint((h) => h.map((x, j) => (j === i ? true : x)))}>
                      Tipp
                    </Btn>
                  )}
                  {bad[i] && (
                    <Btn variant="ghost" className="!py-2" onClick={() => reveal(i)}>
                      Lösung
                    </Btn>
                  )}
                </>
              )}
              {ok[i] && <span className="text-[var(--ok-t)] text-sm font-semibold">✓ richtig</span>}
            </div>
            {bad[i] && !ok[i] && <p className="text-[var(--err)] text-sm mt-2">Das passt noch nicht – nochmal rechnen oder Tipp ansehen.</p>}
            {hint[i] && !ok[i] && it.hint && <p className="text-[var(--steel-dk)] text-sm mt-2">💡 {it.hint}</p>}
            {ok[i] && (
              <div className="mt-3 text-sm text-[var(--ink)] border-l-2 border-[var(--steel)] pl-3 overflow-x-auto">{it.solution}</div>
            )}
          </div>
        );
      })}
    </div>
  );
}

/** Lösungsübersicht für das Lehrerfenster */
export function SolList({ items }: { items: QItem[] }) {
  return (
    <ol className="space-y-3 list-decimal pl-5">
      {items.map((it, i) => (
        <li key={i}>
          <div className="text-[var(--muted)] text-sm mb-1">{it.q}</div>
          <div className="overflow-x-auto">{it.solution}</div>
        </li>
      ))}
    </ol>
  );
}

/* ---------- Funktionsgraph ---------- */
export type Curve = { f: (x: number) => number; color?: string; dashed?: boolean; label?: string };

function niceStep(range: number, target = 5) {
  const raw = range / target;
  const p = Math.pow(10, Math.floor(Math.log10(raw)));
  const n = raw / p;
  return (n < 1.5 ? 1 : n < 3.5 ? 2 : n < 7.5 ? 5 : 10) * p;
}

export function Plot({
  curves,
  xmin = 0,
  xmax,
  ymax,
  points = [],
  xlabel = 'x',
  ylabel = 'y',
}: {
  curves: Curve[];
  xmin?: number;
  xmax: number;
  ymax: number;
  points?: { x: number; y: number; color?: string }[];
  xlabel?: string;
  ylabel?: string;
}) {
  const W = 360;
  const H = 230;
  const L = 44;
  const R = 12;
  const T = 12;
  const B = 30;
  const sx = (x: number) => L + ((x - xmin) / (xmax - xmin)) * (W - L - R);
  const sy = (y: number) => H - B - (Math.max(0, Math.min(y, ymax * 1.05)) / ymax) * (H - B - T);
  const xs = Math.max(1, niceStep(xmax - xmin, 6));
  const ys = niceStep(ymax, 4);
  const path = (f: (x: number) => number) => {
    let d = '';
    for (let i = 0; i <= 140; i++) {
      const x = xmin + ((xmax - xmin) * i) / 140;
      const y = f(x);
      d += `${i ? 'L' : 'M'}${sx(x).toFixed(1)} ${sy(y).toFixed(1)}`;
    }
    return d;
  };
  const xt: number[] = [];
  for (let v = Math.ceil(xmin / xs) * xs; v <= xmax + 1e-9; v += xs) xt.push(Math.round(v * 1e6) / 1e6);
  const yt: number[] = [];
  for (let v = 0; v <= ymax + 1e-9; v += ys) yt.push(Math.round(v * 1e6) / 1e6);
  const cid = `pc${Math.round(xmax * 100)}${Math.round(ymax)}`;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full max-w-lg mx-auto block rounded-xl bg-white border border-[var(--line)]" role="img" aria-label="Funktionsgraph">
      <defs>
        <clipPath id={cid}>
          <rect x={L} y={T} width={W - L - R} height={H - B - T} />
        </clipPath>
      </defs>
      {yt.map((v) => (
        <g key={`y${v}`}>
          <line x1={L} x2={W - R} y1={sy(v)} y2={sy(v)} stroke="#e8e7e3" />
          <text x={L - 6} y={sy(v) + 4} fontSize="11" textAnchor="end" fill="#5f5f5c">{v >= 1000 ? `${v / 1000}k` : v}</text>
        </g>
      ))}
      {xt.map((v) => (
        <g key={`x${v}`}>
          <line x1={sx(v)} x2={sx(v)} y1={T} y2={H - B} stroke="#e8e7e3" />
          <text x={sx(v)} y={H - B + 15} fontSize="11" textAnchor="middle" fill="#5f5f5c">{v}</text>
        </g>
      ))}
      <line x1={L} x2={W - R} y1={H - B} y2={H - B} stroke="#161719" strokeWidth="1.3" />
      <line x1={sx(Math.max(0, xmin))} x2={sx(Math.max(0, xmin))} y1={T} y2={H - B} stroke="#161719" strokeWidth="1.3" />
      <text x={W - R} y={H - 4} fontSize="12" textAnchor="end" fill="#161719" fontStyle="italic">{xlabel}</text>
      <text x={L + 6} y={T + 10} fontSize="12" fill="#161719" fontStyle="italic">{ylabel}</text>
      <g clipPath={`url(#${cid})`}>
        {curves.map((c, i) => (
          <path key={i} d={path(c.f)} fill="none" stroke={c.color ?? '#2f6f84'} strokeWidth="2.6" strokeLinecap="round" strokeDasharray={c.dashed ? '6 5' : undefined} />
        ))}
      </g>
      {points.map((p, i) => (
        <circle key={i} cx={sx(p.x)} cy={sy(p.y)} r="5" fill={p.color ?? '#b5483a'} stroke="#fff" strokeWidth="1.5" />
      ))}
    </svg>
  );
}

/* ---------- Regler ---------- */
function Slide({ label, min, max, step, value, onChange, show }: { label: React.ReactNode; min: number; max: number; step: number; value: number; onChange: (v: number) => void; show?: string }) {
  return (
    <label className="flex items-center gap-3 text-sm">
      <span className="w-14 shrink-0 text-[var(--ink)] text-base">{label}</span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} className="flex-1 accent-[var(--steel)] h-8" style={{ touchAction: 'pan-y' }} />
      <span className="w-16 text-right tabular-nums font-semibold text-[var(--steel-dk)]">{show ?? fmt(value, 2)}</span>
    </label>
  );
}

/* Parameter-Entdecker: f(x) = a · b^x */
export function ParamExplorer({ ctx, vary = 'both', a0 = 1, b0 = 2, id = 'pe' }: { ctx: Ctx; vary?: 'a' | 'b' | 'both'; a0?: number; b0?: number; id?: string }) {
  const [a, setA] = useShared<number>(`${ctx.sk}:${id}:a`, a0);
  const [b, setB] = useShared<number>(`${ctx.sk}:${id}:b`, b0);
  const f = (x: number) => a * Math.pow(b, x);
  const ymax = Math.max(8, Math.min(40, Math.ceil(Math.max(f(0), f(4)) / 4) * 4));
  return (
    <div className="grid gap-3">
      <Plot curves={[{ f }]} xmin={-2} xmax={4} ymax={ymax} points={[{ x: 0, y: a, color: '#161719' }]} />
      <div className="text-center text-lg">
        <Tex t={`f(x)=${tn(a, 2)}\\cdot ${tn(b, 2)}^{x}`} />
      </div>
      {vary !== 'a' && <Slide label={<Tex t="b" />} min={0.1} max={2.5} step={0.05} value={b} onChange={setB} />}
      {vary !== 'b' && <Slide label={<Tex t="a" />} min={0.5} max={6} step={0.5} value={a} onChange={setA} />}
      <div className="grid grid-cols-5 gap-1 text-center text-xs sm:text-sm">
        {[0, 1, 2, 3, 4].map((x) => (
          <div key={x} className="rounded-lg bg-[var(--soft)] border border-[var(--line)] py-1.5">
            <div className="text-[var(--muted)]">x = {x}</div>
            <div className="font-semibold tabular-nums">{fmt(f(x), 2)}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* Passende Parameter finden: Punkte vorgegeben, a und b per Regler */
export function FitGame({ ctx, a, b, id = 'fit' }: { ctx: Ctx; a: number; b: number; id?: string }) {
  const [ga, setGa] = useShared<number>(`${ctx.sk}:${id}:ga`, 1);
  const [gb, setGb] = useShared<number>(`${ctx.sk}:${id}:gb`, 1.5);
  const [tries, setTries] = useShared<number>(`${ctx.sk}:${id}:tries`, 0);
  const [done, setDone] = useShared<boolean>(`${ctx.sk}:${id}:done`, false);
  const [msg, setMsg] = useState('');
  const target = (x: number) => a * Math.pow(b, x);
  const f = (x: number) => ga * Math.pow(gb, x);
  const ymax = Math.max(6, Math.ceil((Math.max(target(0), target(2)) * 1.25) / 2) * 2);
  const pts = [0, 1, 2].map((x) => ({ x, y: target(x) }));
  const ok = Math.abs(ga - a) < 0.01 && Math.abs(gb - b) < 0.01;

  const check = () => {
    if (ok) {
      setDone(true);
      ctx.complete(tries === 0 ? 1 : 0);
    } else {
      setTries((t) => t + 1);
      const hit0 = Math.abs(f(0) - a) < 0.01;
      setMsg(hit0 ? 'Der Startpunkt auf der y-Achse stimmt – jetzt den Wachstumsfaktor b anpassen.' : 'Der Graph läuft noch nicht durch alle roten Punkte. Beginne bei x = 0: Das ist a.');
    }
  };
  const reveal = () => {
    setGa(a);
    setGb(b);
    setDone(true);
    ctx.complete(0);
  };
  return (
    <div className="grid gap-3">
      <Plot curves={[{ f }]} xmin={-1} xmax={3} ymax={ymax} points={pts} />
      <div className="text-center text-lg">
        <Tex t={`f(x)=${tn(ga, 2)}\\cdot ${tn(gb, 2)}^{x}`} />
      </div>
      <Slide label={<Tex t="a" />} min={0.5} max={10} step={0.5} value={ga} onChange={(v) => !done && setGa(v)} />
      <Slide label={<Tex t="b" />} min={0.1} max={4} step={0.1} value={gb} onChange={(v) => !done && setGb(v)} />
      {!done ? (
        <div className="flex flex-wrap items-center gap-2">
          <Btn onClick={check}>Prüfen</Btn>
          {tries >= 2 && <Btn variant="ghost" onClick={reveal}>Lösung zeigen</Btn>}
          {msg && <span className="text-[var(--err)] text-sm">{msg}</span>}
        </div>
      ) : (
        <p className="text-[var(--ok-t)] font-semibold">
          ✓ Passt: <Tex t={`f(x)=${tn(a, 2)}\\cdot ${tn(b, 2)}^{x}`} />
        </p>
      )}
    </div>
  );
}

/* Sparplan: Zinseszins gegen einfachen Zins */
export function SparPlot({ ctx, id = 'sp', k0 = 1000, p0 = 5, n0 = 20, showSimple = true }: { ctx: Ctx; id?: string; k0?: number; p0?: number; n0?: number; showSimple?: boolean }) {
  const [k, setK] = useShared<number>(`${ctx.sk}:${id}:k`, k0);
  const [p, setP] = useShared<number>(`${ctx.sk}:${id}:p`, p0);
  const [n, setN] = useShared<number>(`${ctx.sk}:${id}:n`, n0);
  const q = 1 + p / 100;
  const exp = (x: number) => k * Math.pow(q, x);
  const lin = (x: number) => k * (1 + (p / 100) * x);
  const ymax = Math.max(1000, Math.ceil(exp(n) / 500) * 500);
  return (
    <div className="grid gap-3">
      <Plot
        curves={[{ f: exp }, ...(showSimple ? [{ f: lin, dashed: true, color: '#b5483a' }] : [])]}
        xmin={0}
        xmax={n}
        ymax={ymax}
        xlabel="Jahre"
        ylabel="€"
        points={[{ x: 0, y: k, color: '#161719' }]}
      />
      <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm justify-center">
        <span><span className="inline-block w-4 h-1 align-middle bg-[var(--steel)] mr-1" />mit Zinseszins</span>
        {showSimple && <span><span className="inline-block w-4 h-0 border-t-2 border-dashed border-[var(--err)] align-middle mr-1" />nur einfache Zinsen</span>}
      </div>
      <Slide label={<Tex t="K_0" />} min={500} max={5000} step={100} value={k} onChange={setK} show={`${fmt(k, 0)} €`} />
      <Slide label={<Tex t="p" />} min={0} max={10} step={0.5} value={p} onChange={setP} show={`${fmt(p, 1)} %`} />
      <Slide label={<Tex t="n" />} min={1} max={30} step={1} value={n} onChange={setN} show={`${n} J.`} />
      <div className="grid grid-cols-2 gap-2 text-center">
        <div className="rounded-xl bg-[var(--soft)] border border-[var(--line)] p-3">
          <div className="text-xs text-[var(--muted)]">Faktor <Tex t="q" /></div>
          <div className="text-lg font-semibold tabular-nums">{fmt(q, 3)}</div>
        </div>
        <div className="rounded-xl bg-[var(--claude-soft)] border border-[var(--line)] p-3">
          <div className="text-xs text-[var(--muted)]">Kapital nach {n} Jahren</div>
          <div className="text-lg font-semibold tabular-nums">{fmt(exp(n), 2)} €</div>
          {showSimple && <div className="text-xs text-[var(--muted)]">einfache Zinsen: {fmt(lin(n), 2)} €</div>}
        </div>
      </div>
    </div>
  );
}

/* Aufdeckkarten für die Potenzregeln */
export function RuleCards({ ctx, rules }: { ctx: Ctx; rules: { name: string; tex: string; example: string }[] }) {
  const [open, setOpen] = useShared<number[]>(`${ctx.sk}:open`, []);
  return (
    <div className="grid grid-cols-2 gap-2">
      {rules.map((r, i) => {
        const o = open.includes(i);
        return (
          <button
            key={i}
            onClick={() => setOpen((a) => (a.includes(i) ? a.filter((x) => x !== i) : [...a, i]))}
            className={`text-left rounded-xl border px-3 py-2.5 transition ${o ? 'border-[var(--steel)] bg-[var(--claude-soft)]' : 'border-[var(--line)] bg-[var(--card)] hover:border-[var(--steel)]'}`}
          >
            <div className="flex items-start justify-between gap-2">
              <span className="font-semibold text-[var(--ink)] leading-snug">{r.name}</span>
              <span className="text-[var(--muted)] text-lg leading-none" aria-hidden>{o ? '–' : '+'}</span>
            </div>
            {o && (
              <div className="mt-2 grid gap-1 overflow-x-auto">
                <div className="text-lg"><Tex t={r.tex} /></div>
                <div className="text-sm text-[var(--muted)]"><Tex t={r.example} /></div>
              </div>
            )}
          </button>
        );
      })}
    </div>
  );
}
