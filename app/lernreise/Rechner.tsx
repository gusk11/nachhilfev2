'use client';

import { useEffect, useRef, useState } from 'react';

// LearnPad (Schulrechner, public/learn-pad.js, Web Component <learn-pad>) als schwebendes
// Fenster über der Tafel: oben am Balken ziehen, unten rechts an der Ecke größer/kleiner ziehen.
// Lage und Größe merkt sich das Gerät. Geteilt: Jede in Main eingegebene Rechnung landet im
// gemeinsamen Verlauf (`log`) und wird bei allen anderen im Raum genauso ausgerechnet.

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
  // Fenster ist etwa 2,45-mal so hoch wie breit (plus Titelleiste): so groß wie möglich, aber ganz sichtbar
  const w = Math.round(Math.max(240, Math.min(440, window.innerWidth - 24, (window.innerHeight - 16 - 40 - 16) / 2.45)));
  return { x: Math.max(8, window.innerWidth - w - 70), y: 16, w };
}

export type CalcEntry = { id: string; raw: string; by: string };

export function Rechner({ onClose, log, onRun }: { onClose: () => void; log: CalcEntry[]; onRun: (raw: string) => string }) {
  const [win, setWin] = useState<Win>(initial);
  const pad = useRef<HTMLElement>(null);
  const [root, setRoot] = useState<ShadowRoot | null>(null);
  const applied = useRef(new Set<string>());
  const skip = useRef(0);
  const onRunRef = useRef(onRun);
  useEffect(() => {
    onRunRef.current = onRun;
  });

  // Warten, bis der Rechner geladen ist und sein Inneres (Shadow DOM) steht
  useEffect(() => {
    let live = true;
    customElements.whenDefined('learn-pad').then(() => {
      const t = setInterval(() => {
        const r = pad.current?.shadowRoot;
        if (!live) return clearInterval(t);
        if (r?.querySelector('#tape')) {
          clearInterval(t);
          setRoot(r);
        }
      }, 50);
    });
    return () => {
      live = false;
    };
  }, []);

  // Eigene Rechnungen erkennen und teilen
  useEffect(() => {
    if (!root) return;
    const line = root.querySelector<HTMLInputElement>('#line')!;
    const tape = root.querySelector('#tape')!;
    let pending = '';
    const popupOpen = () => !(root.querySelector('#popup') as HTMLElement).hidden;
    const onKey = (e: Event) => {
      if ((e as KeyboardEvent).key === 'Enter' && e.target === line && e.isTrusted) pending = line.value.trim();
    };
    const onDown = (e: Event) => {
      const b = (e.target as HTMLElement).closest?.('button');
      if (b && e.isTrusted && !popupOpen() && ['EXE', '━', 'Simp'].includes((b.textContent ?? '').trim())) pending = line.value.trim();
    };
    const mo = new MutationObserver((ms) => {
      for (const m of ms)
        for (let i = 0; i < m.addedNodes.length; i++) {
          if (skip.current > 0) {
            skip.current--;
            continue;
          }
          if (pending) applied.current.add(onRunRef.current(pending));
          pending = '';
        }
    });
    root.addEventListener('keydown', onKey, true);
    root.addEventListener('pointerdown', onDown, true);
    mo.observe(tape, { childList: true });
    return () => {
      root.removeEventListener('keydown', onKey, true);
      root.removeEventListener('pointerdown', onDown, true);
      mo.disconnect();
    };
  }, [root]);

  // Rechnungen der anderen hier nachrechnen
  useEffect(() => {
    if (!root) return;
    const line = root.querySelector<HTMLInputElement>('#line')!;
    const tape = root.querySelector('#tape')!;
    for (const e of log) {
      if (applied.current.has(e.id)) continue;
      applied.current.add(e.id);
      const keep = line.value;
      const before = tape.children.length;
      line.value = e.raw;
      line.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, composed: true }));
      if (tape.children.length > before) skip.current++;
      line.value = keep;
    }
  }, [root, log]);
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

  // Gehäuse-Schatten und Rand reichen über den Rechner hinaus: Luft lassen, sonst werden die Kanten abgeschnitten
  const side = Math.round(win.w * 0.03);
  const scale = (win.w - 2 * side) / BASE;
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
      <div className="rounded-b-2xl" style={{ maxHeight: `calc(100dvh - ${win.y + 44}px)`, overflowY: 'auto', overflowX: 'hidden', padding: `${side}px ${side}px ${Math.round(win.w * 0.07)}px` }}>
        <div style={{ width: BASE, zoom: scale }}>
          <learn-pad ref={pad} start="main" style={{ display: 'block', width: '100%', maxWidth: 'none' }} />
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
