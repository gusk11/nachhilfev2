import type { Karte } from './typen';
import { KARTEN_M1 } from './m1';

export const KARTEN: Karte[] = [...KARTEN_M1];
export const karte = (id: string) => KARTEN.find((k) => k.id === id);
