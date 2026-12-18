'use client';

import { useEffect } from 'react';

// Leichtes Tippfeedback auf Geräten, die es können (Android). Respektiert „weniger Bewegung“.
export function Haptics() {
  useEffect(() => {
    if (typeof navigator === 'undefined' || !navigator.vibrate || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const on = (e: PointerEvent) => {
      if (e.pointerType !== 'touch') return;
      const t = (e.target as HTMLElement | null)?.closest('button:not(:disabled), a, [role="button"], label');
      if (t) navigator.vibrate(8);
    };
    document.addEventListener('pointerdown', on, { passive: true });
    return () => document.removeEventListener('pointerdown', on);
  }, []);
  return null;
}
