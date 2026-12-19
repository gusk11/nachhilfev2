'use client';

import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

// LearnSum-Film (30 s, public/film). Öffnet sich beim ersten Besuch des Schüler-Dashboards von selbst
// (gemerkt pro Browser in localStorage) und lässt sich über den Knopf jederzeit erneut abspielen.
const KEY = 'learnsum_film_gesehen_v1';

export function FilmPlayer({ onClose }: { onClose: () => void }) {
  const video = useRef<HTMLVideoElement>(null);
  const [muted, setMuted] = useState(false);

  useEffect(() => {
    const v = video.current;
    if (!v) return;
    // Mit Ton starten, wenn der Browser es erlaubt, sonst stumm mit „Ton an“-Knopf
    v.play().catch(() => {
      v.muted = true;
      setTimeout(() => setMuted(true), 0);
      v.play().catch(() => {});
    });
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, [onClose]);

  // Per Portal direkt an <body>: so liegt der Film über allem, auch über Karten mit eigener Stapelebene
  return createPortal((
    <div className="fixed inset-0 z-[2147483000] bg-black/75 grid place-items-center p-4" onClick={onClose} role="dialog" aria-modal="true" aria-label="LearnSum-Film">
      <div className="relative w-full max-w-5xl" onClick={(e) => e.stopPropagation()}>
        <video
          ref={video}
          src="/film/LearnSum-30s.mp4"
          poster="/film/poster.webp"
          controls
          playsInline
          className="w-full aspect-video rounded-2xl bg-black shadow-2xl"
          onEnded={onClose}
        />
        <div className="absolute -top-12 right-0 flex gap-2">
          {muted && (
            <button
              onClick={() => {
                if (video.current) video.current.muted = false;
                setMuted(false);
              }}
              className="px-3 h-10 rounded-lg bg-white text-[var(--ink)] text-sm font-medium"
            >
              Ton an
            </button>
          )}
          <button onClick={onClose} aria-label="Film schließen" className="w-10 h-10 rounded-lg bg-white text-[var(--ink)] grid place-items-center">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg>
          </button>
        </div>
      </div>
    </div>
  ), document.body);
}

/** Knopf „LearnSum-Film“ für die Kopfzeile, öffnet den Film beim ersten Besuch automatisch. */
export function FilmIntro({ auto = true }: { auto?: boolean }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!auto) return;
    let seen = true;
    try {
      seen = localStorage.getItem(KEY) === '1';
    } catch {
      /* privater Modus */
    }
    if (seen) return;
    const t = setTimeout(() => setOpen(true), 600);
    return () => clearTimeout(t);
  }, [auto]);

  const close = () => {
    try {
      localStorage.setItem(KEY, '1');
    } catch {
      /* egal */
    }
    setOpen(false);
  };

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        aria-label="LearnSum-Film ansehen"
        title="LearnSum-Film ansehen"
        className="w-10 h-10 grid place-items-center rounded-lg border border-[var(--line)] bg-white text-[var(--muted)]"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"><rect x="3" y="5" width="18" height="14" rx="2.5" /><path d="M10 9.2v5.6l4.6-2.8z" fill="currentColor" /></svg>
      </button>
      {open && <FilmPlayer onClose={close} />}
    </>
  );
}
