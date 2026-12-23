'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

// Kleine Schreibtafel unter einer Aufgabe: Stift mit Finger, Maus oder Pencil, Radierer, Rückgängig, Leeren.
// Gespeichert wird nichts, sie ist nur zum Rechnen und Skizzieren.

type P = { x: number; y: number; p: number };
type Strich = { farbe: string; breite: number; radiert: boolean; punkte: P[] };

const FARBEN = [
  { name: 'Schwarz', wert: '#161719' },
  { name: 'Petrol', wert: '#2f6f84' },
  { name: 'Rot', wert: '#d24b3a' },
];

export function SchreibTafel({ hoehe = 220 }: { hoehe?: number }) {
  const box = useRef<HTMLDivElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);
  const striche = useRef<Strich[]>([]);
  const aktiv = useRef<Strich | null>(null);
  const [farbe, setFarbe] = useState(FARBEN[0].wert);
  const [radierer, setRadierer] = useState(false);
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
      c.height = Math.round(hoehe * d);
      c.style.width = el.clientWidth + 'px';
      c.style.height = hoehe + 'px';
      zeichne();
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [hoehe, zeichne]);

  const punkt = (e: React.PointerEvent): P => {
    const r = cv.current!.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top, p: e.pointerType === 'pen' ? e.pressure || 0.5 : 0.5 };
  };
  const runter = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (e.button > 0 && e.pointerType === 'mouse') return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const rad = radierer || e.button === 5; // Radiergummi am Stift
    aktiv.current = { farbe, breite: rad ? 22 : 3, radiert: rad, punkte: [punkt(e)] };
    zeichne();
  };
  const ziehen = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!aktiv.current) return;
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

  const knopf = 'h-9 px-3 rounded-lg text-sm font-medium border transition-colors disabled:opacity-35';
  return (
    <div className="lp-tafel w-full max-w-xl bg-white border border-[var(--line)] rounded-2xl overflow-hidden">
      <div className="flex items-center gap-1.5 px-3 py-2 border-b border-[var(--line)] flex-wrap">
        <span className="text-xs uppercase tracking-widest text-[var(--steel)] mr-1">Tafel</span>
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
        <button onClick={() => setRadierer(true)} aria-pressed={radierer} className={`${knopf} ${radierer ? 'border-[var(--ink)] bg-[var(--soft)]' : 'border-[var(--line)] bg-white'}`}>
          Radierer
        </button>
        <span className="flex-1" />
        <button onClick={zurueck} disabled={!anzahl} className={`${knopf} border-[var(--line)] bg-white`} aria-label="Letzten Strich rückgängig">
          ↶
        </button>
        <button onClick={leeren} disabled={!anzahl} className={`${knopf} border-[var(--line)] bg-white`}>
          Leeren
        </button>
      </div>
      <div ref={box} className="relative lp-karo" style={{ height: hoehe }}>
        <canvas
          ref={cv}
          className="absolute inset-0 block"
          style={{ touchAction: 'none', cursor: radierer ? 'cell' : 'crosshair' }}
          onPointerDown={runter}
          onPointerMove={ziehen}
          onPointerUp={hoch}
          onPointerCancel={hoch}
          aria-label="Schreibtafel zum Rechnen"
        />
        {!anzahl && <span className="absolute inset-0 grid place-items-center text-sm text-[var(--muted)] pointer-events-none">Hier kannst du rechnen und skizzieren</span>}
      </div>
    </div>
  );
}
