// Wiederholplan für LearnSum: reines FSRS wie in Next Level Cards (ts-fsrs, keine Lernschritte,
// Ziel-Retention 90 %, Tageswechsel 04:00). Läuft im Browser (Vorschau, Sitzung) und auf dem Server
// (verbindliche Berechnung beim Speichern einer Bewertung).
import { fsrs, generatorParameters, createEmptyCard, Rating, type Card } from 'ts-fsrs';
import type { Deck, Item } from './learnsome';

export const RETENTION = 0.9;
export const NEW_PER_DAY = 15; // neue Karten pro Tag in „Heute"
export const ROLLOVER_H = 4;
const DAY = 86400e3;

const algo = fsrs(
  generatorParameters({ request_retention: RETENTION, enable_fuzz: true, enable_short_term: false, learning_steps: [], relearning_steps: [] }),
);

/** Gespeicherter Stand einer Karte (JSON-tauglich, Zeiten in ms). */
export type CardState = {
  due: number;
  stability: number;
  difficulty: number;
  elapsed_days: number;
  scheduled_days: number;
  reps: number;
  lapses: number;
  state: number;
  last_review: number | null;
  first: number; // erste Bewertung überhaupt (für das Tageslimit neuer Karten)
};
export type Grade = 1 | 2 | 3 | 4; // wie Anki: Nochmal (1), Schwer (2), Gut (3), Leicht (4)
const RATING = { 1: Rating.Again, 2: Rating.Hard, 3: Rating.Good, 4: Rating.Easy } as const;
export const GRADES: Grade[] = [1, 2, 3, 4];
export const isGrade = (v: unknown): v is Grade => v === 1 || v === 2 || v === 3 || v === 4;

const toFsrs = (s: CardState): Card =>
  ({
    due: new Date(s.due),
    stability: s.stability,
    difficulty: s.difficulty,
    elapsed_days: s.elapsed_days,
    scheduled_days: s.scheduled_days,
    reps: s.reps,
    lapses: s.lapses,
    learning_steps: 0,
    state: s.state,
    last_review: s.last_review ? new Date(s.last_review) : undefined,
  }) as Card;

const fromFsrs = (c: Card, first: number): CardState => ({
  due: c.due.getTime(),
  stability: c.stability,
  difficulty: c.difficulty,
  elapsed_days: c.elapsed_days,
  scheduled_days: c.scheduled_days,
  reps: c.reps,
  lapses: c.lapses,
  state: c.state,
  last_review: c.last_review ? c.last_review.getTime() : null,
  first,
});

/** Bewertung verbuchen. „Nochmal" bleibt sofort fällig und kommt in derselben Sitzung wieder. */
export function review(old: CardState | null | undefined, grade: Grade, now = Date.now()): CardState {
  const base = old ? toFsrs(old) : createEmptyCard(new Date(now));
  const next = fromFsrs(algo.next(base, new Date(now), RATING[grade]).card, old?.first ?? now);
  if (grade === 1) next.due = now;
  return next;
}

/** Intervall-Vorschau für die vier Knöpfe, z. B. { 1: 'gleich', 2: '1 Tag', 3: '3 Tagen', 4: '8 Tagen' } */
export function previews(old: CardState | null | undefined, now = Date.now()): Record<Grade, string> {
  const at = (g: Grade) => fmtInterval(review(old, g, now).due - now);
  return { 1: 'gleich', 2: at(2), 3: at(3), 4: at(4) };
}

export function fmtInterval(ms: number) {
  const d = ms / DAY;
  if (d < 1) return `${Math.max(1, Math.round(ms / 3600e3))} Std`;
  if (d < 30) return `${Math.round(d)} ${Math.round(d) === 1 ? 'Tag' : 'Tagen'}`; // steht immer nach „in“
  if (d < 365) return `${Math.round(d / 30)} Mon`;
  return `${(d / 365).toFixed(1).replace('.', ',')} J`;
}

