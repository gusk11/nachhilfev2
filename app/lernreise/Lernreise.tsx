'use client';

import dynamic from 'next/dynamic';
import { useCallback, useEffect, useRef, useState } from 'react';
import { buildSteps } from './steps';
import { LogoMark, Loading, reactLogo } from '@/app/components/Logo';
import { Btn, Ctx } from './ui';
import './okto.css';
import { SharedProvider, resetRoom, useShared, useStore } from './shared';

const Board = dynamic(() => import('./Board'), {
  ssr: false,
  loading: () => <Loading label="Tafel wird geladen …" full />,
});

const STEPS = buildSteps();
const SCORED = STEPS.map((s) => !!s.scored);

export default function Lernreise() {
  const [room, setRoom] = useState<string | null>(null);
  const [info, setInfo] = useState<{ path: string; title: string } | null>(null);

  useEffect(() => {
    const r = new URLSearchParams(window.location.search).get('raum');
    const rm = r && /^[a-zA-Z0-9_-]{1,40}$/.test(r) ? r : 'lebkuchen';
    // eslint-disable-next-line react-hooks/set-state-in-effect -- Raumname nur im Browser lesbar
    setRoom(rm);
    fetch(`/api/lernreise/lessons?room=${rm}`, { signal: AbortSignal.timeout(8000) })
      .then((x) => x.json())
      .then((j) => setInfo(j.path ? { path: j.path, title: j.title } : { path: 'lebkuchen', title: 'Weihnachtsstunde' }))
      .catch(() => setInfo({ path: 'lebkuchen', title: 'Weihnachtsstunde' }));
  }, []);

  if (!room || !info) return <div className="okto min-h-screen"><Loading full label="Stunde wird geladen …" /></div>;
  return (
    <SharedProvider room={room}>
      <Inner room={room} pathKey={info.path} title={info.title} />
    </SharedProvider>
  );
}

const FONTS =
  'https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,400..700&family=Source+Serif+4:opsz,wght@8..60,400..600&display=swap';

function Inner({ room, pathKey, title }: { room: string; pathKey: string; title: string }) {
  const { data, set, online, loaded } = useStore();
  // Tafel ist immer offen; auf dem Handy wechselt man zwischen Lernpfad und Tafel
  const [mobTab, setMobTab] = useState<'pfad' | 'tafel'>('pfad');
  const hasPath = pathKey !== 'tafel';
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
      if (typeof data[`score:${idx}`] !== 'number') {
        set(`score:${idx}`, points);
        reactLogo(points ? 'yes' : 'no');
      }
      if (data[`done:${idx}`] !== true) set(`done:${idx}`, true);
    },
    [idx, data, set],
  );

  const openBoard = useCallback(() => setMobTab('tafel'), []);

  const ctx: Ctx = { sk: `s${idx}`, completed: isDone(idx), complete, openBoard };

  const go = (n: number) => {
    set('step', Math.max(0, Math.min(STEPS.length - 1, n)));
    setTip(false);
    topRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const gated = !!cur.gate && !isDone(idx);
  const progress = (idx / (STEPS.length - 1)) * 100;
  const linkBtn = 'text-xs text-[var(--muted)] hover:text-[var(--ink)] underline underline-offset-2';

  const panel = (
    <div className="flex flex-col h-full min-h-0">
      <div className="flex-1 overflow-y-auto min-h-0">
        <div ref={topRef} />
        <header className="px-4 pt-4 pb-3">
          <div className="flex items-center justify-between gap-3 text-sm text-[var(--muted)] mb-2">
            <span className="text-base text-[var(--steel)] flex items-center gap-2" style={{ fontFamily: 'var(--f-head)' }}>
              <LogoMark size={22} /> Learn Some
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
              <span>
                {idx + 1} / {STEPS.length}
              </span>
            </span>
          </div>
          <div className="text-xs text-[var(--muted)] mb-2 truncate">{title}</div>
          <div className="h-[3px] rounded-full bg-[var(--line)] overflow-hidden">
            <div className="h-full bg-[var(--ink)] transition-all duration-500" style={{ width: `${progress}%` }} />
          </div>
        </header>

        <main className="px-3 pb-6 pt-2">
          <div className="okto-card p-4 sm:p-5">
            {loaded ? (
              <div key={idx} className="ls-enter">{cur.render(ctx, { score, total: scoredCount })}</div>
            ) : (
              <Loading label="Wird geladen …" />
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
      </div>

      <nav className="shrink-0 bg-[var(--sky)] border-t border-[var(--line)] px-3 py-3 flex items-center justify-between gap-2">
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
    </div>
  );

  return (
    <div className="okto h-[100dvh] flex flex-col overflow-hidden">
      <link rel="stylesheet" href={FONTS} />
      {hasPath && (
        <div className="md:hidden shrink-0 flex border-b border-[var(--line)] bg-[var(--sky)]">
          {(['pfad', 'tafel'] as const).map((t) => (
            <button
              key={t}
              onClick={() => setMobTab(t)}
              className={`flex-1 py-3 text-sm font-medium border-b-2 ${mobTab === t ? 'border-[var(--ink)] text-[var(--ink)]' : 'border-transparent text-[var(--muted)]'}`}
            >
              {t === 'pfad' ? 'Lernpfad' : 'Tafel'}
            </button>
          ))}
        </div>
      )}
      <div className="flex-1 min-h-0 flex">
        <section className={`${hasPath && mobTab === 'pfad' ? 'hidden md:block' : 'block'} flex-1 min-w-0 relative bg-[var(--card)]`}>
          <Board room={room} />
        </section>
        {hasPath && (
          <aside
            className={`${mobTab === 'tafel' ? 'hidden md:flex' : 'flex'} flex-col w-full md:w-[min(440px,38vw)] md:min-w-[340px] md:border-l md:border-[var(--line)] bg-[var(--sky)] min-h-0`}
          >
            {panel}
          </aside>
        )}
      </div>
    </div>
  );
}
