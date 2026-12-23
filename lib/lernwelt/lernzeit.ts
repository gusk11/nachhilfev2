// Sums für Lernzeit: gilt für Pfade, Übungen und Karten gemeinsam.
export const TAKT_S = 30; // der Browser meldet alle 30 s aktive Zeit
export const SEK_PRO_SUM = 120; // 2 Minuten aktives Lernen = 1 Sum
export const MAX_SUMS_TAG = 30; // höchstens 30 Sums am Tag (= 60 Minuten)
export const sumsFuer = (sekunden: number) => Math.min(Math.floor(sekunden / SEK_PRO_SUM), MAX_SUMS_TAG);
