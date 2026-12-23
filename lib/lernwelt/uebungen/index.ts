import type { Uebung } from './typen';
import { UEBUNGEN_M1 } from './m1';
import { UEBUNGEN_C5 } from './c5';

export const UEBUNGEN: Uebung[] = [...UEBUNGEN_M1, ...UEBUNGEN_C5];
export const uebung = (id: string) => UEBUNGEN.find((u) => u.id === id);
