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

export type Rarity = 'g' | 's' | 'e' | 'l';
export const RARITY: Record<Rarity, { name: string; price: number; color: string; frame: string }> = {
  g: { name: 'Gewöhnlich', price: 10, color: '#8f98a4', frame: 'gewoehnlich' },
  s: { name: 'Selten', price: 20, color: '#2f74d0', frame: 'selten' },
  e: { name: 'Episch', price: 35, color: '#7b4fc9', frame: 'episch' },
  l: { name: 'Legendär', price: 60, color: '#d9a21f', frame: 'legendaer' },
};

/** Platzierung aus dem Sumi48-Editor: x, y, Breite, Winkel, Ankerpunkt ax/ay, Seitenverhältnis (h/w), in den Koordinaten von Sumi.svg */
export type Place = [x: number, y: number, w: number, angle: number, ax: number, ay: number, ratio: number];
export type ShopItem = { id: string; name: string; rarity: Rarity; slot: Slot; price: number; place: Place; lehrer?: boolean };

/** Die 48 Items (Bilder in public/learnsum/items/<id>.webp). lehrer: nur als Geschenk vom Lehrer, nicht im Shop und nicht in Kisten. */
const RAW: [string, string, Rarity, Slot, Place, true?][] = [
  ['bauhelm', 'Bauhelm', 's', 'kopf', [267, 88, 128, 5, 0.5, 1, 0.7371]],
  ['papierboot', 'Papierboot', 'g', 'kopf', [224, 93, 104, -3, 0.5, 1, 0.8288]],
  ['fliege-rot', 'Fliege Rot', 'g', 'hals', [217, 213, 57, 0, 0.5, 0.5, 0.6011]],
  ['fliege-goldpunkte', 'Fliege Goldpunkte', 's', 'hals', [217, 213, 57, 0, 0.5, 0.5, 0.6034]],
  ['muetze', 'Weihnachtsmütze', 's', 'kopf', [267, 93, 152, 11, 0.4, 1, 0.6908]],
  ['wollmuetze', 'Wollmütze', 'g', 'kopf', [267, 88, 112, 5, 0.5, 1, 0.9852]],
  ['heiligenschein', 'Heiligenschein', 'l', 'kopf', [224, 71, 148, 0, 0.5, 1, 0.4108]],
  ['schal', 'Strickschal', 'g', 'hals', [224, 209, 72, -6, 0.5, 0.24, 0.7771]],
  ['newtons-apfel', 'Newtons Apfel', 'l', 'kopf', [224, 93, 69, -3, 0.5, 1, 1.1755], true],
  ['birne', 'Birne', 'g', 'kopf', [224, 93, 62, -3, 0.5, 1, 1.3316]],
  ['kuerbis', 'Kürbis', 's', 'kopf', [224, 93, 90, -3, 0.5, 1, 1.021]],
  ['spiegelei', 'Spiegelei', 's', 'kopf', [224, 93, 84, -3, 0.5, 1, 0.9815]],
  ['krone', 'Krone', 'l', 'kopf', [267, 88, 116, 5, 0.5, 1, 0.778]],
  ['doktorhut', 'Doktorhut', 'l', 'kopf', [267, 88, 142, 5, 0.5, 0.89, 0.7149], true],
  ['flocke', 'Schneeflocke', 's', 'extra', [119, 87, 58, -8, 0.5, 0.6, 1.0822]],
  ['komet', 'Komet', 'e', 'extra', [119, 87, 108, -7, 0.16, 0.79, 0.7655]],
  ['elf', 'Elfenmütze', 's', 'kopf', [267, 88, 140, 5, 0.5, 1, 0.7468]],
  ['geweih', 'Rentiergeweih', 'e', 'kopf', [224, 90, 158, 0, 0.5, 1, 0.6552]],
  ['zauberhut', 'Zauberhut', 'e', 'kopf', [267, 88, 134, 5, 0.5, 1, 0.8546]],
  ['zylinder', 'Zylinder', 'e', 'kopf', [267, 88, 124, 5, 0.5, 1, 0.8114]],
  ['barett', 'Barett', 's', 'kopf', [267, 88, 122, 5, 0.5, 1, 0.6487]],
  ['strohhut', 'Strohhut', 's', 'kopf', [267, 88, 142, 5, 0.5, 1, 0.5704]],
  ['cowboyhut', 'Cowboyhut', 'e', 'kopf', [267, 88, 142, 5, 0.5, 1, 0.6241]],
  ['kochmuetze', 'Kochmütze', 's', 'kopf', [267, 88, 124, 5, 0.5, 1, 0.802]],
  ['kirschen', 'Kirschen', 'g', 'kopf', [224, 93, 70, -3, 0.5, 1, 1.0388]],
  ['erdbeere', 'Erdbeere', 'g', 'kopf', [224, 93, 57, -3, 0.5, 1, 1.2238]],
  ['orange', 'Orange', 'g', 'kopf', [224, 93, 65, -3, 0.5, 1, 1.25]],
  ['trauben', 'Trauben', 's', 'kopf', [224, 93, 58, -3, 0.5, 1, 1.1747]],
  ['wassermelone', 'Wassermelone', 's', 'kopf', [224, 93, 79, -3, 0.5, 1, 0.875]],
  ['zitrone', 'Zitrone', 'g', 'kopf', [224, 93, 73, -3, 0.5, 1, 0.8612]],
  ['ananas', 'Ananas', 's', 'kopf', [224, 93, 53, -3, 0.5, 1, 1.5714]],
  ['pfirsich', 'Pfirsich', 'g', 'kopf', [224, 93, 70, -3, 0.5, 1, 1.1125]],
  ['gaensebluemchen', 'Gänseblümchen', 'g', 'extra', [119, 87, 57, -8, 0.5, 0.6, 0.9941]],
  ['kleeblatt', 'Kleeblatt', 'g', 'extra', [119, 87, 54, -8, 0.5, 0.6, 1.09]],
  ['ahornblatt', 'Ahornblatt', 'g', 'extra', [119, 87, 60, -8, 0.5, 0.6, 1.0083]],
  ['sonnenblume', 'Sonnenblume', 's', 'extra', [119, 87, 58, -8, 0.5, 0.6, 1.0315]],
  ['fliegenpilz', 'Fliegenpilz', 's', 'kopf', [224, 93, 67, -3, 0.5, 1, 1.0243]],
  ['keimling', 'Keimling', 'g', 'kopf', [224, 93, 85, -3, 0.5, 1, 0.7329]],
  ['eichel', 'Eichel', 'g', 'extra', [119, 87, 49, -8, 0.5, 0.6, 1.3008]],
  ['gewitterwolke', 'Gewitterwolke', 's', 'extra', [119, 87, 69, -8, 0.5, 0.6, 0.9741]],
  ['badeente', 'Badeente', 'g', 'kopf', [224, 93, 76, -3, 0.5, 1, 0.9237]],
  ['papierflieger', 'Papierflieger', 'g', 'extra', [119, 87, 80, -8, 0.3, 0.75, 0.8489]],
  ['rakete', 'Rakete', 'e', 'extra', [119, 87, 68, -8, 0.3, 0.75, 1.0351]],
  ['mond', 'Mond', 's', 'extra', [119, 87, 54, -8, 0.5, 0.6, 1.1523]],
  ['buch', 'Buch', 's', 'kopf', [224, 93, 91, -3, 0.5, 1, 0.7575]],
  ['segelboot', 'Segelboot', 's', 'kopf', [224, 93, 86, -3, 0.5, 1, 0.9706]],
  ['stern', 'Stern', 's', 'extra', [119, 87, 56, -8, 0.5, 0.6, 0.9833]],
  ['kranich', 'Kranich', 'e', 'kopf', [224, 93, 86, -3, 0.5, 1, 0.7486]],
];
export const ITEMS: ShopItem[] = RAW.map(([id, name, rarity, slot, place, lehrer]) => ({ id, name, rarity, slot, place, price: RARITY[rarity].price, ...(lehrer ? { lehrer } : {}) }));
export const itemById = (id: string) => ITEMS.find((i) => i.id === id);

