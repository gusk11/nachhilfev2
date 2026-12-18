'use client';

import dynamic from 'next/dynamic';
import { useCallback, useEffect, useRef, useState } from 'react';
import { buildSteps } from './steps';
import { Btn, Ctx } from './ui';
import { SharedProvider, resetRoom, useShared, useStore } from './shared';

const Board = dynamic(() => import('./Board'), {
  ssr: false,
  loading: () => <div className="p-6 text-gray-300">Zeichenfläche lädt …</div>,
});

const STEPS = buildSteps();
const SCORED = STEPS.map((s) => !!s.scored);

export default function Lernreise() {
  const [room, setRoom] = useState<string | null>(null);

  useEffect(() => {
    const r = new URLSearchParams(window.location.search).get('raum');
    // eslint-disable-next-line react-hooks/set-state-in-effect -- Raumname nur im Browser lesbar
    setRoom(r && /^[a-zA-Z0-9_-]{1,40}$/.test(r) ? r : 'lebkuchen');
  }, []);

  if (!room) return <div className="min-h-screen bg-[#010d20]" />;
  return (
    <SharedProvider room={room}>
      <Inner room={room} />
    </SharedProvider>
  );
}

function Inner({ room }: { room: string }) {
  const { data, set, online, loaded } = useStore();
  const [boardOpen, setBoardOpen] = useState(false);
  const [boardMounted, setBoardMounted] = useState(false);
  const [tip, setTip] = useState(false);
  const topRef = useRef<HTMLDivElement>(null);
  const [step] = useShared<number>('step', 0);
  const jumped = useRef(false);

  // ?step=n springt (für alle) zu einer Station – praktisch für den Lehrer
  useEffect(() => {
    if (!loaded || jumped.current) return;
    jumped.current = true;
    const p = new URLSearchParams(window.location.search).get('step');
    if (p !== null && !isNaN(Number(p))) set('step', Math.max(0, Math.min(STEPS.length - 1, Number(p))));
  }, [loaded, set]);

  const idx = Math.max(0, Math.min(Number(step) || 0, STEPS.length - 1));
  const cur = STEPS[idx];

  const scoreOf = (i: number) => (typeof data[`score:${i}`] === 'number' ? (data[`score:${i}`] as number) : 0);
  const scoredCount = SCORED.filter(Boolean).length;
  const score = SCORED.reduce((acc, sc, i) => acc + (sc ? scoreOf(i) : 0), 0);
  const isDone = (i: number) => data[`done:${i}`] === true;

  const complete = useCallback(
    (points: 0 | 1) => {
      if (typeof data[`score:${idx}`] !== 'number') set(`score:${idx}`, points);
      if (data[`done:${idx}`] !== true) set(`done:${idx}`, true);
    },
    [idx, data, set],
  );

  const openBoard = useCallback(() => {
    setBoardMounted(true);
    setBoardOpen(true);
  }, []);

  const ctx: Ctx = { sk: `s${idx}`, completed: isDone(idx), complete, openBoard };

  const go = (n: number) => {
    set('step', Math.max(0, Math.min(STEPS.length - 1, n)));
    setTip(false);
    topRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const gated = !!cur.gate && !isDone(idx);
  const progress = (idx / (STEPS.length - 1)) * 100;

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
          <div className="flex items-center justify-between gap-3 text-sm text-gray-300 mb-2">
            <span className="font-semibold text-white">Nachhilfe Next LVL · Weihnachtsstunde</span>
            <span className="flex items-center gap-3">
              <span
                title={online ? 'Alle Eingaben werden live geteilt' : 'Keine Verbindung – Eingaben werden noch nicht geteilt'}
                className={online ? 'text-emerald-300' : 'text-amber-300'}
              >
                {online ? '● live' : '○ offline'}
              </span>
              <button
                onClick={async () => {
                  if (confirm('Alles zurücksetzen (Antworten, Punkte, Zeichenfläche) – für alle Teilnehmer?')) {
                    await resetRoom(room);
                    window.location.reload();
                  }
                }}
                className="text-xs text-gray-400 hover:text-gray-200 underline underline-offset-2"
              >
                Neu starten
              </button>
              <span>
                {idx + 1} / {STEPS.length}
              </span>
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
            {loaded ? (
              <div key={idx}>{cur.render(ctx, { score, total: scoredCount })}</div>
            ) : (
              <div className="py-16 text-center text-gray-300">Lädt …</div>
            )}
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
        <nav
          className={`fixed bottom-0 left-0 right-0 z-20 bg-[#010d20]/85 backdrop-blur border-t border-white/10 px-4 py-3 flex items-center justify-between gap-2 ${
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
            <Btn onClick={() => go(idx + 1)} disabled={gated || idx === STEPS.length - 1}>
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

      {/* Zeichenfläche (bleibt nach dem ersten Öffnen im Speicher; Inhalt wird live geteilt) */}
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
          <Board room={room} />
        </aside>
      )}
    </div>
  );
}
