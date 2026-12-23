'use client';

import katex from 'katex';
import { STIL } from './stil';
import { useEffect, useRef, useState } from 'react';

// Zeitsteuerung für Animationen: läuft in Schleife, nur wenn sichtbar; bei „weniger Bewegung“ ein Standbild.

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

export type Schritt = { ab: number; text: string };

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
export function K({ tex, className }: { tex: string; className?: string }) {
  return <span className={`anim-k whitespace-nowrap ${className ?? ''}`} dangerouslySetInnerHTML={{ __html: katex.renderToString(tex, { throwOnError: false }) }} />;
}
/** Zahl als TeX: Dezimalkomma ohne Abstand, echtes Minus */
export const tz = (v: string | number) => String(v).replace(/,/g, '{,}').replace(/−/g, '-');

/** Schritt-Text: $…$ wird mit KaTeX gesetzt (bricht nie um), im Fließtext bleiben Zahl und Einheit zusammen */
function Satz({ text }: { text: string }) {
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
}

export function useZeit(dauer: number, standbild: number) {
  const [t, setT] = useState(standbild * dauer);
  const [laeuft, setLaeuft] = useState(true);
  const ref = useRef<HTMLDivElement>(null);
  const sichtbar = useRef(false);
  const ruhig = useRef(false);

  useEffect(() => {
    ruhig.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (ruhig.current) setLaeuft(false);
    const io = new IntersectionObserver(([e]) => (sichtbar.current = e.isIntersecting), { threshold: 0.1 });
    if (ref.current) io.observe(ref.current);
    return () => io.disconnect();
  }, []);

  // Für Aufnahmen: window.__animZeit(t) hält an und springt genau zu t
  useEffect(() => {
    (window as unknown as { __animZeit?: (x: number) => void }).__animZeit = (x: number) => {
      setLaeuft(false);
      setT(x);
    };
  }, [setT]);

  useEffect(() => {
    if (!laeuft) return;
    let id = 0;
    let vorher = performance.now();
    const schleife = (jetzt: number) => {
      const dt = Math.min(0.1, (jetzt - vorher) / 1000);
      vorher = jetzt;
      if (sichtbar.current) setT((x) => (x + dt) % dauer);
      id = requestAnimationFrame(schleife);
    };
    id = requestAnimationFrame(schleife);
    return () => cancelAnimationFrame(id);
  }, [laeuft, dauer]);

  return { t, setT, laeuft, setLaeuft, ref };
}

/** Bühne: Titel, Bild, Schritt-Text darunter, Abspielleiste */
export function Buehne({
  titel,
  dauer,
  schritte = [],
  standbild = 0.6,
  dunkel = STIL === 'manim',
  children,
}: {
  titel?: string;
  dauer: number;
  schritte?: Schritt[];
  standbild?: number;
  dunkel?: boolean;
  children: (t: number) => React.ReactNode;
}) {
  const { t, setT, laeuft, setLaeuft, ref } = useZeit(dauer, standbild);
  const aktiv = [...schritte].reverse().find((s) => t >= s.ab);
  const nr = aktiv ? schritte.indexOf(aktiv) : -1;
  return (
    <div ref={ref} className={`rounded-2xl border overflow-hidden ${dunkel ? 'bg-[#0f1115] border-[#23272e] text-white' : 'bg-white border-[var(--line)]'}`}>
      {titel && <div className={`px-4 pt-3 text-xs font-semibold uppercase tracking-wider ${dunkel ? 'text-[#58C4DD]' : 'text-[#2f6f84]'}`}>{titel}</div>}
      <div className={`px-2 pt-1 ${dunkel ? 'text-[#ece9e2]' : 'text-[#161719]'}`}>{children(t)}</div>
      {schritte.length > 0 && (
        <div className={`px-4 min-h-[52px] flex items-start gap-2 text-[15px] leading-snug ${dunkel ? 'text-[#ece9e2]' : 'text-[#161719]'}`}>
          <span className={`mt-0.5 shrink-0 w-5 h-5 rounded-full grid place-items-center text-[11px] font-bold ${dunkel ? 'bg-[#58C4DD] text-[#0f1115]' : 'bg-[#2f6f84] text-white'}`}>{nr + 1}</span>
          <span key={nr} className="anim-text">{aktiv && <Satz text={aktiv.text} />}</span>
        </div>
      )}
      <div className="px-4 pb-3 pt-1 flex items-center gap-3">
        <button onClick={() => setLaeuft(!laeuft)} className={`w-8 h-8 rounded-full grid place-items-center ${dunkel ? 'bg-white/10' : 'bg-[#eef5f7]'}`} aria-label={laeuft ? 'Pause' : 'Abspielen'}>
          {laeuft ? (
            <svg width="12" height="12" viewBox="0 0 12 12"><rect x="2" y="1" width="3" height="10" fill="currentColor" /><rect x="7" y="1" width="3" height="10" fill="currentColor" /></svg>
          ) : (
            <svg width="12" height="12" viewBox="0 0 12 12"><path d="M3 1l8 5-8 5z" fill="currentColor" /></svg>
          )}
        </button>
        <input type="range" min={0} max={dauer} step={0.01} value={t} onChange={(e) => { setT(+e.target.value); setLaeuft(false); }} className={`flex-1 ${dunkel ? "accent-[#58C4DD]" : "accent-[#2f6f84]"}`} aria-label="Zeit" />
      </div>
    </div>
  );
}
