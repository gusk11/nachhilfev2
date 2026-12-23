'use client';

import katex from 'katex';
import { STIL } from './stil';
import { createContext, memo, useContext, useEffect, useRef, useState } from 'react';

// Zeitsteuerung für Animationen: Jeder Schritt läuft einmal und hält dann an, bis man weiterklickt.
// Läuft nur, wenn sichtbar; bei „weniger Bewegung“ springt sie direkt zum Ende des Schritts.

/** Lokaler Fortschritt 0–1 im Zeitfenster [von, bis] */
export const fenster = (t: number, von: number, bis: number) => Math.max(0, Math.min(1, (t - von) / (bis - von)));
/** sanftes Ein- und Ausblenden */
/** Weicher Übergang wie in manim (3Blue1Brown, rate_func „smooth“): langsamer Start, langsames Ende, ohne Ruck */
const sig = (x: number) => 1 / (1 + Math.exp(-x));
const SMOOTH_FEHLER = sig(-5);
export const sanft = (x: number) => {
  const t = Math.max(0, Math.min(1, x));
  return Math.max(0, Math.min(1, (sig(10 * (t - 0.5)) - SMOOTH_FEHLER) / (1 - 2 * SMOOTH_FEHLER)));
};
export const lerp = (a: number, b: number, x: number) => a + (b - a) * x;

/** Der Schritt läuft ab `ab` und hält kurz vor dem nächsten an. */
export type Schritt = { ab: number; text: string };

/** Meldet dem Lernpfad, dass alle Schritte angesehen sind */
export const AnimFertig = createContext<(() => void) | null>(null);

/**
 * Bewegung über Haltepunkte [Zeit, Wert]: zwischen zwei Punkten sanft, gleiche Werte = Stillstand.
 * Regel: Schritt-Texte an diese Zeiten koppeln statt Zeiten zu schätzen.
 */
export function bahn(t: number, punkte: [number, number][]) {
  if (t <= punkte[0][0]) return punkte[0][1];
  for (let i = 1; i < punkte.length; i++) {
    const [t1, w1] = punkte[i];
    const [t0, w0] = punkte[i - 1];
    if (t <= t1) return lerp(w0, w1, sanft((t - t0) / (t1 - t0 || 1)));
  }
  return punkte[punkte.length - 1][1];
}

/** Koordinaten wie P(3|−1|4) nie umbrechen */
/** Formel mit KaTeX (für Messwerte unter dem Bild). Farben mit \\textcolor{#hex}{…} */
// memo bei K und Satz: Die Bühne zeichnet jedes Bild neu, KaTeX soll nur bei geändertem Text rechnen
export const K = memo(function K({ tex, className }: { tex: string; className?: string }) {
  return <span className={`anim-k whitespace-nowrap ${className ?? ''}`} dangerouslySetInnerHTML={{ __html: katex.renderToString(tex, { throwOnError: false }) }} />;
});
/** Zahl als TeX: Dezimalkomma ohne Abstand, echtes Minus */
export const tz = (v: string | number) => String(v).replace(/,/g, '{,}').replace(/−/g, '-');

/** Schritt-Text: $…$ wird mit KaTeX gesetzt (bricht nie um), im Fließtext bleiben Zahl und Einheit zusammen */
const Satz = memo(function Satz({ text }: { text: string }) {
  return (
    <>
      {text.split(/(\$[^$]+\$)/g).map((teil, i) =>
        teil.length > 2 && teil.startsWith('$') && teil.endsWith('$') ? (
          <span key={i} className="whitespace-nowrap" dangerouslySetInnerHTML={{ __html: katex.renderToString(teil.slice(1, -1), { throwOnError: false }) }} />
        ) : (
          <span key={i}>{teil.replace(/(\d) (%|s\b|ml\b|mol\b|g\b)/g, '$1\u00a0$2')}</span>
        ),
      )}
    </>
  );
});

function useSchritte(dauer: number, schritte: Schritt[]) {
  const letzter = schritte.length - 1;
  const ende = (k: number) => (k < letzter ? schritte[k + 1].ab - 0.01 : dauer);
  const [t, setT] = useState(0);
  const [k, setK] = useState(0);
  const [laeuft, setLaeuft] = useState(true);
  const [weit, setWeit] = useState(-1); // letzter ganz angesehener Schritt
  const ref = useRef<HTMLDivElement>(null);
  const sichtbar = useRef(false);
  const uhr = useRef(0);
  const melden = useContext(AnimFertig);
  const bis = ende(k);

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => (sichtbar.current = e.isIntersecting), { threshold: 0.1 });
    if (ref.current) io.observe(ref.current);
    return () => io.disconnect();
  }, []);

  // Für Aufnahmen: window.__animZeit(t) hält an und springt genau zu t
  useEffect(() => {
    (window as unknown as { __animZeit?: (x: number) => void }).__animZeit = (x: number) => {
      setLaeuft(false);
      setK(Math.max(0, schritte.findLastIndex((s) => x >= s.ab)));
      setT(x);
    };
  }, [schritte]);

  useEffect(() => {
    if (!laeuft) return;
    let id = 0;
    let vorher = performance.now();
    const ruhig = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const schleife = (jetzt: number) => {
      const dt = Math.min(0.1, (jetzt - vorher) / 1000);
      vorher = jetzt;
      if (sichtbar.current) uhr.current = ruhig ? bis : Math.min(bis, uhr.current + dt);
      setT(uhr.current);
      if (uhr.current < bis) id = requestAnimationFrame(schleife);
      else {
        setLaeuft(false);
        setWeit((w) => Math.max(w, k));
      }
    };
    id = requestAnimationFrame(schleife);
    return () => cancelAnimationFrame(id);
  }, [laeuft, bis, k]);

  useEffect(() => {
    if (weit >= letzter) melden?.();
  }, [weit, letzter, melden]);

  /** Schritt abspielen. Vorwärts läuft die Zeit einfach weiter, sonst springt sie an den Anfang des Schritts. */
  const spiele = (neu: number) => {
    uhr.current = neu === 0 ? 0 : ende(neu - 1);
    setK(neu);
    setLaeuft(true);
  };
  return { t, k, laeuft, weit, letzter, spiele, ref };
}

