'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import katex from 'katex';
import { useShared } from './shared';

export type Ctx = {
  sk: string; // Schlüssel-Präfix des Schritts (für geteilten Zustand)
  completed: boolean;
  complete: (points: 0 | 1) => void;
  openBoard: () => void;
};

/* Skaliert Inhalt, der nicht umbrechen soll (Gleichungen, Grafiken), proportional herunter, damit er auf jedem Bildschirm
   in gleicher Anordnung zu sehen ist (nebeneinander statt untereinander). */
export function FitBox({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  const outer = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const [m, setM] = useState({ scale: 1, h: 0 });
  useEffect(() => {
    const o = outer.current;
    const i = inner.current;
    if (!o || !i) return;
    const measure = () => {
      const w = i.scrollWidth;
      const h = i.offsetHeight;
      const sc = w > 0 ? Math.min(1, o.clientWidth / w) : 1;
      setM((p) => (Math.abs(p.scale - sc) < 0.002 && p.h === h * sc ? p : { scale: sc, h: h * sc }));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(o);
    ro.observe(i);
    return () => ro.disconnect();
  }, []);
  return (
    <div ref={outer} className={className} style={{ width: '100%', height: m.h || undefined, overflow: 'hidden' }}>
      <div
        ref={inner}
        style={{ width: 'max-content', transform: `scale(${m.scale})`, transformOrigin: 'top left', marginInline: m.scale < 1 ? 0 : 'auto' }}
      >
        {children}
      </div>
    </div>
  );
}

export function Tex({ t, block }: { t: string; block?: boolean }) {
  const html = useMemo(
    () => katex.renderToString(t, { throwOnError: false, displayMode: !!block }),
    [t, block],
  );
  return <span dangerouslySetInnerHTML={{ __html: html }} />;
}

export function Card({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`okto-card p-5 sm:p-6 ${className}`}
    >
      {children}
    </div>
  );
}

export function Kicker({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-block rounded-full border border-[var(--line)] bg-[var(--soft)] text-[var(--steel-dk)] text-xs font-semibold tracking-wide px-3 py-1 mb-3">
      {children}
    </span>
  );
}

export function H({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="text-2xl sm:text-3xl font-bold text-[var(--ink)] leading-tight mb-3">
      {children}
    </h2>
  );
}

export function Btn({
  children,
  onClick,
  disabled,
  variant = 'primary',
  className = '',
}: {
  children: React.ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  variant?: 'primary' | 'ghost';
  className?: string;
}) {
  const base =
    'rounded-full px-5 py-2.5 text-sm font-semibold transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed';
  const v =
    variant === 'primary'
      ? 'okto-btn bg-[var(--prim)] text-[var(--prim-t)] hover:bg-[var(--prim-h)]'
      : 'okto-btn bg-[var(--card)] text-[var(--ink)] border border-[var(--line)] hover:border-[var(--steel)]';
  return (
    <button onClick={onClick} disabled={disabled} className={`${base} ${v} ${className}`}>
      {children}
    </button>
  );
}

export function DrawChip({ text, ctx }: { text: string; ctx: Ctx }) {
  return (
    <button
      onClick={ctx.openBoard}
      className="mt-4 inline-flex items-center gap-2 rounded-full border border-dashed border-[var(--steel)] text-[var(--steel-dk)] text-sm px-4 py-2 hover:bg-[var(--claude-soft)] transition"
    >
      <span className="oi oi-tafel" /> Zeichne: {text}
    </button>
  );
}

export function Explain({ children }: { children: React.ReactNode }) {
  return (
    <div className="mt-4 rounded-xl bg-[var(--claude-soft)] border border-[var(--line)] p-4 text-[var(--ink)] text-sm sm:text-base leading-relaxed">
      {children}
    </div>
  );
}

/* Multiple Choice: Klick = sofort prüfen. Erster Versuch zählt für die Punkte. */
export function MC({
  question,
  options,
  correct,
  explain,
  ctx,
  id = 'mc',
}: {
  id?: string;
  question: React.ReactNode;
  options: string[];
  correct: number;
  explain: React.ReactNode;
  ctx: Ctx;
}) {
  const [wrong, setWrong] = useShared<number[]>(`${ctx.sk}:${id}:wrong`, []);
  const [right, setRight] = useShared<boolean>(`${ctx.sk}:${id}:right`, false);

  const pick = (i: number) => {
    if (right || wrong.includes(i)) return;
    if (i === correct) {
      setRight(true);
      ctx.complete(wrong.length === 0 ? 1 : 0);
    } else {
      setWrong((w) => [...w, i]);
    }
  };

  return (
    <div>
      <div className="text-lg sm:text-xl text-[var(--ink)] mb-4 leading-snug">{question}</div>
      <div className="grid gap-3">
        {options.map((o, i) => {
          const isWrong = wrong.includes(i);
          const isRight = right && i === correct;
          return (
            <button
              key={i}
              onClick={() => pick(i)}
              className={`text-left rounded-xl border px-4 py-3 text-base transition-all ${
                isRight
                  ? 'bg-[var(--ok-soft)] border-[var(--ok)] text-[var(--ok-t)]'
                  : isWrong
                    ? 'bg-[var(--err-soft)] border-[var(--err)] text-[var(--err)] line-through opacity-70'
                    : 'bg-[var(--card)] border-[var(--line)] text-[var(--ink)] hover:border-[var(--steel)]'
              }`}
            >
              {o}
            </button>
          );
        })}
      </div>
      {wrong.length > 0 && !right && (
        <p className="mt-3 text-[var(--err)] text-sm">Nicht ganz – versuch es nochmal.</p>
      )}
      {right && <Explain>{explain}</Explain>}
    </div>
  );
}

export function parseNum(s: string): number {
  const t = s.replace(/,/g, '.').replace(/\s/g, '').replace(/^−/, '-');
  // Brüche wie 7/16 oder -3/4 sind erlaubt
  const m = t.match(/^(-?\d*\.?\d+)\/(-?\d*\.?\d+)$/);
  if (m) return Number(m[1]) / Number(m[2]);
  return parseFloat(t);
}

/* Rechenkette: mehrere Zeilen, jede mit Zahl-Eingabe, Tipp und Lösung. */
export type Row = {
  label: React.ReactNode;
  answer: number;
  unit: string;
  tol?: number; // relative Toleranz
  hint: React.ReactNode;
};

export function CalcChain({ rows, ctx }: { rows: Row[]; ctx: Ctx }) {
  const k = `${ctx.sk}:calc`;
  const [vals, setVals] = useShared<string[]>(`${k}:vals`, rows.map(() => ''));
  const [ok, setOk] = useShared<boolean[]>(`${k}:ok`, rows.map(() => false));
  const [hint, setHint] = useShared<boolean[]>(`${k}:hint`, rows.map(() => false));
  const [peek, setPeek] = useShared<boolean>(`${k}:peek`, false);
  const [bad, setBad] = useShared<boolean[]>(`${k}:bad`, rows.map(() => false));

  const check = (i: number) => {
    const v = parseNum(vals[i] ?? '');
    const r = rows[i];
    const good = !isNaN(v) && Math.abs(v - r.answer) <= Math.abs(r.answer) * (r.tol ?? 0.03);
    setBad((b) => b.map((x, j) => (j === i ? !good : x)));
    if (good) {
      const no = ok.map((x, j) => (j === i ? true : x));
      setOk(no);
      if (no.every(Boolean)) ctx.complete(peek ? 0 : 1);
    }
  };

  const reveal = (i: number) => {
    setPeek(true);
    setVals((vs) => vs.map((x, j) => (j === i ? String(r2(rows[i].answer)) : x)));
    const no = ok.map((x, j) => (j === i ? true : x));
    setOk(no);
    if (no.every(Boolean)) ctx.complete(0);
  };

  return (
    <div className="grid gap-4">
      {rows.map((r, i) => {
        const unlocked = i === 0 || ok[i - 1];
        return (
          <div
            key={i}
            className={`rounded-xl border p-4 transition ${
              ok[i]
                ? 'border-[var(--ok)] bg-[var(--ok-soft)]'
                : unlocked
                  ? 'border-[var(--line)] bg-[var(--card)]'
                  : 'border-[var(--line)] bg-[var(--soft)] opacity-40'
            }`}
          >
            <div className="text-[var(--ink)] mb-2">{r.label}</div>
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
                placeholder="Zahl"
                className="w-28 rounded-lg bg-[var(--card)] border border-[var(--line)] px-3 py-2 text-[var(--ink)] outline-none focus:border-[var(--steel)]"
              />
              <span className="text-[var(--muted)] text-sm">{r.unit}</span>
              {!ok[i] && unlocked && (
                <>
                  <Btn onClick={() => check(i)} className="!py-2">
                    Prüfen
                  </Btn>
                  <Btn
                    variant="ghost"
                    className="!py-2"
                    onClick={() => setHint((h) => h.map((x, j) => (j === i ? true : x)))}
                  >
                    Tipp
                  </Btn>
                  {bad[i] && (
                    <Btn variant="ghost" className="!py-2" onClick={() => reveal(i)}>
                      Lösung
                    </Btn>
                  )}
                </>
              )}
              {ok[i] && <span className="text-[var(--ok-t)] text-sm font-semibold">✓ richtig</span>}
            </div>
            {bad[i] && !ok[i] && (
              <p className="text-[var(--err)] text-sm mt-2">Das passt noch nicht – schau auf den Tipp.</p>
            )}
            {hint[i] && !ok[i] && (
              <p className="text-[var(--steel-dk)] text-sm mt-2">💡 {r.hint}</p>
            )}
          </div>
        );
      })}
    </div>
  );
}

function r2(x: number) {
  const a = Math.abs(x);
  if (a >= 100) return Math.round(x * 10) / 10;
  if (a >= 1) return Math.round(x * 100) / 100;
  return Math.round(x * 10000) / 10000;
}

/* Reaktionsgleichung ausgleichen mit Atombilanz in Echtzeit */
export type Species = { name: string; formula: React.ReactNode; atoms: Record<string, number> };

export function Balancer({
  left,
  right,
  solution,
  elements,
  ctx,
}: {
  left: Species[];
  right: Species[];
  solution: number[]; // left then right
  elements: string[];
  ctx: Ctx;
}) {
  const all = [...left, ...right];
  const k = `${ctx.sk}:bal`;
  const [coef, setCoef] = useShared<number[]>(`${k}:coef`, all.map(() => 1));
  const [done, setDone] = useShared<boolean>(`${k}:done`, false);
  const [tries, setTries] = useShared<number>(`${k}:tries`, 0);
  const [msg, setMsg] = useShared<string>(`${k}:msg`, '');

  const sum = (side: Species[], offset: number, el: string) =>
    side.reduce((s, sp, i) => s + coef[offset + i] * (sp.atoms[el] ?? 0), 0);

  const balanced = elements.every((e) => sum(left, 0, e) === sum(right, left.length, e));
  // Kleinstes ganzzahliges Verhältnis erkennen (z. B. 2 4 76 ... statt 1 19 ...)
  const minimal = (() => {
    const g = (a: number, b: number): number => (b ? g(b, a % b) : a);
    return coef.reduce((a, b) => g(a, b), 0) === 1;
  })();

  const set = (i: number, d: number) => {
    if (done) return;
    setCoef((c) => c.map((x, j) => (j === i ? Math.max(1, Math.min(60, x + d)) : x)));
    setMsg('');
  };

  const check = () => {
    if (balanced && minimal) {
      setDone(true);
      ctx.complete(tries === 0 ? 1 : 0);
    } else {
      setTries((t) => t + 1);
      setMsg(
        balanced
          ? 'Die Bilanz stimmt, aber es geht kleiner: Kannst du alle Zahlen durch einen gemeinsamen Faktor teilen?'
          : 'Die Atome links und rechts sind noch nicht gleich – schau auf die Bilanz unten.',
      );
    }
  };

  const showSolution = () => {
    setCoef(solution);
    setDone(true);
    ctx.complete(0);
  };

  const renderSide = (side: Species[], offset: number) => (
    <>
      {side.map((sp, i) => (
        <div key={i} className="flex items-center gap-1">
          {i > 0 && <span className="text-[var(--ink)] text-xl mx-1">+</span>}
          <div className="flex flex-col items-center">
            <button
              onClick={() => set(offset + i, 1)}
              className="text-[var(--muted)] hover:text-[var(--ink)] text-sm leading-none px-2"
              aria-label="mehr"
            >
              ▲
            </button>
            <div className="w-10 text-center text-2xl font-bold text-[var(--steel-dk)]">{coef[offset + i]}</div>
            <button
              onClick={() => set(offset + i, -1)}
              className="text-[var(--muted)] hover:text-[var(--ink)] text-sm leading-none px-2"
              aria-label="weniger"
            >
              ▼
            </button>
          </div>
          <span className="text-[var(--ink)] text-xl">{sp.formula}</span>
        </div>
      ))}
    </>
  );

  return (
    <div>
      <div className="rounded-xl bg-[var(--soft)] border border-[var(--line)] p-4">
        <FitBox>
          <div className="flex flex-nowrap items-center justify-center gap-3 whitespace-nowrap">
            {renderSide(left, 0)}
            <span className="text-[var(--ink)] text-2xl mx-2">→</span>
            {renderSide(right, left.length)}
          </div>
        </FitBox>
      </div>

      <div className="mt-4 grid gap-2">
        {elements.map((e) => {
          const l = sum(left, 0, e);
          const r = sum(right, left.length, e);
          return (
            <div key={e} className="flex items-center gap-3 text-sm">
              <span className="w-6 font-bold text-[var(--ink)]">{e}</span>
              <div className="flex-1 h-3 rounded-full bg-[var(--soft)] border border-[var(--line)] overflow-hidden relative">
                <div
                  className={`h-full ${l === r ? 'bg-[var(--ok)]' : 'bg-[var(--err)]'} transition-all`}
                  style={{ width: `${Math.min(100, (Math.min(l, r) / Math.max(l, r, 1)) * 100)}%` }}
                />
              </div>
              <span className={`w-28 text-right ${l === r ? 'text-[var(--ok-t)]' : 'text-[var(--err)]'}`}>
                {l} = {r} {l === r ? '✓' : '✗'}
              </span>
            </div>
          );
        })}
      </div>

      {!done && (
        <div className="mt-4 flex flex-wrap gap-2 items-center">
          <Btn onClick={check}>Prüfen</Btn>
          {tries >= 2 && (
            <Btn variant="ghost" onClick={showSolution}>
              Lösung zeigen
            </Btn>
          )}
          {msg && <span className="text-[var(--err)] text-sm">{msg}</span>}
        </div>
      )}
      {done && <p className="mt-3 text-[var(--ok-t)] font-semibold">✓ Gleichung ausgeglichen!</p>}
    </div>
  );
}
