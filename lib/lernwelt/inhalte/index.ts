import type { Station } from '@/lib/lernpfade/typen';
import { M1 } from './m1-differential';
import { C5 } from './c5-saeuren-basen';
import { CH9_1 } from './ch9-1-loesungen';

// Inhalte der Pfade (nur im Browser verwenden: enthält Funktionen und Graph-Farben).
export const INHALTE: Record<string, Station[]> = { m1: M1, c5: C5, 'ch9-1': CH9_1 };

/** Stationen und Aufgaben für einen Kurs (lk-Teile nur im LK). */
export function inhaltFuer(pfad: string, kurs: 'GK' | 'LK'): Station[] | null {
  const st = INHALTE[pfad];
  if (!st) return null;
  return st.filter((s) => kurs === 'LK' || !s.lk).map((s) => ({ ...s, aufgaben: s.aufgaben.filter((a) => kurs === 'LK' || !a.lk) }));
}
