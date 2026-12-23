'use client';

import { useEffect, useState } from 'react';
import { dekoIds, platzierung } from '@/app/components/DekoArt';
import { useDeko, type Deko } from './sumi-deko';

// Globaler Sumi-Skin als Bild: für Stellen, die kein <Mascot> einbetten können (z. B. den Fokus-Timer).
// Grundlage ist ein Sumi-Bild im 52 × 54-Rahmen; darüber kommen dieselben Shop-Sachen an derselben Stelle wie überall.
// Um Sumi bleibt Rand (RAND Einheiten), damit Hüte und Flügel nicht abgeschnitten werden. Sumi sitzt unten mittig.

export const SKIN_RAHMEN = { breite: 52 + 2 * 14, hoehe: 54 + 13 + 13 }; // 80 × 80
const LINKS = 14;
const OBEN = 13;

const laden = (src: string) =>
  new Promise<HTMLImageElement>((ok, fehler) => {
    const i = new Image();
    i.onload = () => ok(i);
    i.onerror = fehler;
    i.src = src;
  });

export async function sumiSkinBild(basis: string, deko: Deko | null, px = 320): Promise<string> {
  const k = px / SKIN_RAHMEN.breite;
  const c = document.createElement('canvas');
  c.width = px;
  c.height = Math.round(SKIN_RAHMEN.hoehe * k);
  const ctx = c.getContext('2d')!;
  ctx.scale(k, k);
  ctx.translate(LINKS, OBEN);
  ctx.drawImage(await laden(basis), 0, 0, 52, 54);
  for (const id of dekoIds(deko)) {
    const p = platzierung(id);
    if (!p) continue;
    try {
      const bild = await laden(p.src);
      ctx.save();
      ctx.translate(p.tx, p.ty);
      ctx.rotate((p.angle * Math.PI) / 180);
      ctx.drawImage(bild, p.x, p.y, p.w, p.h);
      ctx.restore();
    } catch {}
  }
  return c.toDataURL('image/png');
}

/** Sumi-Bilder mit dem aktuellen Skin; aktualisiert sich beim Umziehen. null, solange sie entstehen. */
export function useSumiSkinBilder<K extends string>(basen: Record<K, string>): Record<K, string> | null {
  const deko = useDeko();
  const [bilder, setBilder] = useState<Record<K, string> | null>(null);
  const schluessel = JSON.stringify(basen);
  useEffect(() => {
    let aktiv = true;
    const b = JSON.parse(schluessel) as Record<K, string>;
    Promise.all(Object.entries<string>(b).map(async ([n, src]) => [n, await sumiSkinBild(src, deko)] as const))
      .then((e) => aktiv && setBilder(Object.fromEntries(e) as Record<K, string>))
      .catch(() => {});
    return () => {
      aktiv = false;
    };
  }, [schluessel, deko]);
  return bilder;
}
