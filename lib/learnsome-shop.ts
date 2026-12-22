// LearnSum: Tagesziel und Sumi-Shop (Beta). Gemeinsam für Browser und Server.
// Währung: Sums (goldene Münze mit Σ). Es gibt sie für Lernzeit im Feed (nicht für richtige Antworten):
// eine aktive Minute = ein Sum. Dazu vergibt der Lehrer Sums für Stunden, Tests und Ähnliches.

export type Goal = { type: 'off' | 'cards' | 'minutes'; n: number };
export type LsCfg = { beta: boolean; goal: Goal };
export type Award = { n: number; why: string; at: number };
/** bonus: vom Lehrer vergebene Sums (Stunde, Test …), awards: Protokoll dazu */
export type Shop = { owned: string[]; equipped: Partial<Record<Slot, string>>; spent: number; bonus: number; awards: Award[] };
export type Slot = 'kopf' | 'hals' | 'extra';

export const DEFAULT_CFG: LsCfg = { beta: false, goal: { type: 'off', n: 0 } };
export const EMPTY_SHOP: Shop = { owned: [], equipped: {}, spent: 0, bonus: 0, awards: [] };
export const SEC_PER_STAR = 60;

export type ShopItem = { id: string; name: string; price: number; slot: Slot; note: string };
/** Erst einmal nur Weihnachtssachen. */
export const ITEMS: ShopItem[] = [
  { id: 'muetze', name: 'Weihnachtsmütze', price: 10, slot: 'kopf', note: 'Der Klassiker' },
  { id: 'elf', name: 'Elfenmütze', price: 15, slot: 'kopf', note: 'Grün mit Glöckchen' },
  { id: 'geweih', name: 'Rentiergeweih', price: 20, slot: 'kopf', note: 'Für schnelle Lerner' },
  { id: 'schal', name: 'Strickschal', price: 8, slot: 'hals', note: 'Rot-weiß gestreift' },
  { id: 'flocke', name: 'Schneeflocke', price: 4, slot: 'extra', note: 'Schwebt neben Sumi' },
];
export const itemById = (id: string) => ITEMS.find((i) => i.id === id);

/** Kontostand in Sums */
export const sums = (totalSec: number, shop: Shop) => Math.max(0, Math.floor(totalSec / SEC_PER_STAR) + shop.bonus - shop.spent);

export function cleanCfg(v: unknown): LsCfg {
  const o = (v && typeof v === 'object' ? v : {}) as Partial<LsCfg>;
  const g = (o.goal && typeof o.goal === 'object' ? o.goal : {}) as Partial<Goal>;
  const type = g.type === 'cards' || g.type === 'minutes' ? g.type : 'off';
  const n = Number.isFinite(Number(g.n)) ? Math.max(0, Math.min(500, Math.round(Number(g.n)))) : 0;
  return { beta: o.beta === true, goal: { type: n > 0 ? type : 'off', n: type === 'off' ? 0 : n } };
}

export function cleanShop(v: unknown): Shop {
  const o = (v && typeof v === 'object' ? v : {}) as Partial<Shop>;
  const owned = Array.isArray(o.owned) ? o.owned.filter((x): x is string => typeof x === 'string' && !!itemById(x)) : [];
  const equipped: Shop['equipped'] = {};
  for (const [k, id] of Object.entries(o.equipped ?? {})) {
    const it = typeof id === 'string' ? itemById(id) : undefined;
    if (it && it.slot === k && owned.includes(id as string)) equipped[k as Slot] = it.id;
  }
  const awards = Array.isArray(o.awards)
    ? o.awards.filter((a) => a && Number.isFinite(Number(a.n))).map((a) => ({ n: Math.round(Number(a.n)), why: String(a.why ?? '').slice(0, 120), at: Number(a.at) || 0 })).slice(-50)
    : [];
  return { owned, equipped, spent: Math.max(0, Math.round(Number(o.spent) || 0)), bonus: Math.round(Number(o.bonus) || 0), awards };
}

/** Wie weit ist das Tagesziel? cards: Bewertungen heute, sec: Lernzeit heute. */
export function goalProgress(goal: Goal, cardsToday: number, secToday: number) {
  if (goal.type === 'off' || !goal.n) return null;
  const have = goal.type === 'cards' ? cardsToday : Math.floor(secToday / 60);
  return { have: Math.min(have, goal.n), need: goal.n, done: have >= goal.n, unit: goal.type === 'cards' ? 'Karten' : 'Min' };
}