/** Bühne: Titel, Bild, Schritt-Text darunter, dann Zurück, Schrittpunkte und Weiter */
export function Buehne({
  titel,
  dauer,
  schritte,
  dunkel = STIL === 'manim',
  children,
}: {
  titel?: string;
  dauer: number;
  schritte: Schritt[];
  dunkel?: boolean;
  children: (t: number) => React.ReactNode;
}) {
  const { t, k, laeuft, weit, letzter, spiele, ref } = useSchritte(dauer, schritte);
  // text-[#fff] statt text-white: .okto-skin färbt text-white dunkel
  const akzent = dunkel ? 'bg-[#58C4DD] text-[#0f1115]' : 'bg-[#2f6f84] text-[#fff]';
  const leise = dunkel ? 'bg-white/10' : 'bg-[#eef5f7]';
  const bereit = weit >= k; // Schritt ganz gesehen
  return (
    <div ref={ref} className={`rounded-2xl border overflow-hidden ${dunkel ? 'bg-[#0f1115] border-[#23272e] text-[#fff]' : 'bg-white border-[var(--line)]'}`}>
      {titel && <div className={`anim-titel px-4 pt-3 text-xs font-semibold uppercase tracking-wider ${dunkel ? 'text-[#58C4DD]' : 'text-[#2f6f84]'}`}>{titel}</div>}
      <div className={`anim-bild px-2 pt-1 ${dunkel ? 'text-[#ece9e2]' : 'text-[#161719]'}`}>{children(t)}</div>
      {/* Alle Texte liegen übereinander: Die Höhe richtet sich nach dem längsten, nichts springt */}
      <div className={`px-4 pt-1 grid grid-cols-1 text-[16px] leading-snug ${dunkel ? 'text-[#ece9e2]' : 'text-[#161719]'}`} aria-live="polite">
        {schritte.map((s, i) => (
          <div key={i} className={`[grid-area:1/1] flex items-start gap-2 ${i === k ? 'anim-text' : 'invisible'}`} aria-hidden={i !== k}>
            <span className={`mt-0.5 shrink-0 w-5 h-5 rounded-full grid place-items-center text-[11px] font-bold ${akzent}`}>{i + 1}</span>
            <span className="min-w-0"><Satz text={s.text} /></span>
          </div>
        ))}
      </div>
      <div className="px-4 pb-4 pt-3 flex items-center gap-2">
        <button onClick={() => spiele(k - 1)} disabled={k === 0} className={`h-11 px-3.5 rounded-xl text-sm font-medium disabled:opacity-35 ${leise}`}>
          Zurück
        </button>
        <button onClick={() => spiele(k)} disabled={laeuft} className={`shrink-0 w-11 h-11 rounded-xl grid place-items-center disabled:opacity-35 ${leise}`} aria-label="Schritt nochmal abspielen">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 12a8 8 0 1 0 2.6-5.9M4 4v4.5h4.5" /></svg>
        </button>
        <div className="flex-1 min-w-0 flex justify-center gap-1" role="img" aria-label={`Schritt ${k + 1} von ${letzter + 1}`}>
          {schritte.map((_, i) => (
            <i key={i} className={`h-2 rounded-full transition-all ${i === k ? 'w-5' : 'w-2'}`} style={{ background: i <= Math.max(weit, k) ? (dunkel ? '#58C4DD' : '#2f6f84') : dunkel ? '#333' : '#dcdfe0' }} />
          ))}
        </div>
        {k < letzter ? (
          <button onClick={() => spiele(k + 1)} disabled={!bereit} className={`h-11 px-5 rounded-xl text-sm font-semibold transition-colors ${bereit ? `${akzent} ${laeuft ? '' : 'anim-weiter'}` : `${leise} opacity-50`}`}>
            Weiter
          </button>
        ) : (
          <button onClick={() => spiele(0)} disabled={!bereit} className={`h-11 px-4 rounded-xl text-sm font-medium disabled:opacity-35 ${leise}`}>
            Von vorn
          </button>
        )}
      </div>
    </div>
  );
}
