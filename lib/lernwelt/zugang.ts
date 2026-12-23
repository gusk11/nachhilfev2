import type { Spieler } from './auth';
import { pfadDef, type Fach } from './themen';

/** Kurs des Spielers für das Fach dieses Pfads (oder undefined, wenn er das Fach nicht hat). */
export function kursFuer(s: Spieler, pfad: string) {
  const def = pfadDef(pfad);
  return def ? s.faecher[def.fach as Fach] : undefined;
}

/** Darf der Spieler diesen Inhalt sehen? (Fach gewählt, LK-Inhalt nur im LK) */
export function sichtbar(s: Spieler, x: { pfad: string; lk?: boolean }) {
  const k = kursFuer(s, x.pfad);
  return !!k && (k === 'LK' || !x.lk);
}
