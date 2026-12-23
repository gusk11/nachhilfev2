import type { Karte } from './typen';
import { KARTEN_M1 } from './m1';
import { KARTEN_C5 } from './c5';
import { KARTEN_CH9_1 } from './ch9-1';
import { KARTEN_C7 } from './c7';
import { KARTEN_M6 } from './m6';

export const KARTEN: Karte[] = [...KARTEN_M1, ...KARTEN_C5, ...KARTEN_CH9_1, ...KARTEN_C7, ...KARTEN_M6];
export const karte = (id: string) => KARTEN.find((k) => k.id === id);
