'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Mascot, type Expression } from '@/app/components/Mascot';
import { FilmPlayer } from '@/app/components/FilmIntro';
import { strokes } from './handschrift';

// Klick-Demo „Eine Stunde mit LearnSum“: Bühne 1600 × 900, wird auf jedes Fenster skaliert.
// Aufnahmen in public/tour stammen aus der Demo mit fiktiven Daten (Schülerin „Mia“), keine echten Schülerdaten.
const W = 1600;
const H = 900;

type Say = (text: React.ReactNode, e?: Expression) => void;
type StepProps = { say: Say; next: () => void };
type Step = { title: string; intro: React.ReactNode; e: Expression; View: React.FC<StepProps> };

/* ---------- kleine Bausteine ---------- */
function Hotspot({ x, y, w, h, onClick, label, pulse = true }: { x: number; y: number; w: number; h: number; onClick: () => void; label: string; pulse?: boolean }) {
  return (
    <button
      aria-label={label}
      title={label}
      onClick={onClick}
      className={`absolute rounded-xl border-[3px] transition-colors ${pulse ? 'tour-pulse border-[var(--steel)] bg-[rgba(79,149,170,.08)] hover:bg-[rgba(79,149,170,.18)]' : 'border-transparent hover:border-[var(--steel)] hover:bg-[rgba(79,149,170,.06)]'}`}
      style={{ left: x, top: y, width: w, height: h }}
    />
  );
}

function Frame({ children, x, y, w, h }: { children: React.ReactNode; x: number; y: number; w: number; h: number }) {
  return (
    <div className="absolute overflow-hidden rounded-2xl bg-white border border-[var(--line)] shadow-[0_24px_60px_rgba(22,23,25,.12)]" style={{ left: x, top: y, width: w, height: h }}>
      {children}
    </div>
  );
}

/* ---------- 1 · Live-Unterricht: Tafel, Handschrift, Apfelwurf ---------- */
const TAFEL = { x: 160, y: 20, w: 1280, h: 720 };
const WURF = { x0: 250, x1: 1080, xs: 665, ys: 300, y0: 560 }; // in Tafel-Koordinaten (1280 × 720)
const wy = (x: number) => WURF.ys + ((WURF.y0 - WURF.ys) / Math.pow(WURF.x0 - WURF.xs, 2)) * Math.pow(x - WURF.xs, 2);

function Live({ say }: StepProps) {
  const [phase, setPhase] = useState(0); // 0 leer, 1 geschrieben, 2 geworfen
  const q = strokes('Was beschreibt die Parabel?');
  const path = `M${WURF.x0} ${WURF.y0} Q${WURF.xs} ${2 * WURF.ys - WURF.y0} ${WURF.x1} ${WURF.y0}`;
  const dots = Array.from({ length: 19 }, (_, i) => WURF.x0 + ((WURF.x1 - WURF.x0) * i) / 18);
  return (
    <Frame {...TAFEL}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/tour/tafel.webp" alt="Die Tafel in der Schüleransicht" className="absolute inset-0 w-full h-full" />
      <svg viewBox="0 0 1280 720" className="absolute inset-0 w-full h-full">
        {phase >= 1 && (
          <g transform="translate(200 170) scale(2.7)">
            {q.list.map((s, i) => (
              <path
                key={i}
                d={s.d}
                transform={`translate(${s.ox} 0)`}
                pathLength={1}
                fill="none"
                stroke="#1e1e1e"
                strokeWidth={1.1}
                strokeLinecap="round"
                strokeLinejoin="round"
                className="tour-write"
                style={{ animationDelay: `${i * 0.045}s` }}
              />
            ))}
          </g>
        )}
        {phase >= 2 &&
          dots.map((x, i) => <circle key={x} cx={x} cy={wy(x)} r={5} fill="#4f95aa" className="tour-dot" style={{ animationDelay: `${0.05 + i * 0.045}s` }} />)}
      </svg>
      {phase >= 2 && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src="/tour/apfel.png" alt="" width={64} height={64} className="absolute tour-wurf" style={{ left: -32, top: -32, offsetPath: `path('${path}')` } as React.CSSProperties} />
      )}
      <div className="absolute" style={{ left: 120, top: 540 }}>
        <Mascot size={110} expression={phase === 2 ? 'joy' : 'curious'} replay={phase} />
      </div>
      {phase === 0 && (
        <Hotspot x={516} y={10} w={44} h={40} label="Stift" onClick={() => { setPhase(1); say('Was der Lehrer an die Tafel schreibt, siehst du sofort live. Jetzt lass mich den Apfel werfen: klick auf mich!', 'focus'); }} />
      )}
      {phase === 1 && (
        <Hotspot x={110} y={530} w={130} h={140} label="Apfel werfen" onClick={() => { setPhase(2); say('Waagerecht gleichmäßig, senkrecht immer schneller: Die Flugbahn ist eine Parabel. Weiter geht’s mit „Weiter“.', 'joy'); }} />
      )}
    </Frame>
  );
}

