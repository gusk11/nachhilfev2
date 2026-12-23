import type { GraphBild } from '@/app/components/lernpfad/Aufgaben';

export type Schritt = { titel: string; text: string };
export type Teil = { frage: string; schritte: Schritt[]; ergebnis: string; /** wofür es je einen Punkt (BE) gibt, zum Abhaken nach dem Lösen */ punkte?: string[] };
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
  /** M 1, M 2 …: Text oder Tabelle (erste Zeile und Spalte sind Köpfe) */
  material?: { titel: string; text?: string; tabelle?: string[][] }[];
  teile: Teil[];
};
