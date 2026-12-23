'use client';

import { useCallback, useEffect, useLayoutEffect, useState } from 'react';
import { Mascot, type Expression } from './Mascot';
import { GlassIconHeaderButton } from './GlassEffect';

// Kurze Einführung: Sumi zeigt nacheinander auf die Werkzeuge der Seite.
// Ziele werden über data-tour="…" gefunden; fehlt eins (z. B. keine Stunde live), wird der Schritt übersprungen.

export type TourStep = { target?: string; title: string; text: React.ReactNode; e?: Expression; demo?: React.ReactNode };

type Rect = { x: number; y: number; w: number; h: number };
const PAD = 8;

/** `onDone` läuft, wenn der Schüler die Tour bis zum letzten Schritt durchgeklickt hat (nicht beim Überspringen). */
export function SumiTour({ steps, onClose, onDone }: { steps: TourStep[]; onClose: () => void; onDone?: () => void }) {
  const [i, setI] = useState(0);
  const [rect, setRect] = useState<Rect | null>(null);
  const [vw, setVw] = useState(0);
  const [vh, setVh] = useState(0);

  const visible = steps.filter((s) => {
    if (!s.target) return true;
    const el = document.querySelector(`[data-tour="${s.target}"]`);
    return !!el && el.getBoundingClientRect().width > 0;
  });
  const step = visible[Math.min(i, visible.length - 1)];
  const last = i >= visible.length - 1;

  const measure = useCallback(() => {
    setVw(window.innerWidth);
    setVh(window.innerHeight);
    const el = step?.target ? document.querySelector(`[data-tour="${step.target}"]`) : null;
    if (!el) return setRect(null);
    const r = el.getBoundingClientRect();
    setRect({ x: r.left - PAD, y: r.top - PAD, w: r.width + PAD * 2, h: r.height + PAD * 2 });
  }, [step]);

  // zum Ziel scrollen, dann vermessen
  useLayoutEffect(() => {
    const el = step?.target ? document.querySelector(`[data-tour="${step.target}"]`) : null;
    el?.scrollIntoView({ block: 'center', behavior: 'smooth' });
    const raf = requestAnimationFrame(measure);
    const t = setTimeout(measure, 450);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(t);
    };
  }, [step, measure]);

  useEffect(() => {
    window.addEventListener('resize', measure);
    window.addEventListener('scroll', measure, true);
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') setI((n) => Math.min(n + 1, visible.length - 1));
      if (e.key === 'ArrowLeft') setI((n) => Math.max(n - 1, 0));
    };
    window.addEventListener('keydown', key);
    return () => {
      window.removeEventListener('resize', measure);
      window.removeEventListener('scroll', measure, true);
      window.removeEventListener('keydown', key);
    };
  }, [measure, onClose, visible.length]);

  if (!step) return null;

  // Sprechblase unter das Ziel, wenn dort Platz ist, sonst darüber; ohne Ziel in die Mitte
  const W = Math.min(360, vw - 24);
  let box: React.CSSProperties = { left: (vw - W) / 2, top: step.demo ? Math.max(12, vh / 2 - 250) : vh / 2 - 110, width: W };
  if (rect) {
    const left = Math.max(12, Math.min(rect.x + rect.w / 2 - W / 2, vw - W - 12));
    box = rect.y + rect.h + 230 < vh ? { left, top: rect.y + rect.h + 12, width: W } : { left, bottom: vh - rect.y + 12, width: W };
  }

  return (
    <div className="fixed inset-0 z-[80]" role="dialog" aria-modal="true" aria-label="Tutorial">
      {/* Abdunkeln mit Loch um das Ziel (nicht rounded-2xl: Der Kartenstil überschreibt dort den Schatten) */}
      {rect ? (
        <div
          className="fixed rounded-[20px] pointer-events-none transition-all duration-300"
          style={{ left: rect.x, top: rect.y, width: rect.w, height: rect.h, boxShadow: '0 0 0 9999px rgba(11,34,49,.62)', outline: '3px solid #e0ac2b' }}
        />
      ) : (
        <div className="fixed inset-0 bg-[rgba(11,34,49,.62)]" />
      )}
      {/* Klicks außerhalb nicht durchlassen */}
      <div className="fixed inset-0" onClick={(e) => e.stopPropagation()} />
      <div className="fixed bg-white rounded-2xl shadow-2xl p-4 transition-all duration-300" style={box}>
        {step.demo && <div className="mb-3">{step.demo}</div>}
        <div className="flex items-start gap-3">
          <Mascot key={i} size={46} expression={step.e ?? 'wink'} />
          <div className="min-w-0 flex-1">
            <div className="text-[11px] uppercase tracking-widest text-[var(--steel)]">
              Tutorial · {i + 1} von {visible.length}
            </div>
            <div className="font-semibold text-[var(--ink)]">{step.title}</div>
            <div className="text-sm text-[var(--muted)] mt-0.5">{step.text}</div>
          </div>
        </div>
        <div className="flex items-center gap-2 mt-3">
          <button onClick={onClose} className="text-sm text-[var(--muted)] hover:text-[var(--ink)] mr-auto">
            {last ? '' : 'Überspringen'}
          </button>
          {i > 0 && (
            <button onClick={() => setI(i - 1)} className="px-3 py-1.5 rounded-lg text-sm border border-[var(--line)] bg-white">
              Zurück
            </button>
          )}
          <button
            onClick={() => {
              if (!last) return setI(i + 1);
              onDone?.();
              onClose();
            }} className="okto-dark px-4 py-1.5 rounded-lg text-sm font-medium" autoFocus>
            {last ? 'Los geht’s' : 'Weiter'}
          </button>
        </div>
      </div>
    </div>
  );
}

/** Knopf „Tutorial“ für die Kopfzeile */
export function TourButton({ onClick }: { onClick: () => void }) {
  return (
    <GlassIconHeaderButton
      onClick={onClick}
      label="Tutorial"
      text="Tutorial"
      title="Tutorial: Sumi zeigt dir die Seite"
      tone="petrol"
      icon={
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <circle cx="12" cy="12" r="9" />
          <path d="M9.5 9.3a2.6 2.6 0 0 1 5 .9c0 1.7-2.5 2.3-2.5 3.8M12 17h.01" />
        </svg>
      }
    />
  );
}
