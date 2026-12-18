'use client';

import dynamic from 'next/dynamic';
import { useCallback, useEffect, useRef, useState } from 'react';
import { buildSteps } from './steps';
import { Btn, Ctx } from './ui';
import './okto.css';
import { SharedProvider, resetRoom, useShared, useStore } from './shared';

const Board = dynamic(() => import('./Board'), {
  ssr: false,
  loading: () => <div className="p-6 text-[var(--muted)]">Tafel lädt …</div>,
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

  if (!room) return <div className="okto min-h-screen" />;
  return (
    <SharedProvider room={room}>
      <Inner room={room} />
    </SharedProvider>
  );
}

const FONTS =
  'https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,400..700&family=Source+Serif+4:opsz,wght@8..60,400..600&display=swap';

function Inner({ room }: { room: string }) {
  const { data, set, online, loaded } = useStore();
  // Tafel offen/zu ist für alle Teilnehmer gleich (live geteilt)
  const [boardOpen, setBoardOpen] = useShared<boolean>('board:open', false);
  const [boardMounted, setBoardMounted] = useState(false);
  if (boardOpen && !boardMounted) setBoardMounted(true);
  const [tip, setTip] = useState(false);
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const topRef = useRef<HTMLDivElement>(null);
  const [step] = useShared<number>('step', 0);
  const jumped = useRef(false);

  // Hell/Dunkel nur für dieses Gerät merken
  useEffect(() => {
    try {
      if (localStorage.getItem('lr-theme') === 'dark') {
        // eslint-disable-next-line react-hooks/set-state-in-effect -- gespeicherte Einstellung nur im Browser lesbar
        setTheme('dark');
      }
    } catch {
      /* Speicher nicht verfügbar */
    }
  }, []);
  const toggleTheme = () => {
    const n = theme === 'dark' ? 'light' : 'dark';
    setTheme(n);
    try {
      localStorage.setItem('lr-theme', n);
    } catch {
      /* egal */
    }
  };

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

  const openBoard = useCallback(() => setBoardOpen(true), [setBoardOpen]);

  const ctx: Ctx = { sk: `s${idx}`, completed: isDone(idx), complete, openBoard };

  const go = (n: number) => {
    set('step', Math.max(0, Math.min(STEPS.length - 1, n)));
    setTip(false);
    topRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const gated = !!cur.gate && !isDone(idx);
  const progress = (idx / (STEPS.length - 1)) * 100;
  const linkBtn = 'text-xs text-[var(--muted)] hover:text-[var(--ink)] underline underline-offset-2';

  return (
    <div className="okto min-h-screen flex relative" data-okto={theme}>
      <link rel="stylesheet" href={FONTS} />
      <div className="relative z-10 flex-1 min-w-0 flex flex-col">
        <div ref={topRef} />
        {/* Kopfzeile */}
        <header className="px-4 sm:px-8 pt-5 pb-3">
          <div className="flex items-center justify-between gap-3 text-sm text-[var(--muted)] mb-2">
            <span className="text-lg text-[var(--steel)]" style={{ fontFamily: 'var(--f-head)' }}>
              Nachhilfe Next LVL <span className="text-[var(--muted)] text-sm">· Weihnachtsstunde</span>
            </span>
            <span className="flex items-center gap-3">
              <span
                title={online ? 'Alle Eingaben werden live geteilt' : 'Keine Verbindung – Eingaben werden noch nicht geteilt'}
                className={online ? 'text-[var(--ok)]' : 'text-[var(--teil)]'}
              >
                {online ? '● live' : '○ offline'}
              </span>
              <button
                onClick={async () => {
                  const code = prompt('Neu starten setzt Antworten, Punkte und Tafel für ALLE zurück.\nCode eingeben:');
                  if (code === null) return;
                  if (await resetRoom(room, code.trim())) window.location.reload();
                  else alert('Falscher Code.');
                }}
                className={linkBtn}
              >
                Neu starten
              </button>
              <button
                onClick={toggleTheme}
                aria-label={theme === 'dark' ? 'Heller Modus' : 'Dunkler Modus'}
                title={theme === 'dark' ? 'Heller Modus' : 'Dunkler Modus'}
                className="text-[var(--muted)] hover:text-[var(--ink)]"
              >
                <span className="oi oi-mond" />
              </button>
              <span>
                {idx + 1} / {STEPS.length}
              </span>
            </span>
          </div>
          <div className="h-[3px] rounded-full bg-[var(--line)] overflow-hidden">
            <div className="h-full bg-[var(--ink)] transition-all duration-500" style={{ width: `${progress}%` }} />
          </div>
        </header>

        <main className="flex-1 px-4 sm:px-8 pb-28 pt-4">
          <div className="mx-auto max-w-3xl okto-card p-5 sm:p-8">
            {loaded ? (
              <div key={idx}>{cur.render(ctx, { score, total: scoredCount })}</div>
            ) : (
              <div className="py-16 text-center text-[var(--muted)]">Lädt …</div>
            )}
            {cur.tip && (
              <div className="mt-6">
                <button onClick={() => setTip((t) => !t)} className={linkBtn}>
                  <span className="oi oi-lehrer" /> Hinweis für den Lehrer {tip ? 'ausblenden' : 'anzeigen'}
                </button>
                {tip && <p className="mt-2 text-sm text-[var(--muted)] border-l border-[var(--steel)] pl-3">{cur.tip}</p>}
              </div>
            )}
          </div>
        </main>

        {/* Navigation */}
        <nav
          className={`fixed bottom-0 left-0 right-0 z-20 bg-[var(--sky)] border-t border-[var(--line)] px-4 py-3 flex items-center justify-between gap-2 ${
            boardOpen ? 'md:right-[55%]' : ''
          }`}
        >
          <Btn variant="ghost" onClick={() => go(idx - 1)} disabled={idx === 0}>
            ← Zurück
          </Btn>
          <div className="flex items-center gap-2">
            {gated && (
              <button onClick={() => go(idx + 1)} className={linkBtn}>
                Überspringen
              </button>
            )}
            <Btn onClick={() => go(idx + 1)} disabled={gated || idx === STEPS.length - 1}>
              Weiter →
            </Btn>
          </div>
        </nav>

        {/* Tafel-Button */}
        {!boardOpen && (
          <button
            onClick={openBoard}
            className="okto-btn fixed right-4 bottom-20 z-30 rounded-full bg-[var(--prim)] text-[var(--prim-t)] text-sm font-medium px-5 py-3 shadow-lg hover:bg-[var(--prim-h)] inline-flex items-center gap-2"
          >
            <span className="oi oi-tafel" /> Tafel
          </button>
        )}
      </div>

      {/* Tafel (bleibt nach dem ersten Öffnen im Speicher; Inhalt, Zoom und Ausschnitt werden live geteilt) */}
      {boardMounted && (
        <aside
          className={
            boardOpen
              ? 'fixed inset-0 z-40 bg-[var(--card)] md:static md:inset-auto md:z-10 md:w-[55%] md:h-screen md:sticky md:top-0 md:border-l md:border-[var(--line)]'
              : 'hidden'
          }
        >
          <button
            onClick={() => setBoardOpen(false)}
            className="okto-btn absolute top-2 right-2 z-50 rounded-full bg-[var(--card)] text-[var(--ink)] border border-[var(--line)] text-sm font-medium px-3 py-1.5 inline-flex items-center gap-1.5 hover:border-[var(--steel)]"
          >
            <span className="oi oi-schliessen" /> Schließen
          </button>
          <Board room={room} dark={theme === 'dark'} />
        </aside>
      )}
    </div>
  );
}
