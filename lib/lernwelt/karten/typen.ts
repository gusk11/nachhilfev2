import type { Darstellung, GraphBild } from '@/app/components/lernpfad/Aufgaben';

/** Bilder einer Karte: alles, was reine Daten sind (Karten gehen als JSON durch die API, Graphen enthalten Funktionen). */
export type KartenBild = Exclude<Darstellung, GraphBild>;
export type Karte = { id: string; pfad: string; station: string; vorne: string; hinten: string; lk?: boolean; bild?: KartenBild[]; bildHinten?: KartenBild[] };
