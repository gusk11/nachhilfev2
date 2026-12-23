import type { Lernpfad } from '../typen';
import { K1 } from './k1-funktionen';

// Analysis fürs Abitur. Aufbau jeder Station: erklären (Merke/Entdecken) → leichte Aufgaben → schwerere → kombinieren.
// Vorerst nur Kapitel 1 als Beispiel zum Testen.
export const ANALYSIS_ABI: Lernpfad = {
  id: 'analysis-abi',
  fach: 'Mathe · Abitur',
  titel: 'Analysis',
  ziel: 'Fit fürs Abi',
  stationen: [...K1],
};
