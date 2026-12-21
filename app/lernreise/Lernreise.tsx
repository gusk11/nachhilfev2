'use client';

import dynamic from 'next/dynamic';
import { useCallback, useEffect, useRef, useState } from 'react';
import { buildSteps, type StepDef } from './steps';
import { buildExpoSteps } from './expo';
import { buildAbiSteps } from './abi';
import { PATHS } from './paths';
import { Loading, reactLogo } from '@/app/components/Logo';
import { Mascot } from '@/app/components/Mascot';
import { Btn, Ctx } from './ui';
import { FloatWin } from './FloatWin';
import { Notizen, useOpenEarlier } from './Notizen';
import './okto.css';
import { SharedProvider, resetRoom, useShared, useStore } from './shared';

const Board = dynamic(() => import('./Board'), {
  ssr: false,
  loading: () => <Loading label="Tafel wird geladen …" full />,
});

const BUILDERS: Record<string, () => StepDef[]> = { lebkuchen: buildSteps, expo: buildExpoSteps, 'abi-weihnacht': buildAbiSteps };
const CACHE: Record<string, StepDef[]> = {};
const stepsFor = (k: string) => (CACHE[k] ??= (BUILDERS[k] ?? buildSteps)());

export default function Lernreise() {
  const [room, setRoom] = useState<string | null>(null);
  const [info, setInfo] = useState<{ path: string; title: string } | null>(null);
  const [sim, setSim] = useState(false);

  useEffect(() => {
    // ?sim=<pfad>: Simulation aus dem Lehrerbereich, ohne Raum und ohne Server
    const s = new URLSearchParams(window.location.search).get('sim');
    if (s && s !== 'tafel' && Object.hasOwn(PATHS, s)) {
      /* eslint-disable react-hooks/set-state-in-effect -- Parameter nur im Browser lesbar */
      setSim(true);
      setRoom(`sim-${s}`);
      setInfo({ path: s, title: PATHS[s].title });
      /* eslint-enable react-hooks/set-state-in-effect */
      return;
    }
    const r = new URLSearchParams(window.location.search).get('raum');
    const rm = r && /^[a-zA-Z0-9_-]{1,40}$/.test(r) ? r : 'lebkuchen';
    setRoom(rm);
    fetch(`/api/lernreise/lessons?room=${rm}`, { signal: AbortSignal.timeout(8000) })
      .then((x) => x.json())
      .then((j) => setInfo(j.path ? { path: j.path, title: j.title } : { path: 'lebkuchen', title: 'Weihnachtsstunde' }))
      .catch(() => setInfo({ path: 'lebkuchen', title: 'Weihnachtsstunde' }));
  }, []);

  if (!room || !info) return <div className="okto min-h-screen"><Loading full label="Stunde wird geladen …" /></div>;
  return (
    <SharedProvider room={room} local={sim}>
      <Inner room={room} pathKey={info.path} title={info.title} sim={sim} />
    </SharedProvider>
  );
}

function SolutionWindow({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  return (
    <FloatWin
      storageKey="ls:win:solution"
      kicker="Lösung · nur für dich sichtbar"
      title={title}
      onClose={onClose}
      defaults={() => {
        const w = Math.min(520, window.innerWidth - 16);
        const h = Math.min(Math.round(window.innerHeight * 0.55), window.innerHeight - 32);
        return { x: 16, y: window.innerHeight - h - 16, w, h };
      }}
    >
      {children}
    </FloatWin>
  );
}

/**
 * Passt den Inhalt einer Station ins Fenster, statt zu scrollen (ab md-Breite):
 * Er wird per CSS-zoom verkleinert, bis er passt, höchstens auf MIN. Wächst der Inhalt
 * (z. B. aufgeklappte Regelkarte), wird neu gerechnet. Darunter wird ganz normal gescrollt.
 */
function FitBox({ children }: { children: React.ReactNode }) {
  const outer = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const o = outer.current;
    const i = inner.current;
    if (!o || !i) return;
    const MIN = 0.7;
    // Beim Verkleinern bricht der Text anders um. Deshalb nicht annähern (das schaukelt),
    // sondern in einem Durchgang per Intervallhalbierung die größte passende Stufe suchen.
    const fits = (z: number) => {
      i.style.zoom = String(z);
      return i.getBoundingClientRect().height <= o.clientHeight + 1;
    };
    const fit = () => {
      if (!matchMedia('(min-width: 768px)').matches || fits(1)) return void (i.style.zoom = '1');
      if (!fits(MIN)) return; // passt auch klein nicht: bei MIN bleiben und scrollen
      let lo = MIN, hi = 1;
      for (let k = 0; k < 7; k++) {
        const mid = (lo + hi) / 2;
        if (fits(mid)) lo = mid;
        else hi = mid;
      }
      i.style.zoom = String(Math.floor(lo * 1000) / 1000);
    };
    const ro = new ResizeObserver(fit);
    ro.observe(o);
    ro.observe(i);
    fit();
    return () => ro.disconnect();
  }, []);
  return (
    <div ref={outer} className="h-full overflow-y-auto overflow-x-hidden">
      <div ref={inner} data-station>
        {children}
      </div>
    </div>
  );
}

