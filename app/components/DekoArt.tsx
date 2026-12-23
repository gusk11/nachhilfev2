'use client';

import { itemById } from '@/lib/learnsome-shop';
import type { Deko } from '@/lib/sumi-deko';

// Die Bilder kommen aus dem Sumi48-Editor (public/learnsum/items). Ihre Platzierung steht in Koordinaten von Sumi.svg
// (Sumi von x 101.2/y 86.8 an) und wird hier auf Sumis 52 × 54 umgerechnet.
// Inline-Style pointerEvents statt Klasse: eine globale Regel blendet [aria-hidden].pointer-events-none aus.

const K = 41 / 230.8; // Maßstab Editor -> 52er-Sumi (Breite des Sigma)

export function Art({ id }: { id: string }) {
  const it = itemById(id);
  if (!it) return null;
  const [x, y, w0, angle, ax, ay, ratio] = it.place;
  const w = w0 * K;
  const h = w * ratio;
  return (
    <g transform={`translate(${5 + (x - 101.2) * K} ${5 + (y - 86.8) * K}) rotate(${angle})`}>
      <image href={`/learnsum/items/${id}.webp`} x={-ax * w} y={-ay * h} width={w} height={h} preserveAspectRatio="none" />
    </g>
  );
}


export const dekoIds = (d?: Deko | null) => [d?.extra, d?.hals, d?.kopf].filter(Boolean) as string[];

/** Die Sachen als Ebene über Sumi (gleiche Größe wie Sumi). */
export function DekoOverlay({ ids, size }: { ids: string[]; size: number }) {
  return (
    <svg viewBox="0 0 52 54" aria-hidden className="absolute inset-0" style={{ pointerEvents: 'none', overflow: 'visible', width: size, height: (size * 54) / 52 }}>
      {ids.map((id) => (
        <Art key={id} id={id} />
      ))}
    </svg>
  );
}
