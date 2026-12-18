import fs from 'fs';
import path from 'path';

export type Item =
  | { type: 'note'; kicker?: string; title: string; body: string }
  | { type: 'mc'; key?: string; step?: string; q: string; options: string[]; answer: number; explain?: string }
  | { type: 'card'; key?: string; step?: string; front: string; back: string };
export type Deck = { id: string; title: string; subject?: string; date?: string; items: Item[] };

/** Karten zu einem Lernpfad der Lernreise: content/learnsome/_pfade/<pfad>.json (step = Stationstitel) */
export function readPathDeck(pathKey: string): Omit<Deck, 'id'> | null {
  if (!/^[a-z0-9_-]{1,40}$/.test(pathKey)) return null;
  try {
    const j = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'content', 'learnsome', '_pfade', `${pathKey}.json`), 'utf8'));
    return Array.isArray(j.items) ? { title: j.title ?? pathKey, subject: j.subject, items: j.items } : null;
  } catch {
    return null;
  }
}

export function slugOf(name: string) {
  return name
    .toLowerCase()
    .replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss')
    .replace(/[^a-z0-9]+/g, '');
}

// Schreibvarianten von Namen auf den Ordnernamen abbilden
const ALIAS: Record<string, string> = { tilmann: 'tilman', tillmann: 'tilman', tillman: 'tilman' };

export function readDecks(name: string): Deck[] {
  const raw = slugOf(name);
  const slug = ALIAS[raw] ?? raw;
  if (!slug) return [];
  const dir = path.join(process.cwd(), 'content', 'learnsome', slug);
  let files: string[] = [];
  try {
    files = fs.readdirSync(dir).filter((f) => f.endsWith('.json'));
  } catch {
    return [];
  }
  const decks: Deck[] = [];
  for (const f of files) {
    try {
      const j = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
      if (Array.isArray(j.items)) decks.push({ id: f.replace(/\.json$/, ''), title: j.title ?? f, subject: j.subject, date: j.date, items: j.items });
    } catch {
      /* kaputte Datei überspringen */
    }
  }
  return decks.sort((a, b) => (b.date ?? '').localeCompare(a.date ?? ''));
}
