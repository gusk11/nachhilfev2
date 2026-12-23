import type { Karte } from './typen';
import { KARTEN_M1 } from './m1';
import { KARTEN_C5 } from './c5';

export const KARTEN: Karte[] = [...KARTEN_M1, ...KARTEN_C5];
export const karte = (id: string) => KARTEN.find((k) => k.id === id);
