import type { Uebung } from './typen';
import { UEBUNGEN_M1 } from './m1';
import { UEBUNGEN_C5 } from './c5';
import { UEBUNGEN_CH9_1 } from './ch9-1';
import { UEBUNGEN_C7 } from './c7';
import { UEBUNGEN_M6 } from './m6';

export const UEBUNGEN: Uebung[] = [...UEBUNGEN_M1, ...UEBUNGEN_C5, ...UEBUNGEN_CH9_1, ...UEBUNGEN_C7, ...UEBUNGEN_M6];
export const uebung = (id: string) => UEBUNGEN.find((u) => u.id === id);
