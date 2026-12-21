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

export type CalcEntry = { id: string; raw: string; by: string; at: number };
/** Was außer den Rechnungen für alle gleich sein soll: Bildschirm, Grafikfunktion, Deg/Rad, Standard/Decimal. */
export type CalcUi = { screen: 'main' | 'grafik' | 'dual' | 'menu'; formula: string; angle: string; dec: string; by: string; at: number };
type UiState = Omit<CalcUi, 'by' | 'at'>;
const uiKey = (u: UiState) => [u.screen, u.formula, u.angle, u.dec].join('\u0001');

function readUi(r: ShadowRoot): UiState {
  const q = (s: string) => r.querySelector<HTMLElement>(s)!;
  const screen = !q('#home').hidden ? 'menu' : q('#chart').hidden ? 'main' : q('#sheet').hidden ? 'grafik' : 'dual';
  return { screen, formula: (q('#formula') as HTMLInputElement).value, angle: q('#angle').textContent ?? '', dec: q('#mode').textContent ?? '' };
}

export function Rechner({
  onClose, log, onRun, ui, clear, me, onUi, onClear,
}: {
  onClose: () => void;
  log: CalcEntry[];
  onRun: (raw: string) => string;
  ui?: CalcUi;
  clear?: { at: number; by: string };
  me: string;
  onUi: (u: CalcUi) => void;
  onClear: () => void;
}) {
  const [win, setWin] = useState<Win>(initial);
  const pad = useRef<HTMLElement>(null);
  const [root, setRoot] = useState<ShadowRoot | null>(null);
  const applied = useRef(new Set<string>());
  const skip = useRef(0);
  const onRunRef = useRef(onRun);
  const onUiRef = useRef(onUi);
  const onClearRef = useRef(onClear);
  useEffect(() => {
    onRunRef.current = onRun;
    onUiRef.current = onUi;
    onClearRef.current = onClear;
  });
  const lastUi = useRef('');
  const applying = useRef(false);
  const clearSeen = useRef<number | null>(null);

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
    // Bildschirm, Grafikfunktion und Einstellungen nach eigener Bedienung teilen
    let lastTouch = 0;
    let uiTimer: ReturnType<typeof setTimeout> | null = null;
    const onTouch = (e: Event) => {
      if (!e.isTrusted || applying.current) return;
      lastTouch = Date.now();
      if (uiTimer) clearTimeout(uiTimer);
      uiTimer = setTimeout(() => {
        const st = readUi(root);
        const k = uiKey(st);
        if (k === lastUi.current) return;
        lastUi.current = k;
        onUiRef.current({ ...st, by: me, at: Date.now() });
      }, 80);
    };
    const mo = new MutationObserver((ms) => {
      // Verlauf gelöscht (Edit → Verlauf löschen): für alle löschen
      if (!applying.current && tape.children.length === 0 && Date.now() - lastTouch < 2000 && ms.some((m) => m.removedNodes.length)) {
        onClearRef.current();
        return;
      }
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
    for (const t of ['pointerup', 'keyup', 'input']) root.addEventListener(t, onTouch, true);
    mo.observe(tape, { childList: true });
    return () => {
      root.removeEventListener('keydown', onKey, true);
      root.removeEventListener('pointerdown', onDown, true);
      for (const t of ['pointerup', 'keyup', 'input']) root.removeEventListener(t, onTouch, true);
      mo.disconnect();
      if (uiTimer) clearTimeout(uiTimer);
    };
  }, [root, me]);

  // Verlauf löschen, wenn jemand anderes ihn gelöscht hat
  useEffect(() => {
    if (!root) return;
    if (clearSeen.current === null) {
      clearSeen.current = clear?.at ?? 0; // beim Öffnen: der geteilte Verlauf ist schon bereinigt
      return;
    }
    if (!clear || clear.at === clearSeen.current) return;
    clearSeen.current = clear.at;
    if (clear.by === me) return;
    const tape = root.querySelector('#tape')!;
    if (!tape.children.length) return;
    applying.current = true;
    try {
      root.querySelector<HTMLElement>('#edit')?.click();
      const b = [...root.querySelectorAll<HTMLElement>('#popup button')].find((x) => x.textContent?.includes('Verlauf l'));
      b?.click();
    } finally {
      applying.current = false;
    }
  }, [root, clear, me]);

  // Bildschirm, Grafikfunktion, Deg/Rad und Standard/Decimal der anderen übernehmen
  useEffect(() => {
    if (!root || !ui || ui.by === me) return;
    const want = uiKey(ui);
    lastUi.current = want;
    const cur = readUi(root);
    if (uiKey(cur) === want) return;
    const click = (id: string) => root.querySelector<HTMLElement>(id)?.click();
    applying.current = true;
    try {
      if (cur.angle !== ui.angle) click('#angle');
      if (cur.dec !== ui.dec) click('#mode');
      if (cur.formula !== ui.formula) {
        const f = root.querySelector<HTMLInputElement>('#formula')!;
        f.value = ui.formula;
        f.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
      }
      if (cur.screen !== ui.screen) {
        if (ui.screen === 'main') click('#Main');
        else if (ui.screen === 'menu') click('#Menu');
        else {
          click('#Grafik'); // geteilte Ansicht
          if (ui.screen === 'grafik') click('#Resize');
        }
      }
    } finally {
      applying.current = false;
    }
  }, [root, ui, me]);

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
