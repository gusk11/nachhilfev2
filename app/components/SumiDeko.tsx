'use client';

import { Mascot, type Expression } from './Mascot';
import { itemById, type Shop } from '@/lib/learnsome-shop';

// Sumi mit Shop-Items (Beta). Die Bilder kommen aus dem Sumi48-Editor (public/learnsum/items). Ihre Platzierung steht
// in Koordinaten von Sumi.svg (Sumi von x 101.2/y 86.8 an) und wird hier auf Sumis 52 × 54 umgerechnet.
// Inline-Style pointerEvents statt Klasse: eine globale Regel blendet [aria-hidden].pointer-events-none aus.

const K = 41 / 230.8; // Maßstab Editor -> 52er-Sumi (Breite des Sigma)

function Art({ id }: { id: string }) {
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

/** Sumi mit angezogenen Items. Ohne Items sieht er aus wie immer. */
export function SumiDeko({ size = 30, equipped, listen, expression, follow }: { size?: number; equipped?: Shop['equipped']; listen?: boolean; expression?: Expression; follow?: boolean }) {
  const ids = [equipped?.extra, equipped?.hals, equipped?.kopf].filter(Boolean) as string[];
  if (!ids.length) return <Mascot size={size} listen={listen} expression={expression} follow={follow} />;
  return (
    <span className="relative inline-block align-middle shrink-0" style={{ width: size, height: (size * 54) / 52 }}>
      <Mascot size={size} listen={listen} expression={expression} follow={follow} />
      <svg viewBox="0 0 52 54" aria-hidden className="absolute inset-0" style={{ pointerEvents: 'none', overflow: 'visible', width: size, height: (size * 54) / 52 }}>
        {ids.map((id) => (
          <Art key={id} id={id} />
        ))}
      </svg>
    </span>
  );
}

/** Sumi mit genau diesem Item (für den Shop). */
export function ItemBild({ id, size = 56 }: { id: string; size?: number }) {
  const it = itemById(id);
  return it ? <SumiDeko size={size} equipped={{ [it.slot]: id }} /> : null;
}