/**
 * Laserpointer über dem Lernpfad. Ist der Laser an der Tafel aktiv, wird der Zeiger auch hier
 * übertragen, und zwar relativ zum Stationsinhalt (0–1), damit er bei jeder Fenstergröße und
 * Einpass-Stufe an derselben Stelle der Station landet. Die Daten der anderen kommen über die
 * Laser-Abfrage der Tafel (Event „laser-data“), es gibt keine zweite Abfrage.
 */
type Dot = { who: string; name: string; x: number; y: number; btn: string };
function PanelLaser({ room }: { room: string }) {
  const [on, setOn] = useState(false);
  const [me] = useState(() => Math.random().toString(36).slice(2, 10) + '_p');
  const [others, setOthers] = useState<Dot[]>([]);
  const [mine, setMine] = useState<{ x: number; y: number } | null>(null);
  const [box, setBox] = useState<DOMRect | null>(null); // Lage der Station, für die Punkte der anderen
  const last = useRef(0);
  const station = () => document.querySelector<HTMLElement>('[data-station]');

  useEffect(() => {
    const m = (e: Event) => setOn(!!(e as CustomEvent<boolean>).detail);
    const d = (e: Event) => {
      setOthers((e as CustomEvent<Dot[]>).detail.filter((l) => l.who !== me && l.x >= 0));
      setBox(station()?.getBoundingClientRect() ?? null);
    };
    window.addEventListener('laser-mode', m);
    window.addEventListener('laser-data', d);
    return () => {
      window.removeEventListener('laser-mode', m);
      window.removeEventListener('laser-data', d);
    };
  }, [me]);

  useEffect(() => {
    if (!on) return;
    document.body.classList.add('laser-panel');
    let inside = false;
    const send = (x: number, y: number, btn: string, force = false) => {
      const now = Date.now();
      if (!force && now - last.current < 60) return;
      last.current = now;
      fetch('/api/lernreise/laser', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ room, who: me, x, y, btn }),
        keepalive: true,
      }).catch(() => {});
    };
    const move = (e: PointerEvent) => {
      const el = station();
      const hit = el && (e.target as Element | null)?.closest?.('[data-station]') === el;
      if (!el || !hit) {
        if (inside) {
          inside = false;
          setMine(null);
          send(-1, -1, 'up', true);
        }
        return;
      }
      inside = true;
      const r = el.getBoundingClientRect();
      setMine({ x: e.clientX, y: e.clientY });
      send((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height, e.buttons ? 'down' : 'up');
    };
    document.addEventListener('pointermove', move);
    return () => {
      document.removeEventListener('pointermove', move);
      document.body.classList.remove('laser-panel');
      setMine(null);
      if (inside) send(-1, -1, 'up', true);
    };
  }, [on, room, me]);

  const dot = (x: number, y: number, key: string, label?: string, down?: boolean) => (
    <div key={key} className="fixed z-[75] pointer-events-none" style={{ left: x, top: y, transition: key === 'me' ? 'none' : 'left .12s linear, top .12s linear' }}>
      <div
        className="-translate-x-1/2 -translate-y-1/2 rounded-full"
        style={{ width: down ? 18 : 14, height: down ? 18 : 14, background: '#ff3b30', boxShadow: '0 0 0 4px rgba(255,59,48,.25), 0 0 18px 6px rgba(255,59,48,.45)' }}
      />
      {label && <div className="mt-1 -translate-x-1/2 text-[11px] text-white bg-[#ff3b30] rounded px-1.5 whitespace-nowrap">{label}</div>}
    </div>
  );
  return (
    <>
      {on && mine && dot(mine.x, mine.y, 'me')}
      {box && others.map((o) => dot(box.left + o.x * box.width, box.top + o.y * box.height, o.who, o.name || undefined, o.btn === 'down'))}
    </>
  );
}

