'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { Muenze } from './Teile';
import { TAKT_S } from '@/lib/lernwelt/lernzeit';

const AKTIV_MS = 90_000; // ohne Tippen, Tasten oder Scrollen seit 90 s zählt die Zeit nicht

/** Zählt aktive Lernzeit (Seite sichtbar und benutzt) und meldet sie alle 30 s. Zeigt kurz „+1 Sum“. */
export function Lernzeit() {
  const router = useRouter();
  const zuletzt = useRef(0);
  const [plus, setPlus] = useState(0);

  useEffect(() => {
    zuletzt.current = Date.now();
    const aktiv = () => (zuletzt.current = Date.now());
    const ev = ['pointerdown', 'keydown', 'scroll', 'input', 'touchmove'] as const;
    ev.forEach((e) => window.addEventListener(e, aktiv, { passive: true, capture: true }));
    let weg: ReturnType<typeof setTimeout> | undefined;
    const takt = setInterval(async () => {
      if (document.visibilityState !== 'visible' || Date.now() - zuletzt.current > AKTIV_MS) return;
      const r = await fetch('/api/abi/zeit', { method: 'POST' }).catch(() => null);
      const d = r?.ok ? await r.json() : null;
      if (d?.plus > 0) {
        setPlus(d.plus);
        router.refresh();
        clearTimeout(weg);
        weg = setTimeout(() => setPlus(0), 2500);
      }
    }, TAKT_S * 1000);
    return () => {
      clearInterval(takt);
      clearTimeout(weg);
      ev.forEach((e) => window.removeEventListener(e, aktiv, { capture: true }));
    };
  }, [router]);

  if (!plus) return null;
  return (
    <div className="fixed top-16 left-1/2 -translate-x-1/2 z-50 rounded-full bg-white border border-[#f1dfb5] shadow px-4 py-1.5 text-sm font-semibold text-[#8a5a12] flex items-center gap-1.5 pointer-events-none">
      +{plus} <Muenze s={16} /> fürs Dranbleiben
    </div>
  );
}
