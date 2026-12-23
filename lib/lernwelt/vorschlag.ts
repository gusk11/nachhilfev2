import { PFADE } from './themen';
import type { Uebung } from './uebungen/typen';

/** Etwas, das gerade gemacht wurde: Station geschafft oder Aufgabe bewertet (0 nicht, 1 teilweise, 2 gelöst). */
export type Ereignis = { pfad: string; thema: string; zeit: number; bewertung?: number };
export type Vorschlag = { thema: string; grund: string };

/**
 * Welches Thema jetzt zum Üben passt: das zuletzt gemachte, zu dem noch Aufgaben offen sind,
 * sonst das nächste offene im zuletzt benutzten Pfad, sonst das erste mit einer leichten Aufgabe.
 */
export function themaVorschlag(uebungen: Uebung[], bewertung: Record<string, number>, ereignisse: Ereignis[]): Vorschlag | null {
  const offen = uebungen.filter((u) => bewertung[u.id] !== 2);
  const neueste = [...ereignisse].sort((a, b) => b.zeit - a.zeit);
  for (const e of neueste)
    if (offen.some((u) => u.pfad === e.pfad && u.thema === e.thema))
      return {
        thema: `${e.pfad}:${e.thema}`,
        grund: e.bewertung === undefined ? 'Diese Station hast du zuletzt geschafft. Jetzt sitzt es noch besser mit einer Aufgabe.' : e.bewertung === 2 ? 'Hier warst du zuletzt erfolgreich. Es warten noch Aufgaben.' : 'Hier waren zuletzt noch Punkte offen. Probier es noch einmal.',
      };
  for (const e of neueste) {
    const u = offen.find((x) => x.pfad === e.pfad);
    if (u) return { thema: `${u.pfad}:${u.thema}`, grund: 'Das passt zu dem Pfad, in dem du gerade lernst.' };
  }
  const u = offen.find((x) => x.stufe === 1) ?? offen[0];
  return u ? { thema: `${u.pfad}:${u.thema}`, grund: 'Ein guter Einstieg mit einer leichten Aufgabe.' } : null;
}

/** In der Reihenfolge der Pfade und Stationen, leichte zuerst */
export function sortiert(uebungen: Uebung[]) {
  const platz = (u: Uebung) => {
    const p = PFADE.findIndex((x) => x.id === u.pfad);
    return p * 1000 + PFADE[p].stationen.findIndex((x) => x.id === u.thema) * 10 + u.stufe;
  };
  return [...uebungen].sort((a, b) => platz(a) - platz(b));
}

/** Nach dieser Aufgabe: die nächste offene zum selben Thema, sonst im selben Pfad. `liste` ist sortiert. */
export function naechsteUebung(liste: Uebung[], bewertung: Record<string, number>, u: Uebung): Uebung | undefined {
  const i = liste.findIndex((x) => x.id === u.id);
  const offen = [...liste.slice(i + 1), ...liste.slice(0, i)].filter((x) => x.pfad === u.pfad && bewertung[x.id] !== 2);
  return offen.find((x) => x.thema === u.thema) ?? offen[0];
}