/* ---------- 2 · Ausprobieren: Regler a, Ziel a = −2 ---------- */
function Ausprobieren({ say }: StepProps) {
  const [a, setA] = useState(1);
  const hit = Math.abs(a + 2) < 0.15;
  const P = { x: 70, y: 40, w: 900, h: 480 };
  const sx = (x: number) => P.x + ((x + 3) / 6) * P.w;
  const sy = (y: number) => P.y + P.h - ((y + 6) / 12) * P.h;
  let d = '';
  for (let i = 0; i <= 160; i++) {
    const x = -3 + (6 * i) / 160;
    d += `${i ? 'L' : 'M'}${sx(x).toFixed(1)} ${sy(Math.max(-30, Math.min(30, a * x * x))).toFixed(1)}`;
  }
  const de = (v: number) => (Math.abs(v) < 0.05 ? '0,0' : v.toFixed(1).replace('.', ',').replace('-', '−'));
  return (
    <Frame x={260} y={20} w={1080} h={720}>
      <svg viewBox="0 0 1080 560" className="absolute left-0 top-0 w-full" style={{ height: 560 }}>
        <defs>
          <clipPath id="tp">
            <rect x={P.x} y={P.y} width={P.w} height={P.h} />
          </clipPath>
        </defs>
        {[-3, -2, -1, 1, 2, 3].map((v) => (
          <g key={v}>
            <line x1={sx(v)} x2={sx(v)} y1={P.y} y2={P.y + P.h} stroke="#ecebe7" strokeWidth={2} />
            <text x={sx(v)} y={sy(0) + 28} fontSize={20} textAnchor="middle" fill="#5f5f5c">{String(v).replace('-', '−')}</text>
          </g>
        ))}
        {[-6, -4, -2, 2, 4, 6].map((v) => (
          <g key={v}>
            <line y1={sy(v)} y2={sy(v)} x1={P.x} x2={P.x + P.w} stroke="#ecebe7" strokeWidth={2} />
            <text x={sx(0) - 10} y={sy(v) + 7} fontSize={20} textAnchor="end" fill="#5f5f5c">{String(v).replace('-', '−')}</text>
          </g>
        ))}
        <line x1={P.x} x2={P.x + P.w} y1={sy(0)} y2={sy(0)} stroke="#161719" strokeWidth={2.5} />
        <line x1={sx(0)} x2={sx(0)} y1={P.y} y2={P.y + P.h} stroke="#161719" strokeWidth={2.5} />
        {Array.from({ length: 15 }, (_, i) => -1.7 + (3.4 * i) / 14).map((x) => (
          <circle key={x} cx={sx(x)} cy={sy(-2 * x * x)} r={6} fill="#4f95aa" opacity={0.55} />
        ))}
        <g clipPath="url(#tp)">
          <path d={d} fill="none" stroke={hit ? '#3f8a5a' : '#2f6f84'} strokeWidth={5} strokeLinecap="round" />
        </g>
        <circle cx={sx(0)} cy={sy(0)} r={9} fill="#e8590c" stroke="#fff" strokeWidth={3} />
      </svg>
      <div className="absolute right-6 top-6 text-[34px] bg-white/90 px-3 rounded-lg" style={{ fontFamily: 'var(--f-head)' }}>
        <i>f</i>(<i>x</i>) = <b className="text-[var(--steel)] font-semibold">{de(a)}</b> · <i>x</i>²
      </div>
      <label className="absolute left-16 right-16 flex items-center gap-5" style={{ top: 600 }}>
        <span className="text-3xl italic" style={{ fontFamily: 'var(--f-head)' }}>a</span>
        <input
          type="range"
          min={-3}
          max={3}
          step={0.1}
          value={a}
          onChange={(e) => {
            const v = Number(e.target.value);
            setA(v);
            if (Math.abs(v + 2) < 0.15) say('Treffer! Mit a = −2 liegt die Kurve genau auf der Wurfbahn des Apfels. Ein negatives a öffnet die Parabel nach unten.', 'celebrate');
            else if (v < 0 && v > -0.3) say('Bei a = 0 ist es gar keine Parabel mehr, sondern eine Gerade. Weiter nach links!', 'surprise');
          }}
          className="flex-1 accent-[var(--steel)] h-10"
          aria-label="Parameter a"
        />
        <span className="w-20 text-right text-3xl font-bold tabular-nums text-[var(--steel)]">{de(a)}</span>
      </label>
      {hit && <div className="absolute left-0 right-0 text-center text-xl font-medium text-[#3f8a5a]" style={{ top: 668 }}>✓ Die Wurfbahn ist f(x) = −2 · x²</div>}
    </Frame>
  );
}

