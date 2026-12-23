'use client';

import { useEffect, useState } from 'react';
import type { Shop } from './learnsome-shop';

// Was Sumi gerade trägt (aus dem Shop des angemeldeten Schülers). Liegt im Browser, damit jeder Sumi auf jeder Seite
// sofort richtig angezogen ist, ohne selbst den Shop zu laden. Beim Abmelden und für Lehrer wird es geleert.

export type Deko = Shop['equipped'];
const KEY = 'sumi-deko';
const EVENT = 'sumi-deko';

export function getDeko(): Deko | null {
  try {
    const d = JSON.parse(localStorage.getItem(KEY) ?? 'null');
    return d && typeof d === 'object' && Object.keys(d).length ? (d as Deko) : null;
  } catch {
    return null;
  }
}

export function setDeko(d: Deko | null | undefined) {
  try {
    const leer = !d || !Object.keys(d).length;
    const neu = leer ? null : JSON.stringify(d);
    if (localStorage.getItem(KEY) === neu) return;
    if (neu === null) localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, neu);
  } catch {}
  window.dispatchEvent(new Event(EVENT));
}

/** Aktuelle Sachen; aktualisiert sich, wenn im Shop umgezogen wird (auch in anderen Tabs). */
export function useDeko(aktiv = true): Deko | null {
  const [d, setD] = useState<Deko | null>(null);
  useEffect(() => {
    if (!aktiv) return;
    const lies = () => setD(getDeko());
    const t = setTimeout(lies, 0);
    const onStorage = (e: StorageEvent) => e.key === KEY && lies();
    window.addEventListener(EVENT, lies);
    window.addEventListener('storage', onStorage);
    return () => {
      clearTimeout(t);
      window.removeEventListener(EVENT, lies);
      window.removeEventListener('storage', onStorage);
    };
  }, [aktiv]);
  return aktiv ? d : null;
}