/** Wahrscheinlichkeit, dass die Karte gerade noch gewusst wird (0–1). */
export function recall(s: CardState | undefined, now = Date.now()) {
  if (!s || !s.last_review) return 0;
  return algo.get_retrievability(toFsrs(s), new Date(now), false);
}

// ---- Tage (Wechsel um 04:00 Ortszeit, wie Anki) -------------------------------
const pad = (n: number) => String(n).padStart(2, '0');
export function dayKey(t: number) {
  const x = new Date(t - ROLLOVER_H * 3600e3);
  return `${x.getFullYear()}-${pad(x.getMonth() + 1)}-${pad(x.getDate())}`;
}
export function dayEnd(now = Date.now()) {
  const x = new Date(now);
  x.setHours(ROLLOVER_H, 0, 0, 0);
  if (x.getTime() <= now) x.setDate(x.getDate() + 1);
  return x.getTime();
}

/** Tage in Folge mit mindestens einer Wiederholung (heute zählt, wenn schon gelernt; sonst ab gestern). */
export function streak(reviewTimes: number[], now = Date.now()) {
  const days = new Set(reviewTimes.map(dayKey));
  let t = now;
  if (!days.has(dayKey(t))) t -= DAY;
  let n = 0;
  while (days.has(dayKey(t))) {
    n++;
    t -= DAY;
  }
  return n;
}

// ---- Karten aus den Decks ------------------------------------------------------
export type ReviewItem = { key: string; deckId: string; deckTitle: string; item: Extract<Item, { type: 'card' | 'mc' }> };

/** Stabile Kurz-ID aus dem Inhalt (FNV-1a), falls im JSON kein `key` steht. */
function hash(s: string) {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(36);
}

export const KEY_RE = /^[a-zA-Z0-9_-]{1,60}\/[a-zA-Z0-9_-]{1,60}$/;

/** Schlüssel einer Karte: `<deck>/<key>`. Merk-Karten (note) werden nicht wiederholt. */
export function itemKey(deckId: string, it: Item): string | null {
  if (it.type === 'note') return null;
  const own = it.key && /^[a-zA-Z0-9_-]{1,60}$/.test(it.key) ? it.key : null;
  return `${deckId}/${own ?? 'h' + hash(it.type === 'card' ? it.front : it.q)}`;
}

/** Alle wiederholbaren Karten, neueste Decks zuerst, innerhalb eines Decks in Reihenfolge. */
export function reviewItems(decks: Deck[]): ReviewItem[] {
  const out: ReviewItem[] = [];
  const seen = new Set<string>();
  for (const d of decks)
    for (const it of d.items) {
      const key = itemKey(d.id, it);
      if (!key || seen.has(key) || it.type === 'note') continue;
      seen.add(key);
      out.push({ key, deckId: d.id, deckTitle: d.title, item: it });
    }
  return out;
}

/**
 * Was heute dran ist: zuerst neue Karten von Stationen, die in der Stunde nicht saßen (`weak`,
 * ohne Tageslimit), dann fällige Karten (älteste zuerst), dann weitere neue bis zum Tageslimit.
 */
export function todayPlan(items: ReviewItem[], states: Record<string, CardState>, now = Date.now(), weak: string[] = []) {
  const end = dayEnd(now);
  const today = dayKey(now);
  const weakSet = new Set(weak);
  const due = items.filter((i) => states[i.key] && states[i.key].due < end).sort((a, b) => states[a.key].due - states[b.key].due);
  const lesson = items.filter((i) => !states[i.key] && weakSet.has(i.key));
  const newToday = Object.values(states).filter((s) => dayKey(s.first) === today).length;
  const fresh = items.filter((i) => !states[i.key] && !weakSet.has(i.key)).slice(0, Math.max(0, NEW_PER_DAY - newToday));
  return { due, lesson, fresh, queue: [...lesson, ...due, ...fresh] };
}