/* ---------- 3 · Quiz im Lernfeed (echte Karte) ---------- */
const Q = { w: 900, x: 350, y: 60 }; // Karte 672 × 316 CSS-px, Faktor 900/672
const K = Q.w / 672;
function Quiz({ say }: StepProps) {
  const [done, setDone] = useState(false);
  const [shake, setShake] = useState('');
  const opts: [string, number][] = [['Protonen', 113], ['Elektronen', 173], ['Neutronen', 233]];
  return (
    <div className="absolute" style={{ left: Q.x, top: Q.y, width: Q.w }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={done ? '/tour/richtig.webp' : '/tour/quiz.webp'} alt="Quizkarte aus der Stunde" className={`w-full rounded-2xl shadow-[0_24px_60px_rgba(22,23,25,.12)] ${shake}`} />
      {!done &&
        opts.map(([name, top]) => (
          <Hotspot
            key={name}
            x={33 * K}
            y={top * K}
            w={606 * K}
            h={49 * K}
            pulse={false}
            label={name}
            onClick={() => {
              if (name === 'Elektronen') {
                setDone(true);
                say('Genau! Im Metall driften die freien Elektronen vom Minus- zum Pluspol. Jetzt sagst du, wie leicht es war.', 'joy');
              } else {
                setShake('tour-shake');
                setTimeout(() => setShake(''), 450);
                say(`${name}? Die sitzen fest im Atomkern. Was kann sich im Draht frei bewegen?`, 'unsure');
              }
            }}
          />
        ))}
    </div>
  );
}

/* ---------- 4 · Wiederholen mit FSRS ---------- */
const TAGE = [0, 3, 17, 74]; // ts-fsrs mit den Parametern der App, jeweils „Gut“
function Wiederholung({ say }: StepProps) {
  const [stage, setStage] = useState(-1);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const pos = (d: number) => 120 + (Math.sqrt(d) / Math.sqrt(74)) * 1220;
  const start = () => {
    setStage(0);
    say('Je öfter du es weißt, desto länger wartet die Karte: FSRS plant jede Wiederholung kurz bevor du es vergessen würdest.', 'proud');
    [1, 2, 3].forEach((s, i) => timers.current.push(setTimeout(() => setStage(s), 900 * (i + 1))));
  };
  if (stage < 0)
    return (
      <div className="absolute" style={{ left: Q.x, top: 20, width: Q.w }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/tour/richtig.webp" alt="Bewertung der Karte" className="w-full rounded-2xl shadow-[0_24px_60px_rgba(22,23,25,.12)]" />
        <Hotspot x={238 * K} y={384 * K} w={196 * K} h={52 * K} label="Gut – in 3 Tagen" onClick={start} />
        <Hotspot x={34 * K} y={384 * K} w={196 * K} h={52 * K} pulse={false} label="Schwer" onClick={() => say('„Schwer“ holt die Karte schon in 2 Tagen zurück. Probier mal „Gut“.', 'think')} />
        <Hotspot x={442 * K} y={384 * K} w={196 * K} h={52 * K} pulse={false} label="Leicht" onClick={() => say('„Leicht“ schiebt sie weiter nach hinten. Für die Tour nehmen wir „Gut“.', 'wink')} />
      </div>
    );
  return (
    <div className="absolute inset-x-0" style={{ top: 0, height: 760 }}>
      <h2 className="absolute w-full text-center text-[72px]" style={{ top: 40, fontFamily: 'var(--f-head)' }}>Kein Wissen geht verloren.</h2>
      <div className="absolute h-[3px] bg-[var(--ink)] rounded" style={{ left: 120, width: 1220, top: 560 }} />
      {TAGE.map((d, i) => (
        <div key={d}>
          <div className="absolute w-6 h-6 rounded-full border-[3px] border-[var(--ink)]" style={{ left: pos(d) - 12, top: 549, background: i <= stage ? '#4f95aa' : '#fff' }} />
          <div className="absolute w-40 text-center text-3xl" style={{ left: pos(d) - 80, top: 584, fontWeight: i === stage ? 700 : 500, color: i <= stage ? 'var(--ink)' : 'var(--muted)' }}>
            {d ? `Tag ${d}` : 'Heute'}
          </div>
          {i <= stage && (
            <div className="absolute bg-white border border-[var(--line)] rounded-2xl p-4 shadow-lg transition-all duration-500" style={{ left: pos(d) - 130, top: 360, width: 260, opacity: i === stage ? 1 : 0.35, transform: i === stage ? 'none' : 'scale(.85)' }}>
              <div className="text-[11px] uppercase tracking-widest text-[var(--steel)]">Aus der Stunde</div>
              <div className="text-lg leading-snug mt-1" style={{ fontFamily: 'var(--f-head)' }}>Was bewegt sich im Draht von − nach +?</div>
              <div className="inline-block mt-2 text-sm border-2 border-[#3f8a5a] bg-[#e8f5ea] rounded-lg px-2">{i < stage ? '✓ ' : ''}Elektronen</div>
            </div>
          )}
        </div>
      ))}
      <p className="absolute w-full text-center text-xl text-[var(--muted)]" style={{ top: 660 }}>Wiederholen mit FSRS · Abstände bei der Bewertung „Gut“</p>
    </div>
  );
}

/* ---------- 5–8 · Alltag: echte Ansichten ---------- */
function Ansicht({ src, alt, w = 1100, children }: { src: string; alt: string; w?: number; children?: React.ReactNode }) {
  return (
    <div className="absolute" style={{ left: (W - w) / 2 + 60, top: 30, width: w }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt={alt} className="w-full rounded-2xl shadow-[0_24px_60px_rgba(22,23,25,.12)] border border-[var(--line)]" />
      {children}
    </div>
  );
}
function Fortschritt({ say }: StepProps) {
  const [done, setDone] = useState(false);
  return (
    <Ansicht src="/tour/fortschritt.webp" alt="Dashboard mit LearnSum-Karten und Aufgaben">
      {!done ? (
        <Hotspot x={24} y={182} w={34} h={34} label="Aufgabe abhaken" onClick={() => { setDone(true); say('Erledigt! Abgehakte Aufgaben verschwinden, und deine Lernserie wächst weiter.', 'celebrate'); }} />
      ) : (
        <div className="absolute rounded-lg" style={{ left: 21, top: 179, width: 1055, height: 40 }}>
          <div className="absolute grid place-items-center rounded bg-[var(--ink)] text-white text-xs" style={{ left: 10, top: 10, width: 19, height: 19 }}>✓</div>
          <div className="absolute inset-0 bg-white tour-cover" />
        </div>
      )}
    </Ansicht>
  );
}

const STEPS: Step[] = [
  { title: 'Willkommen', e: 'wink', intro: 'Hi, ich bin Sumi! Ich zeige dir in ein paar Klicks, wie eine Stunde mit LearnSum abläuft.', View: ({ next }) => <Start next={next} /> },
  { title: 'Dein Unterricht. Live.', e: 'curious', intro: 'Das ist die Tafel, wie du sie in der Stunde siehst. Klick auf den Stift oben!', View: Live },
  { title: 'Ausprobieren. Verstehen.', e: 'focus', intro: 'Was verändert a? Zieh den Regler so weit, bis die Kurve auf der Wurfbahn des Apfels liegt.', View: Ausprobieren },
  { title: 'Quiz aus der Stunde', e: 'think', intro: 'Neues Thema: Strom. Was bewegt sich im Draht von − nach +? Tipp die richtige Antwort an.', View: Quiz },
  { title: 'Wiederholen mit FSRS', e: 'curious', intro: 'Sei ehrlich: Wie leicht war das? Klick auf „Gut“.', View: Wiederholung },
  { title: 'Dein Lernfeed', e: 'focus', intro: 'Im Lernfeed kommen die Karten aus der Stunde zurück, eine nach der anderen, genau dann, wenn es sich lohnt.', View: () => <Ansicht src="/tour/lernfeed.webp" alt="Lernfeed-Karte aus der Stunde" w={900} /> },
  { title: 'Deine Fragen', e: 'idea', intro: 'Etwas nicht verstanden? Lade Fotos oder PDFs mit einer Frage hoch. Wir schauen sie uns in der nächsten Stunde an.', View: () => <Ansicht src="/tour/fragen.webp" alt="Dokumente hochladen mit Notiz" /> },
  { title: 'Dein Stundenplan', e: 'wink', intro: 'Hier stehen deine nächsten Stunden mit Thema und dem, was du bis dahin erledigen sollst.', View: () => <Ansicht src="/tour/stundenplan.webp" alt="Mein Stundenplan" w={900} /> },
  { title: 'Dein Fortschritt', e: 'proud', intro: 'Deine Karten für heute und deine Aufgaben. Hake die erledigte Aufgabe ab!', View: Fortschritt },
  { title: 'Alles an einem Ort', e: 'celebrate', intro: 'Das war LearnSum: Unterricht, Üben, Wiederholen und Planen an einem Ort.', View: () => <Ende /> },
];

function Start({ next }: { next: () => void }) {
  return (
    <div className="absolute inset-x-0 text-center" style={{ top: 70 }}>
      <div className="flex justify-center">
        <Mascot size={260} expression="wink" />
      </div>
      <h1 className="text-[110px] leading-none mt-6" style={{ fontFamily: 'var(--f-head)' }}>LearnSum.</h1>
      <p className="text-3xl mt-5 text-[var(--muted)]">Eine Stunde, die bleibt. Eine kurze Tour durch alle Funktionen.</p>
      <button onClick={next} className="mt-10 okto-dark px-10 py-4 rounded-2xl text-2xl font-medium">Tour starten →</button>
    </div>
  );
}

function Ende() {
  const [film, setFilm] = useState(false);
  return (
    <div className="absolute inset-x-0 text-center" style={{ top: 90 }}>
      <div className="flex justify-center">
        <Mascot size={220} expression="celebrate" />
      </div>
      <h1 className="text-[96px] leading-none mt-6" style={{ fontFamily: 'var(--f-head)' }}>LearnSum.</h1>
      <p className="text-3xl mt-4">Alles, was du zum Lernen brauchst.</p>
      <div className="mt-10 flex justify-center gap-4">
        <button onClick={() => setFilm(true)} className="okto-dark px-8 py-4 rounded-2xl text-xl font-medium">▶ Film ansehen</button>
        <Link href="/schueler" className="px-8 py-4 rounded-2xl text-xl font-medium border border-[var(--line)] bg-white">Zur Anmeldung</Link>
      </div>
      {film && <FilmPlayer onClose={() => setFilm(false)} />}
    </div>
  );
}

export default function TourPage() {
  const [step, setStep] = useState(0);
  const [text, setText] = useState<React.ReactNode>(STEPS[0].intro);
  const [expr, setExpr] = useState<Expression>(STEPS[0].e);
  const [replay, setReplay] = useState(0);
  const [scale, setScale] = useState(1);
  // Direktlink /video bzw. /tour?film=1: erst Startbild mit Film, danach die Tour
  const [intro, setIntro] = useState<'aus' | 'start' | 'film'>('aus');
  const [hoch, setHoch] = useState(false); // Handy hochkant
  const [hochOk, setHochOk] = useState(false); // „trotzdem hochkant“ gewählt
  const wisch = useRef<{ x: number; y: number } | null>(null);
  const stage = useRef<HTMLDivElement>(null);

  const go = useCallback((n: number) => {
    const s = Math.max(0, Math.min(STEPS.length - 1, n));
    setStep(s);
    setText(STEPS[s].intro);
    setExpr(STEPS[s].e);
    setReplay((r) => r + 1);
  }, []);
  const endFilm = useCallback(() => {
    setIntro('aus');
    go(0);
  }, [go]);
  const say: Say = useCallback((t, e) => {
    setText(t);
    if (e) setExpr(e);
    setReplay((r) => r + 1);
  }, []);

  useEffect(() => {
    const t = setTimeout(() => {
      if (new URLSearchParams(window.location.search).has('film')) setIntro('start');
    }, 0);
    return () => clearTimeout(t);
  }, []);
  useEffect(() => {
    const fit = () => {
      const vw = window.visualViewport?.width ?? window.innerWidth;
      const vh = window.visualViewport?.height ?? window.innerHeight;
      setScale(Math.min(vw / W, vh / H));
      setHoch(vh > vw && vw < 900);
    };
    fit();
    window.addEventListener('resize', fit);
    window.visualViewport?.addEventListener('resize', fit);
    return () => {
      window.removeEventListener('resize', fit);
      window.visualViewport?.removeEventListener('resize', fit);
    };
  }, []);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === 'INPUT' || intro !== 'aus') return;
      if (e.key === 'ArrowRight' || e.key === 'PageDown') go(step + 1);
      if (e.key === 'ArrowLeft' || e.key === 'PageUp') go(step - 1);
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [step, go, intro]);

  const View = STEPS[step].View;
  return (
    <div
      className="okto-ls fixed inset-0 overflow-hidden"
      style={{ background: '#faf8f3', touchAction: 'pan-y pinch-zoom' }}
      onTouchStart={(e) => {
        const t = e.touches[0];
        wisch.current = (e.target as HTMLElement).tagName === 'INPUT' ? null : { x: t.clientX, y: t.clientY };
      }}
      onTouchEnd={(e) => {
        const a = wisch.current;
        wisch.current = null;
        if (!a || intro !== 'aus') return;
        const t = e.changedTouches[0];
        const dx = t.clientX - a.x, dy = t.clientY - a.y;
        if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) go(step + (dx < 0 ? 1 : -1));
      }}
    >
      <style>{`
        .tour-pulse{animation:tp 1.4s ease-in-out infinite}
        @keyframes tp{0%,100%{box-shadow:0 0 0 0 rgba(79,149,170,.45)}50%{box-shadow:0 0 0 14px rgba(79,149,170,0)}}
        .tour-write{stroke-dasharray:1 1;stroke-dashoffset:1;animation:tw .12s linear forwards}
        @keyframes tw{to{stroke-dashoffset:0}}
        .tour-dot{opacity:0;animation:td .2s ease-out forwards}
        @keyframes td{to{opacity:.9}}
        .tour-wurf{offset-distance:0%;offset-rotate:0deg;animation:tf .9s linear forwards, tr .9s linear}
        @keyframes tf{to{offset-distance:100%}}
        @keyframes tr{to{rotate:540deg}}
        .tour-shake{animation:ts .4s}
        @keyframes ts{20%,60%{transform:translateX(-10px)}40%,80%{transform:translateX(10px)}}
        .tour-cover{opacity:0;animation:tg .5s .6s forwards}
        @keyframes tg{to{opacity:1}}
        .tour-drehen{animation:tdr 2.4s ease-in-out infinite}
        @keyframes tdr{0%,25%{transform:rotate(0)}50%,75%{transform:rotate(-90deg)}100%{transform:rotate(0)}}
        @media (prefers-reduced-motion: reduce){.tour-drehen{animation:none}.tour-pulse,.tour-wurf,.tour-shake{animation:none}}
      `}</style>
      {/* eigener Rahmen: globale Einblend-Animationen (.fixed.inset-0 > div) erreichen die Bühne nicht */}
      <div className="absolute inset-0">
      <div ref={stage} className="absolute" style={{ animation: 'none', left: '50%', top: '50%', width: W, height: H, transform: `translate(-50%, -50%) scale(${scale})`, transformOrigin: 'center', backgroundImage: 'linear-gradient(#ebe7de 1px,transparent 1px),linear-gradient(90deg,#ebe7de 1px,transparent 1px)', backgroundSize: '40px 40px' }}>
        {/* Kopfzeile */}
        <div className="absolute inset-x-0 top-0 h-[70px] flex items-center justify-between px-8 bg-white/85 border-b border-[var(--line)]">
          <div className="flex items-center gap-3">
            <Mascot size={36} expression="wink" />
            <span className="text-2xl" style={{ fontFamily: 'var(--f-head)' }}>LearnSum · Tour</span>
          </div>
          <div className="flex items-center gap-2" aria-label="Fortschritt der Tour">
            {STEPS.map((s, i) => (
              <button key={s.title} title={s.title} aria-label={s.title} onClick={() => go(i)} className="h-3 rounded-full transition-all" style={{ width: i === step ? 36 : 12, background: i <= step ? 'var(--steel)' : '#d9d6cf' }} />
            ))}
          </div>
          <button
            onClick={() => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => {})}
            className="text-base px-4 py-2 rounded-lg border border-[var(--line)] bg-white"
          >
            Vollbild
          </button>
        </div>
        {/* Bühne */}
        <div className="absolute inset-x-0" style={{ top: 80, height: 760 }}>
          {step > 0 && <h2 className="absolute left-10 top-2 text-[34px] text-[var(--steel)]" style={{ fontFamily: 'var(--f-head)' }}>{STEPS[step].title}</h2>}
          <div className="absolute inset-x-0" style={{ top: step > 0 ? 56 : 0, height: 760, transform: step > 0 ? 'scale(.86)' : 'none', transformOrigin: '50% 0' }}>
            <View key={step} say={say} next={() => go(step + 1)} />
          </div>
        </div>
        {/* Sumi erklärt */}
        {step > 0 && (
          <div className="absolute flex items-end gap-3" style={{ left: 30, bottom: 24, width: 1180 }}>
            <Mascot size={92} expression={expr} replay={replay} />
            <div className="bg-white border border-[var(--line)] rounded-2xl rounded-bl-md px-5 py-3 text-[22px] leading-snug shadow-sm">{text}</div>
          </div>
        )}
        {step > 0 && (
          <div className="absolute flex gap-3" style={{ right: 30, bottom: 30 }}>
            <button onClick={() => go(step - 1)} className="px-6 py-3 rounded-xl border border-[var(--line)] bg-white text-xl">← Zurück</button>
            {step < STEPS.length - 1 && <button onClick={() => go(step + 1)} className="okto-dark px-6 py-3 rounded-xl text-xl font-medium">Weiter →</button>}
          </div>
        )}
      </div>
      </div>
      {/* Pfeile am Bildschirmrand: immer sichtbar, unabhängig von der Skalierung */}
      {step > 0 && (
        <button
          onClick={() => go(step - 1)}
          aria-label="Zurück"
          title="Zurück"
          className="fixed top-1/2 -translate-y-1/2 z-[100] w-14 h-14 rounded-full bg-white/95 border border-[var(--line)] shadow-lg grid place-items-center text-[var(--ink)] hover:bg-white"
          style={{ left: 14 }}
        >
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M15 5l-7 7 7 7" /></svg>
        </button>
      )}
      {step < STEPS.length - 1 && (
        <button
          onClick={() => go(step + 1)}
          aria-label="Weiter"
          title="Weiter"
          className="fixed top-1/2 -translate-y-1/2 z-[100] w-14 h-14 rounded-full bg-white/95 border border-[var(--line)] shadow-lg grid place-items-center text-[var(--ink)] hover:bg-white"
          style={{ right: 14 }}
        >
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M9 5l7 7-7 7" /></svg>
        </button>
      )}
      {hoch && !hochOk && intro === 'aus' && (
        <div className="fixed inset-0 z-[2147481000] grid place-items-center bg-[#faf8f3]/95 backdrop-blur-sm px-8 text-center">
          <div>
            <svg className="tour-drehen mx-auto" width="84" height="84" viewBox="0 0 24 24" fill="none" stroke="var(--steel)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <rect x="7" y="3" width="10" height="18" rx="2" />
              <path d="M11 18h2" />
            </svg>
            <p className="text-2xl mt-6" style={{ fontFamily: 'var(--f-head)' }}>Bitte dreh dein Handy quer.</p>
            <p className="text-[var(--muted)] mt-2">Dann passt die Tour aufs ganze Display. Weiter geht’s mit Wischen oder den Knöpfen unten.</p>
            <button onClick={() => setHochOk(true)} className="mt-6 text-[var(--muted)] underline underline-offset-4">Trotzdem hochkant ansehen</button>
          </div>
        </div>
      )}
      {intro === 'start' && (
        <div className="fixed inset-0 z-[2147482000] grid place-items-center" style={{ background: '#faf8f3', backgroundImage: 'linear-gradient(#ebe7de 1px,transparent 1px),linear-gradient(90deg,#ebe7de 1px,transparent 1px)', backgroundSize: '40px 40px' }}>
          <div className="text-center px-6">
            <div className="flex justify-center">
              <Mascot size={150} expression="wink" />
            </div>
            <h1 className="text-6xl mt-5" style={{ fontFamily: 'var(--f-head)' }}>LearnSum.</h1>
            <p className="text-xl mt-3 text-[var(--muted)]">Erst ein 30-Sekunden-Film, danach klickst du dich selbst durch die Tour.</p>
            <button onClick={() => setIntro('film')} className="okto-dark mt-9 inline-flex items-center gap-3 px-8 py-4 rounded-2xl text-xl font-medium">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d="M7 4.5v15l13-7.5z" /></svg>
              Film ansehen
            </button>
            <div className="mt-5">
              <button onClick={() => setIntro('aus')} className="text-[var(--muted)] underline underline-offset-4">Gleich zur Tour</button>
            </div>
          </div>
        </div>
      )}
      {intro === 'film' && <FilmPlayer onClose={endFilm} />}
    </div>
  );
}
