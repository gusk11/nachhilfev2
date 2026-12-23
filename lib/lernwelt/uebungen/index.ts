import type { Uebung } from './typen';
import { UEBUNGEN_M1 } from './m1';

export const UEBUNGEN: Uebung[] = [...UEBUNGEN_M1];
export const uebung = (id: string) => UEBUNGEN.find((u) => u.id === id);
