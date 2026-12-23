import type { Aufgabe, Bild } from '@/app/components/lernpfad/Aufgaben';
import { inhaltFuer } from '@/lib/lernwelt/inhalte';
import { UEBUNGEN } from '@/lib/lernwelt/uebungen';

export type Eintrag = { key: string; nr: string; ort: string; text: string; anim?: string; aufgabe?: Aufgabe; bilder?: Bild[] };
export type Gruppe = { key: string; titel: string; eintraege: Eintrag[] };

/** Diese Aufgabenarten bestehen selbst aus einem Bild zum Anfassen */
const ZUM_ANFASSEN = ['entdecken', 'anpassen', 'graphwahl', 'tippen', 'sekante', 'tangente'];
const bilder = (a: Aufgabe): Bild[] => [
  ...('grafik' in a && a.grafik ? [a.grafik] : []),
  ...('nachher' in a && a.nachher ? [a.nachher] : []),
];

/** Alle Animationen und Bilder eines Pfads, je Station in der Reihenfolge der Karten. Nummer 3.2 = Station 3, zweite Grafik. */
export function sammeln(id: string): Gruppe[] {
  const gruppen: Gruppe[] = (inhaltFuer(id, 'LK') ?? []).map((s, i) => {
    const eintraege: Eintrag[] = [];
    s.aufgaben.forEach((a, k) => {
      const e = { key: `${s.id}:${k + 1}`, nr: `${i + 1}.${eintraege.length + 1}`, ort: `Karte ${k + 1}${a.lk || s.lk ? ' (LK)' : ''}`, text: 'frage' in a ? a.frage : a.titel };
      if (a.typ === 'animation') eintraege.push({ ...e, anim: a.anim });
      else if (ZUM_ANFASSEN.includes(a.typ)) eintraege.push({ ...e, aufgabe: a });
      else if (bilder(a).length) eintraege.push({ ...e, bilder: bilder(a) });
    });
    return { key: s.id, titel: `Station ${i + 1}: ${s.titel}`, eintraege };
  });
  const ueben = UEBUNGEN.filter((u) => u.pfad === id && u.grafik).map((u, i): Eintrag => ({ key: `ueben:${u.id}`, nr: `Ü.${i + 1}`, ort: 'Prüfungsaufgabe', text: u.titel, bilder: [u.grafik!] }));
  return ueben.length ? [...gruppen, { key: 'ueben', titel: 'Üben', eintraege: ueben }] : gruppen;
}
