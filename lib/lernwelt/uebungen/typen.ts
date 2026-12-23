import type { GraphBild } from '@/app/components/lernpfad/Aufgaben';

export type Schritt = { titel: string; text: string };
export type Teil = { frage: string; schritte: Schritt[]; ergebnis: string };
export type Uebung = {
  id: string;
  pfad: string;
  /** Station (Thema) im Pfad */
  thema: string;
  hilfsmittel: 'ohne' | 'mit';
  stufe: 1 | 2 | 3;
  /** nur Leistungskurs */
  lk?: boolean;
  titel: string;
  text: string;
  grafik?: GraphBild;
  teile: Teil[];
};
