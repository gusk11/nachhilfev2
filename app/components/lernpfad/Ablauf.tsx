'use client';

import { useEffect, useRef, useState } from 'react';

/** Zeit bis zum Weitergehen: 4 Sekunden, dazu Lesezeit für den Text, der dabei steht */
export const lesezeit = (text = '') => 4 + text.length / 25;

/**
 * Balken am unteren Rand eines Weiter-Knopfs (der Knopf braucht `relative overflow-hidden`). Ist er durch, geht es weiter.
 * Wer irgendwo sonst tippt, scrollt oder eine Taste drückt, liest noch: Dann verschwindet er, und es zählt nur der Knopf.
 */
export function Ablauf({ onEnde, sekunden = 6, farbe = '#9ccbd8' }: { onEnde: () => void; sekunden?: number; farbe?: string }) {
  const ref = useRef<HTMLElement>(null);
  const [an, setAn] = useState(true);
  useEffect(() => {
    const halt = (e: Event) => {
      if (e instanceof KeyboardEvent ? e.key === 'Enter' || e.key === ' ' : ref.current?.parentElement?.contains(e.target as Node)) return;
      setAn(false);
    };
    const arten = ['pointerdown', 'wheel', 'keydown'];
    arten.forEach((a) => addEventListener(a, halt, { passive: true }));
    return () => arten.forEach((a) => removeEventListener(a, halt));
  }, []);
  return an ? <i ref={ref} className="lp-ablauf absolute left-0 right-0 bottom-0 h-1" style={{ background: farbe, animationDuration: `${sekunden}s` }} onAnimationEnd={onEnde} /> : null;
}
