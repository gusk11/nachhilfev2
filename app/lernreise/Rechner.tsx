'use client';

import { useEffect, useRef, useState } from 'react';

// LearnPad (Gustavs Schulrechner, public/learn-pad.js, Web Component <learn-pad>) als
// schwebendes Fenster über der Tafel: oben am Balken ziehen, unten rechts an der Ecke
// größer/kleiner ziehen. Lage und Größe merkt sich das Gerät.

declare module 'react' {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace JSX {
    interface IntrinsicElements {
      'learn-pad': React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & { start?: string };
    }
  }
}

const BASE = 400; // Breite, für die der Rechner gebaut ist
const KEY = 'learnpad:win';
type Win = { x: number; y: number; w: number };

function loadScript() {
  if (customElements.get('learn-pad') || document.querySelector('script[data-learn-pad]')) return;
  const s = document.createElement('script');
  s.src = '/learn-pad.js';
  s.dataset.learnPad = '';
  s.onerror = () => s.remove();
  document.head.appendChild(s);
}

function initial(): Win {
  try {
    const w = JSON.parse(localStorage.getItem(KEY) ?? '') as Win;
    if (typeof w.x === 'number' && typeof w.y === 'number' && typeof w.w === 'number') return w;
  } catch {}
  // Der Rechner ist etwa 2,5-mal so hoch wie breit: so wählen, dass er ganz aufs Fenster passt
  const w = Math.max(240, Math.min(340, window.innerWidth - 24, (window.innerHeight - 110) / 2.5));
  return { x: window.innerWidth - w - 70, y: 64, w };
}

export function Rechner({ onClose }: { onClose: () => void }) {
  const [win, setWin] = useState<Win>(initial);
  const box = useRef<HTMLDivElement>(null);
  const drag = useRef<{ mode: 'move' | 'size'; px: number; py: number; start: Win } | null>(null);

  useEffect(() => loadScript(), []);
  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(win));
  }, [win]);

  // Im sichtbaren Bereich halten (auch nach Drehen des Tablets)
  const clamp = (v: Win): Win => {
    const w = Math.max(240, Math.min(v.w, window.innerWidth - 16, 720));
    const h = box.current?.offsetHeight ?? 400;
    return {
      w,
      x: Math.max(8 - w + 80, Math.min(v.x, window.innerWidth - 80)),
      y: Math.max(8, Math.min(v.y, window.innerHeight - Math.min(h, 60))),
    };
  };
  useEffect(() => {
    const fit = () => setWin((v) => clamp(v));
    fit();
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
  }, []);

  const down = (mode: 'move' | 'size', e: React.PointerEvent) => {
    if (mode === 'move' && (e.target as HTMLElement).closest('button')) return;
    e.preventDefault();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    drag.current = { mode, px: e.clientX, py: e.clientY, start: win };
  };
  const move = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.px;
    const dy = e.clientY - d.py;
    setWin(clamp(d.mode === 'move' ? { ...d.start, x: d.start.x + dx, y: d.start.y + dy } : { ...d.start, w: d.start.w + dx }));
  };
  const up = () => {
    drag.current = null;
  };

  const scale = win.w / BASE;
  return (
    <div
      ref={box}
      className="fixed z-[70] bg-[#f4f5f6] rounded-2xl shadow-2xl border border-[var(--line)] select-none"
      style={{ left: win.x, top: win.y, width: win.w }}
      role="dialog"
      aria-label="Taschenrechner"
    >
      <div
        className="flex items-center gap-2 px-3 py-1.5 cursor-grab active:cursor-grabbing touch-none text-sm text-[var(--muted)]"
        onPointerDown={(e) => down('move', e)}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden>
          <path d="M9 5h.01M15 5h.01M9 12h.01M15 12h.01M9 19h.01M15 19h.01" />
        </svg>
        <span className="flex-1">Taschenrechner</span>
        <button onClick={onClose} aria-label="Taschenrechner schließen" title="Schließen" className="w-7 h-7 grid place-items-center rounded-lg hover:bg-white">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
            <path d="M6 6l12 12M18 6 6 18" />
          </svg>
        </button>
      </div>
      <div className="overflow-hidden rounded-b-2xl" style={{ maxHeight: `calc(100dvh - ${win.y + 48}px)`, overflowY: 'auto' }}>
        <div style={{ width: BASE, zoom: scale }}>
          <learn-pad start="main" style={{ display: 'block', width: '100%', maxWidth: 'none' }} />
        </div>
      </div>
      <div
        className="absolute -right-1 -bottom-1 w-6 h-6 cursor-nwse-resize touch-none grid place-items-center text-[var(--muted)]"
        onPointerDown={(e) => down('size', e)}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        title="Größe ändern"
        aria-label="Größe ändern"
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
          <path d="M20 10 10 20M20 16l-4 4" />
        </svg>
      </div>
    </div>
  );
}