/** Kisten: zufälliges Item, das der Schüler noch nicht hat. odds in Prozent je Seltenheit. */
export type Box = { id: 'kiste' | 'schatz'; name: string; price: number; odds: Partial<Record<Rarity, number>>; note: string };
export const BOXES: Box[] = [
  { id: 'kiste', name: 'Einfache Kiste', price: 12, odds: { g: 70, s: 25, e: 5 }, note: 'Meist gewöhnlich, manchmal selten' },
  { id: 'schatz', name: 'Matheschatz', price: 35, odds: { s: 45, e: 40, l: 15 }, note: 'Selten, episch oder legendär' },
];
export const boxById = (id: string) => BOXES.find((b) => b.id === id);

/** Zieht ein Item aus der Kiste. Ist die gewürfelte Seltenheit schon komplett, kommt eine andere aus der Kiste dran, sonst eine beliebige. null: nichts mehr übrig. */
export function drawBox(box: Box, owned: string[], rnd: () => number = Math.random): ShopItem | null {
  const free = ITEMS.filter((i) => !i.lehrer && !owned.includes(i.id));
  if (!free.length) return null;
  const pick = (list: ShopItem[]) => list[Math.floor(rnd() * list.length)];
  const entries = Object.entries(box.odds) as [Rarity, number][];
  let roll = rnd() * entries.reduce((a, [, n]) => a + n, 0);
  let rar = entries[0][0];
  for (const [r, n] of entries) {
    if ((roll -= n) < 0) {
      rar = r;
      break;
    }
  }
  const same = free.filter((i) => i.rarity === rar);
  if (same.length) return pick(same);
  const inBox = free.filter((i) => box.odds[i.rarity]);
  return pick(inBox.length ? inBox : free);
}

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
