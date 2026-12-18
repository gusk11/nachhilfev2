'use client';

import dynamic from 'next/dynamic';
import { useCallback, useEffect, useRef, useState } from 'react';
import { buildSteps } from './steps';
import { Btn, Ctx } from './ui';

const Board = dynamic(() => import('./Board'), {
  ssr: false,
  loading: () => <div className="p-6 text-gray-300">Zeichenfläche lädt …</div>,
});

const KEY = 'lernreise-lebkuchen-v1';
const STEPS = buildSteps();

export default function Lernreise() {
  const [step, setStep] = useState(0);
  const [scores, setScores] = useState<Record<number, 0 | 1>>({});
  const [done, setDone] = useState<Record<number, boolean>>({});
  const [boardOpen, setBoardOpen] = useState(false);
  const [boardMounted, setBoardMounted] = useState(false);
  const [tip, setTip] = useState(false);
  const [ready, setReady] = useState(false);
  const topRef = useRef<HTMLDivElement>(null);

  // Fortschritt laden
  /* eslint-disable react-hooks/set-state-in-effect -- gespeicherten Fortschritt nur im Browser laden */
  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const d = JSON.parse(raw);
        setStep(d.step ?? 0);
        setScores(d.scores ?? {});
        setDone(d.done ?? {});
      }
      const p = new URLSearchParams(window.location.search).get('step');
      if (p !== null && !isNaN(Number(p))) setStep(Number(p));
    } catch {
      /* ignorieren */
    }
    setReady(true);
  }, []);
  /* eslint-enable react-hooks/set-state-in-effect */

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(KEY, JSON.stringify({ step, scores, done }));
    } catch {
      /* ignorieren */
    }
  }, [step, scores, done, ready]);

  const scoredCount = STEPS.filter((x) => x.scored).length;
  const score = STEPS.reduce((acc, x, i) => acc + (x.scored ? (scores[i] ?? 0) : 0), 0);
  const steps = STEPS;

  const cur = steps[Math.min(step, steps.length - 1)];
  const idx = Math.min(step, steps.length - 1);

  const complete = useCallback(
    (points: 0 | 1) => {
      setScores((s) => (s[idx] === undefined ? { ...s, [idx]: points } : s));
      setDone((d) => ({ ...d, [idx]: true }));
    },
    [idx],
  );

  const openBoard = useCallback(() => {
    setBoardMounted(true);
    setBoardOpen(true);
  }, []);

  const ctx: Ctx = { completed: !!done[idx], complete, openBoard };

  const go = (n: number) => {
    setStep(Math.max(0, Math.min(steps.length - 1, n)));
    setTip(false);
    topRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const gated = !!cur.gate && !done[idx];
  const progress = (idx / (steps.length - 1)) * 100;

  return (
    <div
      className="min-h-screen flex relative"
      style={{ background: 'radial-gradient(ellipse at top, #0a3b80 0%, #021d40 60%, #010d20 100%)' }}
    >
      <style>{`
        @keyframes lr-snow { 0% { transform: translateY(-10vh); opacity: 0 } 10% { opacity: .8 } 100% { transform: translateY(105vh); opacity: 0 } }
      `}</style>
      {/* Schnee */}
      <div aria-hidden className="pointer-events-none fixed inset-0 overflow-hidden">
        {Array.from({ length: 16 }).map((_, i) => (
          <span
            key={i}
            className="absolute text-white/60"
            style={{
              left: `${(i * 61) % 100}%`,
              fontSize: `${10 + (i % 4) * 4}px`,
              animation: `lr-snow ${12 + (i % 6) * 3}s ${(i % 8) * 1.5}s linear infinite`,
            }}
          >
            ❄
          </span>
        ))}
      </div>

      <div className="relative z-10 flex-1 min-w-0 flex flex-col">
        <div ref={topRef} />
        {/* Kopfzeile */}
        <header className="px-4 sm:px-8 pt-5 pb-3">
          <div className="flex items-center justify-between text-sm text-gray-300 mb-2">
            <span className="font-semibold text-white">Nachhilfe Next LVL · Weihnachtsstunde</span>
            <span>
              {idx + 1} / {steps.length}
            </span>
          </div>
          <div className="h-2 rounded-full bg-white/10 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-amber-400 to-teal-300 transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
        </header>

        <main className="flex-1 px-4 sm:px-8 pb-28 pt-4">
          <div className="mx-auto max-w-3xl rounded-3xl border border-white/15 bg-white/5 backdrop-blur-md p-5 sm:p-8 shadow-2xl">
            <div key={idx}>{cur.render(ctx, { score, total: scoredCount })}</div>
            {cur.tip && (
              <div className="mt-6">
                <button
                  onClick={() => setTip((t) => !t)}
                  className="text-xs text-gray-400 hover:text-gray-200 underline underline-offset-2"
                >
                  👨‍🏫 Hinweis für den Lehrer {tip ? 'ausblenden' : 'anzeigen'}
                </button>
                {tip && <p className="mt-2 text-sm text-gray-300 border-l-2 border-amber-300/50 pl-3">{cur.tip}</p>}
              </div>
            )}
          </div>
        </main>

        {/* Navigation */}
        <nav className={`fixed bottom-0 left-0 right-0 z-20 bg-[#010d20]/85 backdrop-blur border-t border-white/10 px-4 py-3 flex items-center justify-between gap-2 ${
            boardOpen ? 'md:right-[55%]' : ''
          }`}
        >
          <Btn variant="ghost" onClick={() => go(idx - 1)} disabled={idx === 0}>
            ← Zurück
          </Btn>
          <div className="flex items-center gap-2">
            {gated && (
              <button onClick={() => go(idx + 1)} className="text-xs text-gray-400 hover:text-gray-200 underline">
                Überspringen
              </button>
            )}
            <Btn onClick={() => go(idx + 1)} disabled={gated || idx === steps.length - 1}>
              Weiter →
            </Btn>
          </div>
        </nav>

        {/* Zeichen-Button */}
        {!boardOpen && (
          <button
            onClick={openBoard}
            className="fixed right-4 bottom-20 z-30 rounded-full bg-teal-400 text-slate-900 font-semibold shadow-xl px-5 py-3 hover:scale-105 transition"
          >
            ✏️ Zeichenfläche
          </button>
        )}
      </div>

      {/* Zeichenfläche (bleibt nach dem ersten Öffnen im Speicher, damit nichts verloren geht) */}
      {boardMounted && (
        <aside
          className={
            boardOpen
              ? 'fixed inset-0 z-40 bg-[#1e1e1e] md:static md:inset-auto md:z-10 md:w-[55%] md:h-screen md:sticky md:top-0 md:border-l md:border-white/20'
              : 'hidden'
          }
        >
          <button
            onClick={() => setBoardOpen(false)}
            className="absolute top-2 right-2 z-50 rounded-full bg-white/90 text-slate-900 text-sm font-semibold px-3 py-1.5 shadow"
          >
            ✕ Schließen
          </button>
          <Board />
        </aside>
      )}
    </div>
  );
}