const FONTS =
  'https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,400..700&family=Source+Serif+4:opsz,wght@8..60,400..600&display=swap';

function Inner({ room, pathKey, title, sim = false }: { room: string; pathKey: string; title: string; sim?: boolean }) {
  const { data, set, online, loaded } = useStore();
  // Tafel ist immer offen; auf dem Handy wechselt man zwischen Lernpfad und Tafel
  const [mobTab, setMobTab] = useState<'pfad' | 'tafel'>('pfad');
  const hasPath = pathKey !== 'tafel';
  const STEPS = stepsFor(pathKey);
  const SCORED = STEPS.map((s) => !!s.scored);
  const [isTeacher, setIsTeacher] = useState(false);
  const [checked, setChecked] = useState(false);
  const [showSol, setShowSol] = useState(sim); // in der Simulation gleich offen
  const [showNotes, setShowNotes] = useState(false);
  const [paused, setPaused] = useShared<boolean>('paused', false);
  // Stunde unterbrochen (Session gespeichert), wird über /api/lernreise/lessons gesetzt
  const [session] = useShared<string>('session', 'live');
  const [pausedAt] = useShared<{ step: number; station: string | null; t: number } | null>('pausedAt', null);
  const interrupted = session === 'paused';
  const setLessonStatus = async (status: 'paused' | 'live') => {
    if (status === 'paused') window.dispatchEvent(new Event('tafel-save')); // Tafelbild automatisch archivieren
    await fetch('/api/lernreise/lessons', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ room, status, station: cur.title }),
    });
  };
  useEffect(() => {
    fetch('/api/lernreise/lessons?me=1')
      .then((r) => r.json())
      .then((j) => setIsTeacher(!!j.teacher))
      .catch(() => {})
      .finally(() => setChecked(true));
  }, []);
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

  // ohne useCallback: der React Compiler memoisiert selbst
  const complete = (points: 0 | 1) => {
    if (typeof data[`score:${idx}`] !== 'number') {
      set(`score:${idx}`, points);
      // Ergebnis zusätzlich unter dem Stationstitel: LearnSum holt Karten dieser Station dann zuerst
      set(`res:${cur.title}`, points);
      reactLogo(points ? 'yes' : 'no');
    }
    if (data[`done:${idx}`] !== true) set(`done:${idx}`, true);
  };

  const openBoard = useCallback(() => setMobTab('tafel'), []);

  const ctx: Ctx = { sk: `s${idx}`, completed: isDone(idx), complete, openBoard };

  const go = (n: number) => {
    set('step', Math.max(0, Math.min(STEPS.length - 1, n)));
    topRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const openEarlier = useOpenEarlier(room, isTeacher && !sim);

  const gated = !sim && !!cur.gate && !isDone(idx);
  const progress = (idx / (STEPS.length - 1)) * 100;
  const linkBtn = 'text-xs text-[var(--muted)] hover:text-[var(--ink)] underline underline-offset-2';

  const panel = (
    <div className="flex flex-col h-full min-h-0">
      <div className="flex-1 flex flex-col min-h-0">
        <div ref={topRef} />
        <header className="shrink-0 px-4 pt-4 pb-3">
          <div className="flex items-center justify-between gap-3 text-sm text-[var(--muted)] mb-2">
            <span className="text-base text-[var(--steel)] flex items-center gap-2" style={{ fontFamily: 'var(--f-head)' }}>
              <Mascot size={26} listen /> LearnSum
            </span>
            <span className="flex items-center gap-3">
              {!sim && (
              <span
                title={online ? 'Alle Eingaben werden live geteilt' : 'Keine Verbindung – Eingaben werden noch nicht geteilt'}
                className={online ? 'text-[var(--ok)]' : 'text-[var(--teil)]'}
              >
                {online ? '● live' : '○ offline'}
              </span>
              )}
              {sim ? (
                <button onClick={() => window.location.assign(`?sim=${pathKey}`)} className={linkBtn}>
                  Von vorn
                </button>
              ) : (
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
              )}
              <span>
                {idx + 1} / {STEPS.length}
              </span>
            </span>
          </div>
          <div className="text-xs text-[var(--muted)] mb-2 truncate">{title}</div>
          {sim && (
            <select
              value={idx}
              onChange={(e) => go(Number(e.target.value))}
              aria-label="Zu Station springen"
              className="w-full mb-2 px-3 py-2 text-sm"
            >
              {STEPS.map((st, i) => (
                <option key={i} value={i}>
                  {i + 1}. {st.title}
                  {st.scored ? ' · Punkte' : ''}
                </option>
              ))}
            </select>
          )}
          {isTeacher && (
            <div className="flex flex-wrap items-center gap-2 mb-2">
              {!sim && (
              <>
              <button
                onClick={() => setPaused(!paused)}
                className={`h-9 px-3 rounded-lg border text-sm font-medium flex items-center gap-1.5 ${paused ? 'bg-[var(--ink)] !text-white border-[var(--ink)]' : 'bg-white border-[var(--line)] text-[var(--ink)]'}`}
              >
                <span aria-hidden>{paused ? '▶' : '❚❚'}</span> {paused ? 'Weiter' : 'Pause'}
              </button>
              <button
                onClick={() => {
                  if (confirm('Stunde unterbrechen?\n\nStation, Antworten und Tafel bleiben gespeichert, das Tafelbild kommt ins Archiv. Weiter geht es später über „Stunde starten“ → „Fortsetzen“.'))
                    void setLessonStatus('paused');
                }}
                title="Stunde unterbrechen und später genau hier weitermachen"
                className="h-9 px-3 rounded-lg border text-sm font-medium bg-white border-[var(--line)] text-[var(--ink)]"
              >
                Unterbrechen
              </button>
              <NotesButton open={showNotes} count={openEarlier} onClick={() => setShowNotes((s) => !s)} />
              </>
              )}
              {(cur.solution || sim) && (
                <button
                  onClick={() => setShowSol((s) => !s)}
                  className={`h-9 px-3 rounded-lg border text-sm font-medium ${showSol ? 'bg-[var(--claude-soft)] border-[var(--steel)] text-[var(--steel-dk)]' : 'bg-white border-[var(--line)] text-[var(--ink)]'}`}
                >
                  Lösung
                </button>
              )}
            </div>
          )}
          <div className="h-[3px] rounded-full bg-[var(--line)] overflow-hidden">
            <div className="h-full bg-[var(--ink)] transition-all duration-500" style={{ width: `${progress}%` }} />
          </div>
        </header>

        <main className="flex-1 min-h-0">
          <FitBox key={idx}>
            <div className="px-3 pb-4 pt-2">
              <div className="okto-card p-4 sm:p-5">
                {loaded ? (
                  <div className="ls-enter">{cur.render(ctx, { score, total: scoredCount })}</div>
                ) : (
                  <Loading label="Wird geladen …" />
                )}
              </div>
            </div>
          </FitBox>
        </main>
        {!sim && <PanelLaser room={room} />}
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

  if (sim) {
    // Simulation: nur für Lehrer (zeigt Lösungen), ohne Tafel, nichts wird gespeichert
    if (!checked) return <div className="okto min-h-screen"><Loading full label="Simulation wird geladen …" /></div>;
    if (!isTeacher)
      return (
        <div className="okto min-h-screen flex flex-col items-center justify-center gap-3 text-center px-6">
          <Mascot size={80} expression="unsure" />
          <h2 className="text-2xl text-[var(--ink)]">Nur für Lehrer</h2>
          <p className="text-[var(--muted)]">Die Simulation zeigt alle Lösungen. Bitte erst als Lehrer anmelden.</p>
        </div>
      );
    return (
      <div className="okto h-[100dvh] flex flex-col overflow-hidden">
        <link rel="stylesheet" href={FONTS} />
        <div className="shrink-0 bg-[var(--ink)] !text-white text-sm py-1.5 px-3 flex items-center gap-3">
          <a href="/lehrer/dashboard" className="shrink-0 !text-white underline underline-offset-2">← Lehrerbereich</a>
          <span className="flex-1 text-center">Simulation · nur für dich · nichts wird gespeichert, Schüler sehen nichts</span>
        </div>
        <div className="flex-1 min-h-0 flex justify-center bg-[var(--soft)]">
          <aside className="flex flex-col w-full max-w-[600px] md:border-x md:border-[var(--line)] bg-[var(--sky)] min-h-0">{panel}</aside>
          {showSol && (
            <section className="fixed inset-x-2 bottom-[76px] max-h-[40vh] md:static md:inset-auto md:max-h-none md:w-[min(440px,34vw)] md:border-r md:border-[var(--line)] overflow-y-auto bg-white rounded-xl md:rounded-none border md:border-0 border-[var(--line)] shadow-lg md:shadow-none p-4 z-[70]">
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className="text-xs text-[var(--muted)]">Lösung · {idx + 1}/{STEPS.length}</span>
                <button onClick={() => setShowSol(false)} className="text-xs text-[var(--muted)] underline underline-offset-2">ausblenden</button>
              </div>
              <h3 className="text-lg text-[var(--ink)] mb-3">{cur.title}</h3>
              <div className="text-[var(--ink)]">{cur.solution ?? <p className="text-[var(--muted)]">Zu dieser Station gibt es keine Lösung.</p>}</div>
            </section>
          )}
        </div>
      </div>
    );
  }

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
      {interrupted && (
        <div className="fixed inset-0 z-[85] bg-white/95 backdrop-blur-sm flex flex-col items-center justify-center gap-4 text-center px-6">
          <Mascot size={96} expression="tired" hold follow />
          <h2 className="text-3xl text-[var(--ink)]">Stunde unterbrochen</h2>
          <p className="text-[var(--muted)] max-w-md">
            Alles ist gespeichert. {isTeacher ? 'Du kannst jederzeit' : 'Beim nächsten Mal geht es'} genau hier weiter
            {pausedAt?.station ? <> – bei „{pausedAt.station}“</> : null}.
          </p>
          {isTeacher ? (
            <button onClick={() => void setLessonStatus('live')} className="okto-dark px-5 py-2.5 rounded-xl font-medium">Jetzt fortsetzen</button>
          ) : (
            <button onClick={() => (history.length > 1 ? history.back() : location.assign('/'))} className="text-sm text-[var(--muted)] underline underline-offset-2">
              Zurück
            </button>
          )}
        </div>
      )}
      {paused && !isTeacher && (
        <div className="fixed inset-0 z-[80] bg-white/95 backdrop-blur-sm flex flex-col items-center justify-center gap-4 text-center px-6">
          <Mascot size={96} expression="tired" />
          <h2 className="text-3xl text-[var(--ink)]">Kurze Pause</h2>
          <p className="text-[var(--muted)]">Es geht gleich weiter.</p>
        </div>
      )}
      {paused && isTeacher && (
        <div className="shrink-0 bg-[var(--ink)] !text-white text-sm text-center py-1.5">Pause läuft – Schüler sehen einen Pausenbildschirm</div>
      )}
      {isTeacher && showSol && cur.solution && <SolutionWindow title={cur.title} onClose={() => setShowSol(false)}>{cur.solution}</SolutionWindow>}
      {isTeacher && showNotes && <Notizen room={room} title={title} station={hasPath ? cur.title : null} onClose={() => setShowNotes(false)} />}
      {isTeacher && !hasPath && (
        <div className="fixed z-[60] left-3 bottom-3">
          <NotesButton open={showNotes} count={openEarlier} onClick={() => setShowNotes((s) => !s)} />
        </div>
      )}
      <div className="flex-1 min-h-0 flex">
        <section className={`${hasPath && mobTab === 'pfad' ? 'hidden md:block' : 'block'} flex-1 min-w-0 relative bg-[var(--card)]`}>
          <Board room={room} save={isTeacher ? { station: hasPath ? cur.title : undefined, lessonTitle: title } : undefined} />
        </section>
        {hasPath && (
          <aside
            className={`${mobTab === 'tafel' ? 'hidden md:flex' : 'flex'} md:order-first flex-col w-full md:w-[min(440px,38vw)] md:min-w-[340px] md:border-r md:border-[var(--line)] bg-[var(--sky)] min-h-0`}
          >
            {panel}
          </aside>
        )}
      </div>
    </div>
  );
}

function NotesButton({ open, count, onClick }: { open: boolean; count: number; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      title={count ? `${count} offene Punkte aus früheren Stunden` : 'Notizen: Was muss ich vertiefen?'}
      className={`relative h-9 px-3 rounded-lg border text-sm font-medium ${open ? 'bg-[var(--claude-soft)] border-[var(--steel)] text-[var(--steel-dk)]' : 'bg-white border-[var(--line)] text-[var(--ink)]'}`}
    >
      Notizen
      {count > 0 && (
        <span className="absolute -top-1.5 -right-1.5 min-w-[1.15rem] h-[1.15rem] px-1 rounded-full bg-[var(--ink)] !text-white text-[10px] leading-[1.15rem] text-center">{count}</span>
      )}
    </button>
  );
}
