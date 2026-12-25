'use client';

import { useEffect, useRef, useState } from 'react';

// Schwebendes Fenster für Lehrer-Werkzeuge (Lösung, Notizen):
// - oben am Balken verschieben, unten rechts an der Ecke Größe ändern (Maus und Finger)
// - Inhalt skalieren: Knöpfe −/+, Strg + Mausrad oder mit zwei Fingern zusammenziehen/aufziehen
// - bleibt immer ganz im sichtbaren Bereich, auch wenn das Browserfenster kleiner wird
// Lage, Größe und Skalierung merkt sich das Gerät (localStorage, je Fenster eigener Schlüssel).

type Geo = { x: number; y: number; w: number; h: number; z: number };
const MIN_W = 260;
const MIN_H = 160;
const Z_MIN = 0.6;
const Z_MAX = 2.5;
const M = 8; // Abstand zum Rand

const clampZ = (z: number) => Math.round(Math.min(Z_MAX, Math.max(Z_MIN, z)) * 100) / 100;

/** Fenster ganz in den sichtbaren Bereich holen (erst Größe, dann Lage). */
function fit(g: Geo): Geo {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const w = Math.max(Math.min(MIN_W, vw - 2 * M), Math.min(g.w, vw - 2 * M));
  const h = Math.max(Math.min(MIN_H, vh - 2 * M), Math.min(g.h, vh - 2 * M));
  const x = Math.min(Math.max(M, g.x), vw - w - M);
  const y = Math.min(Math.max(M, g.y), vh - h - M);
  return { x, y, w, h, z: clampZ(g.z) };
}

function load(key: string, def: () => Geo): Geo {
  try {
    const g = JSON.parse(localStorage.getItem(key) ?? '') as Geo;
    if ([g.x, g.y, g.w, g.h, g.z].every((n) => typeof n === 'number' && isFinite(n))) return fit(g);
  } catch {}
  return fit(def());
}

