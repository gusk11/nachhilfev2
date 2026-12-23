'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

// Schreibtafel neben einer Aufgabe: Finger, Maus oder Stift, drei Stiftdicken, Radierer, Rückgängig, Leeren.
// Am Stift radieren Rückseite und Seitentaste. Sobald ein Stift benutzt wurde, zählt der Handballen nicht mehr.
// Gespeichert wird nichts, sie ist nur zum Rechnen und Skizzieren.

type P = { x: number; y: number; p: number };
type Strich = { farbe: string; breite: number; radiert: boolean; punkte: P[] };

const DICKEN = [
  { name: 'dünn', wert: 2 },
  { name: 'mittel', wert: 4 },
  { name: 'dick', wert: 8 },
];
const FARBEN = [
  { name: 'Schwarz', wert: '#161719' },
  { name: 'Petrol', wert: '#2f6f84' },
  { name: 'Rot', wert: '#d24b3a' },
];

/** voll: füllt die Höhe des Elternelements */
export function SchreibTafel({ hoehe = 220, voll = false, onZu }: { hoehe?: number; voll?: boolean; onZu?: () => void }) {
  const box = useRef<HTMLDivElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);
  const striche = useRef<Strich[]>([]);
  const aktiv = useRef<Strich | null>(null);
  const [farbe, setFarbe] = useState(FARBEN[0].wert);
  const [dicke, setDicke] = useState(DICKEN[0].wert);
  const [radierer, setRadierer] = useState(false);
  const stiftDa = useRef(false);
  const [anzahl, setAnzahl] = useState(0);

  const zeichne = useCallback(() => {
    const c = cv.current;
    if (!c) return;
    const ctx = c.getContext('2d')!;
    const d = window.devicePixelRatio || 1;
    ctx.setTransform(d, 0, 0, d, 0, 0);
    ctx.clearRect(0, 0, c.width, c.height);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (const s of [...striche.current, ...(aktiv.current ? [aktiv.current] : [])]) {
      ctx.globalCompositeOperation = s.radiert ? 'destination-out' : 'source-over';
      ctx.strokeStyle = s.farbe;
      const pts = s.punkte;
      if (pts.length === 1) {
        ctx.beginPath();
        ctx.fillStyle = s.farbe;
        ctx.arc(pts[0].x, pts[0].y, s.breite / 2, 0, Math.PI * 2);
        ctx.fill();
        continue;
      }
      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1], b = pts[i];
        ctx.lineWidth = s.radiert ? s.breite : s.breite * (0.6 + 0.8 * b.p);
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
    }
    ctx.globalCompositeOperation = 'source-over';
  }, []);

  // Größe an die Breite anpassen (scharf auf Retina)
  useEffect(() => {
    const el = box.current, c = cv.current;
    if (!el || !c) return;
    const ro = new ResizeObserver(() => {
      const d = window.devicePixelRatio || 1;
      c.width = Math.round(el.clientWidth * d);
      c.height = Math.round(el.clientHeight * d);
      c.style.width = el.clientWidth + 'px';
      c.style.height = el.clientHeight + 'px';
      zeichne();
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [zeichne]);

  const punkt = (e: React.PointerEvent): P => {
    const r = cv.current!.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top, p: e.pointerType === 'pen' ? e.pressure || 0.5 : 0.5 };
  };
  const runter = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (e.button > 0 && e.pointerType === 'mouse') return;
    if (e.pointerType === 'pen') stiftDa.current = true;
    else if (e.pointerType === 'touch' && stiftDa.current) return;
    if (aktiv.current) return; // zweiter Finger
    e.currentTarget.setPointerCapture(e.pointerId);
    const rad = radierer || (e.pointerType === 'pen' && (e.button === 5 || e.button === 2)); // Rückseite oder Seitentaste
    aktiv.current = { farbe, breite: rad ? 14 + dicke * 4 : dicke, radiert: rad, punkte: [punkt(e)] };
    zeichne();
  };
  const ziehen = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!aktiv.current || !e.currentTarget.hasPointerCapture(e.pointerId)) return;
    const ev = (e.nativeEvent.getCoalescedEvents?.() ?? []) as PointerEvent[];
    for (const c of ev.length ? ev : [e.nativeEvent]) aktiv.current.punkte.push(punkt(c as unknown as React.PointerEvent));
    zeichne();
  };
  const hoch = () => {
    if (!aktiv.current) return;
    striche.current.push(aktiv.current);
    aktiv.current = null;
    setAnzahl(striche.current.length);
    zeichne();
  };
  const zurueck = () => {
    striche.current.pop();
    setAnzahl(striche.current.length);
    zeichne();
  };
  const leeren = () => {
    striche.current = [];
    setAnzahl(0);
    zeichne();
  };

  const knopf = 'w-9 h-9 grid place-items-center rounded-lg border transition-colors disabled:opacity-35';
  const an = 'border-[var(--ink)] bg-[var(--soft)]', aus = 'border-transparent bg-white';
  const bild = { width: 18, height: 18, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;
  return (
    <div className={`lp-tafel w-full bg-white border border-[var(--line)] rounded-2xl overflow-hidden ${voll ? 'h-full flex flex-col' : 'max-w-xl'}`}>
      <div className="flex items-center gap-1.5 px-3 py-2 border-b border-[var(--line)] flex-wrap">
        {FARBEN.map((f) => (
          <button
            key={f.wert}
            onClick={() => {
              setFarbe(f.wert);
              setRadierer(false);
            }}
            aria-label={`Stift ${f.name}`}
            aria-pressed={!radierer && farbe === f.wert}
            className={`w-8 h-8 grid place-items-center rounded-full border-2 ${!radierer && farbe === f.wert ? 'border-[var(--ink)]' : 'border-transparent'}`}
          >
            <i className="block w-4.5 h-4.5 rounded-full" style={{ background: f.wert, width: 18, height: 18 }} />
          </button>
        ))}
        <i className="w-px h-6 bg-[var(--line)] mx-0.5" />
        {DICKEN.map((d) => (
          <button key={d.wert} onClick={() => setDicke(d.wert)} aria-label={`Strich ${d.name}`} aria-pressed={dicke === d.wert} className={`${knopf} ${dicke === d.wert ? an : aus}`}>
            <i className="block rounded-full bg-[var(--ink)]" style={{ width: d.wert * 1.5 + 2, height: d.wert * 1.5 + 2 }} />
          </button>
        ))}
        <i className="w-px h-6 bg-[var(--line)] mx-0.5" />
        <button onClick={() => setRadierer(!radierer)} aria-pressed={radierer} aria-label="Radierer" title="Radierer" className={`${knopf} ${radierer ? an : aus}`}>
          <svg {...bild}><path d="M8.5 19.5 3.8 14.8a1.5 1.5 0 0 1 0-2.1l8.9-8.9a1.5 1.5 0 0 1 2.1 0l5.4 5.4a1.5 1.5 0 0 1 0 2.1l-8.2 8.2H8.5ZM8.2 8.3l7.5 7.5M12 19.5h8" /></svg>
        </button>
        <span className="flex-1" />
        <button onClick={zurueck} disabled={!anzahl} className={`${knopf} ${aus}`} aria-label="Letzten Strich rückgängig" title="Rückgängig">
          <svg {...bild}><path d="M8 5 4 9l4 4M4 9h10a5.5 5.5 0 0 1 0 11h-3" /></svg>
        </button>
        <button onClick={leeren} disabled={!anzahl} className={`${knopf} ${aus}`} aria-label="Tafel leeren" title="Leeren">
          <svg {...bild}><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" /></svg>
        </button>
        {onZu && (
          <button onClick={onZu} className={`${knopf} ${aus}`} aria-label="Tafel ausblenden" title="Tafel ausblenden">
            <svg {...bild}><path d="M6 6l12 12M18 6 6 18" /></svg>
          </button>
        )}
      </div>
      <div ref={box} className={`relative lp-karo ${voll ? 'flex-1 min-h-0' : ''}`} style={voll ? undefined : { height: hoehe }}>
        <canvas
          ref={cv}
          className="absolute inset-0 block"
          style={{ touchAction: 'none', cursor: radierer ? 'cell' : 'crosshair' }}
          onPointerDown={runter}
          onPointerMove={ziehen}
          onPointerUp={hoch}
          onPointerCancel={hoch}
          onContextMenu={(e) => e.preventDefault()}
          aria-label="Schreibtafel zum Rechnen"
        />
      </div>
    </div>
  );
}
