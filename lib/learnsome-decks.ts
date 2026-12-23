import { readDecks, readPathDeck, type Deck } from './learnsome';
import { attendedLessons, stationResultsMany, within } from './lernreise-db';
import { itemKey } from './srs';

/**
 * Alle Decks eines Schülers: eigene Decks aus content/learnsome/<name>/ plus die Karten
 * jedes Lernpfads, dessen Stunde er besucht hat. `weak` sind Karten von Stationen, die in
 * einer Stunde nicht im ersten Versuch gelöst wurden: Die holt „Heute“ zuerst.
 */
export async function decksForStudent(studentId: number, name: string): Promise<{ decks: Deck[]; weak: string[] }> {
  const own = readDecks(name);
  // Hängt die Datenbank, kommen wenigstens die eigenen Decks; die Pfad-Decks folgen beim nächsten Laden
  const lessons = await within(attendedLessons(studentId), 5000, []);
  const byPath = new Map<string, { date: number; weakSteps: Set<string> }>();
  const pfade = lessons.filter((l) => l.path !== 'tafel');
  // eine Abfrage für alle Stunden statt einer pro Stunde
  const all = await within(stationResultsMany(pfade.map((l) => l.room)), 4000, {} as Record<string, Record<string, number>>);
  for (const l of pfade) {
    const res = all[l.room] ?? {};
    const e = byPath.get(l.path) ?? { date: l.createdAt, weakSteps: new Set<string>() };
    for (const [title, pts] of Object.entries(res)) if (pts === 0) e.weakSteps.add(title);
    byPath.set(l.path, e);
  }
  const pathDecks: Deck[] = [];
  const weak: string[] = [];
  for (const [p, e] of byPath) {
    const d = readPathDeck(p);
    if (!d) continue;
    const deck: Deck = { ...d, id: `pfad-${p}`, date: new Date(e.date).toISOString().slice(0, 10) };
    pathDecks.push(deck);
    for (const it of deck.items) if (it.type !== 'note' && it.step && e.weakSteps.has(it.step)) weak.push(itemKey(deck.id, it)!);
  }
  const decks = [...own, ...pathDecks].sort((a, b) => (b.date ?? '').localeCompare(a.date ?? ''));
  return { decks, weak };
}