export function FloatWin({
  storageKey,
  kicker,
  title,
  onClose,
  defaults,
  actions,
  bare = false,
  children,
}: {
  storageKey: string;
  kicker: string;
  title: string;
  onClose: () => void;
  defaults: () => Omit<Geo, 'z'>;
  actions?: React.ReactNode;
  /** Inhalt füllt das Fenster ganz (z. B. eingebettete Seite), ohne Rand und ohne Skalierung */
  bare?: boolean;
  children: React.ReactNode;
}) {
  const [g, setG] = useState<Geo>(() => load(storageKey, () => ({ ...defaults(), z: 1 })));
  const act = useRef<{ kind: 'move' | 'size'; sx: number; sy: number; o: Geo } | null>(null);
  const body = useRef<HTMLDivElement>(null);
  const [drag, setDrag] = useState(false);
  const zRef = useRef(g.z);
  useEffect(() => {
    zRef.current = g.z;
  }, [g.z]);

  // merken
  useEffect(() => {
    const t = setTimeout(() => localStorage.setItem(storageKey, JSON.stringify(g)), 200);
    return () => clearTimeout(t);
  }, [g, storageKey]);

  // Browserfenster ändert sich: wieder ganz sichtbar machen
  useEffect(() => {
    const r = () => setG((o) => fit(o));
    window.addEventListener('resize', r);
    return () => window.removeEventListener('resize', r);
  }, []);

  // Strg + Mausrad (auch Touchpad-Zoom) und Zwei-Finger-Geste skalieren den Inhalt
  useEffect(() => {
    const el = body.current;
    if (!el) return;
    const wheel = (e: WheelEvent) => {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      setG((o) => ({ ...o, z: clampZ(o.z * Math.exp(-e.deltaY * 0.004)) }));
    };
    let start: { d: number; z: number } | null = null;
    const dist = (t: TouchList) => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
    const ts = (e: TouchEvent) => {
      if (e.touches.length === 2) {
        start = { d: dist(e.touches), z: zRef.current };
      }
    };
    const tm = (e: TouchEvent) => {
      if (!start || e.touches.length !== 2) return;
      e.preventDefault();
      const z = clampZ((start.z * dist(e.touches)) / start.d);
      setG((o) => (o.z === z ? o : { ...o, z }));
    };
    const te = (e: TouchEvent) => {
      if (e.touches.length < 2) start = null;
    };
    el.addEventListener('wheel', wheel, { passive: false });
    el.addEventListener('touchstart', ts, { passive: true });
    el.addEventListener('touchmove', tm, { passive: false });
    el.addEventListener('touchend', te);
    el.addEventListener('touchcancel', te);
    return () => {
      el.removeEventListener('wheel', wheel);
      el.removeEventListener('touchstart', ts);
      el.removeEventListener('touchmove', tm);
      el.removeEventListener('touchend', te);
      el.removeEventListener('touchcancel', te);
    };
  }, []);

  const down = (kind: 'move' | 'size', e: React.PointerEvent) => {
    if (kind === 'move' && (e.target as HTMLElement).closest('button')) return;
    e.preventDefault();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    act.current = { kind, sx: e.clientX, sy: e.clientY, o: g };
    setDrag(true);
  };
  const move = (e: React.PointerEvent) => {
    const a = act.current;
    if (!a) return;
    const dx = e.clientX - a.sx;
    const dy = e.clientY - a.sy;
    if (a.kind === 'move') setG(fit({ ...a.o, x: a.o.x + dx, y: a.o.y + dy }));
    else {
      // Größe ändern: links oben bleibt stehen, rechts unten höchstens bis zum Rand
      const w = Math.min(Math.max(MIN_W, a.o.w + dx), window.innerWidth - a.o.x - M);
      const h = Math.min(Math.max(MIN_H, a.o.h + dy), window.innerHeight - a.o.y - M);
      setG(fit({ ...a.o, w, h }));
    }
  };
  const up = () => {
    act.current = null;
    setDrag(false);
  };

  const zoomBtn = 'w-8 h-8 grid place-items-center rounded-full hover:bg-[var(--soft)] text-[var(--ink)] text-lg leading-none';
  return (
    <div
      className="fixed z-[70] flex flex-col rounded-2xl border border-[var(--line)] bg-white shadow-2xl"
      style={{ left: g.x, top: g.y, width: g.w, height: g.h }}
    >
      <div
        className="shrink-0 flex items-center justify-between gap-2 pl-4 pr-2 py-2 border-b border-[var(--line)] cursor-grab active:cursor-grabbing select-none touch-none"
        onPointerDown={(e) => down('move', e)}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
      >
        <div className="min-w-0">
          <div className="text-xs text-[var(--muted)]">{kicker}</div>
          <div className="font-semibold text-[var(--ink)] truncate">{title}</div>
        </div>
        <div className="shrink-0 flex items-center gap-0.5">
          {actions}
          {!bare && <>
          <button className={zoomBtn} onClick={() => setG((o) => ({ ...o, z: clampZ(o.z - 0.1) }))} aria-label="Kleiner" title="Kleiner (Strg + Mausrad)">
            −
          </button>
          <button
            className="min-w-[3.2rem] h-8 px-1 rounded-full hover:bg-[var(--soft)] text-xs tabular-nums text-[var(--muted)]"
            onClick={() => setG((o) => ({ ...o, z: 1 }))}
            title="Zurück auf 100 %"
          >
            {Math.round(g.z * 100)} %
          </button>
          <button className={zoomBtn} onClick={() => setG((o) => ({ ...o, z: clampZ(o.z + 0.1) }))} aria-label="Größer" title="Größer (Strg + Mausrad)">
            +
          </button>
          </>}
          <button onClick={onClose} className="w-9 h-9 grid place-items-center rounded-full hover:bg-[var(--soft)]" aria-label="Schließen">
            <span className="oi oi-schliessen" />
          </button>
        </div>
      </div>
      <div ref={body} className={`flex-1 min-h-0 rounded-b-2xl ${bare ? 'overflow-hidden' : 'overflow-auto'}`}>
        {bare ? (
          // während des Ziehens fängt sonst die eingebettete Seite die Maus ab
          <div className="w-full h-full" style={{ pointerEvents: drag ? 'none' : undefined }}>{children}</div>
        ) : (
          <div className="p-4 text-[var(--ink)] text-[15px] leading-relaxed" style={{ zoom: g.z }}>
            {children}
          </div>
        )}
      </div>
      <div
        className="absolute right-0 bottom-0 w-7 h-7 cursor-nwse-resize touch-none grid place-items-end p-1.5"
        onPointerDown={(e) => down('size', e)}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        title="Ziehen, um die Größe zu ändern"
        aria-label="Größe ändern"
      >
        <svg width="12" height="12" viewBox="0 0 12 12" className="text-[var(--muted)]" aria-hidden>
          <path d="M11 4 4 11M11 8 8 11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      </div>
    </div>
  );
}
