'use client';

import { Mascot, type Expression } from './Mascot';
import { itemById, type Shop } from '@/lib/learnsome-shop';
import { DekoOverlay, dekoIds } from './DekoArt';

// Sumi mit genau diesen Shop-Items (z. B. Vorschau im Shop). Sonst trägt jeder <Mascot> von selbst die gespeicherten Sachen.

/** Sumi mit angezogenen Items. Ohne Items sieht er aus wie immer (auch ohne die gespeicherten Sachen). */
export function SumiDeko({ size = 30, equipped, listen, expression, follow }: { size?: number; equipped?: Shop['equipped']; listen?: boolean; expression?: Expression; follow?: boolean }) {
  const ids = dekoIds(equipped);
  if (!ids.length) return <Mascot size={size} listen={listen} expression={expression} follow={follow} plain />;
  return (
    <span className="relative inline-block align-middle shrink-0" style={{ width: size, height: (size * 54) / 52 }}>
      <Mascot size={size} listen={listen} expression={expression} follow={follow} plain />
      <DekoOverlay ids={ids} size={size} />
    </span>
  );
}

/** Sumi mit genau diesem Item (für den Shop). */
export function ItemBild({ id, size = 56 }: { id: string; size?: number }) {
  const it = itemById(id);
  return it ? <SumiDeko size={size} equipped={{ [it.slot]: id }} /> : null;
}
