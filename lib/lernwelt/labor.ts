// Chemie hinter dem virtuellen Labor: Stoffe mit Gefahrenhinweisen, Ionennachweise, Zellspannung, Kalorimeter, Leitfähigkeit.
import { phTitration } from './chemie';

/* ---------- Stoffe ---------- */
export type Ghs = 'entzuendlich' | 'aetzend' | 'reizend' | 'umwelt';
export type Stoff = { name: string; formel: string; gehalt?: string; ghs: Ghs[]; signal?: 'Gefahr' | 'Achtung'; h: string[]; hinweis: string };

/** Einstufung für die angegebene Konzentration. Hersteller stufen teils anders ein: Im echten Labor gilt immer das Etikett. */
export const STOFFE = {
  naoh01: { name: 'Natronlauge', formel: 'NaOH', gehalt: '0,1 mol/l', ghs: ['aetzend'], signal: 'Achtung', h: ['H290 Kann gegenüber Metallen korrosiv sein.'], hinweis: 'Schon verdünnt gefährlich für die Augen. Brille auf.' },
  naoh1: { name: 'Natronlauge', formel: 'NaOH', gehalt: '1 mol/l', ghs: ['aetzend'], signal: 'Gefahr', h: ['H290 Kann gegenüber Metallen korrosiv sein.', 'H314 Verursacht schwere Verätzungen der Haut und schwere Augenschäden.'], hinweis: 'Spritzer sofort lange mit Wasser abspülen.' },
  hcl01: { name: 'Salzsäure', formel: 'HCl', gehalt: 'c unbekannt', ghs: ['aetzend'], signal: 'Achtung', h: ['H290 Kann gegenüber Metallen korrosiv sein.'], hinweis: 'Etwa 0,1 mol/l. Nicht in die Augen bringen.' },
  hcl1: { name: 'Salzsäure', formel: 'HCl', gehalt: '1 mol/l', ghs: ['aetzend'], signal: 'Achtung', h: ['H290 Kann gegenüber Metallen korrosiv sein.'], hinweis: 'Spritzer mit Wasser abspülen.' },
  essig: { name: 'Essigsäure', formel: 'CH₃COOH', gehalt: 'c unbekannt', ghs: [], h: [], hinweis: 'So verdünnt nicht eingestuft. Die Brille bleibt trotzdem auf.' },
  phph: { name: 'Phenolphthalein', formel: 'in Ethanol', gehalt: 'unter 1 %', ghs: ['entzuendlich', 'reizend'], signal: 'Gefahr', h: ['H225 Flüssigkeit und Dampf leicht entzündbar.', 'H319 Verursacht schwere Augenreizung.'], hinweis: 'Das Lösungsmittel brennt: keine Flamme in der Nähe.' },
  btb: { name: 'Bromthymolblau', formel: 'in Ethanol', gehalt: '0,1 %', ghs: ['entzuendlich'], signal: 'Achtung', h: ['H226 Flüssigkeit und Dampf entzündbar.'], hinweis: 'Keine Flamme in der Nähe.' },
  mo: { name: 'Methylorange', formel: 'in Wasser', gehalt: '0,1 %', ghs: [], h: [], hinweis: 'So verdünnt nicht eingestuft. Färbt Haut und Kleidung.' },
  hno3: { name: 'Salpetersäure', formel: 'HNO₃', gehalt: '1 mol/l', ghs: ['aetzend'], signal: 'Gefahr', h: ['H290 Kann gegenüber Metallen korrosiv sein.', 'H314 Verursacht schwere Verätzungen der Haut und schwere Augenschäden.'], hinweis: 'Spritzer sofort lange mit Wasser abspülen.' },
  agno3: { name: 'Silbernitrat', formel: 'AgNO₃', gehalt: '0,1 mol/l', ghs: ['aetzend', 'reizend', 'umwelt'], signal: 'Achtung', h: ['H290 Kann gegenüber Metallen korrosiv sein.', 'H315 Verursacht Hautreizungen.', 'H319 Verursacht schwere Augenreizung.', 'H410 Sehr giftig für Wasserorganismen mit langfristiger Wirkung.'], hinweis: 'Macht schwarze Flecken auf der Haut: Handschuhe an. Nie in den Abfluss.' },
  bacl2: { name: 'Bariumchlorid', formel: 'BaCl₂', gehalt: '0,1 mol/l', ghs: [], h: [], hinweis: 'So verdünnt meist nicht eingestuft. Das feste Salz ist giftig beim Verschlucken (H301): Hände waschen.' },
  nh3v: { name: 'Ammoniak, verdünnt', formel: 'NH₃', gehalt: '1 mol/l', ghs: ['reizend'], signal: 'Achtung', h: ['H315 Verursacht Hautreizungen.', 'H319 Verursacht schwere Augenreizung.'], hinweis: 'Riecht stechend. Nur mit der Hand zufächeln.' },
  nh3k: { name: 'Ammoniak, konzentriert', formel: 'NH₃', gehalt: '25 %', ghs: ['aetzend', 'reizend', 'umwelt'], signal: 'Gefahr', h: ['H290 Kann gegenüber Metallen korrosiv sein.', 'H314 Verursacht schwere Verätzungen der Haut und schwere Augenschäden.', 'H335 Kann die Atemwege reizen.', 'H410 Sehr giftig für Wasserorganismen mit langfristiger Wirkung.'], hinweis: 'Nur im Abzug öffnen.' },
  znso4: { name: 'Zinksulfat', formel: 'ZnSO₄', gehalt: '1 mol/l', ghs: ['aetzend', 'umwelt'], signal: 'Gefahr', h: ['H318 Verursacht schwere Augenschäden.', 'H411 Giftig für Wasserorganismen, mit langfristiger Wirkung.'], hinweis: 'Reste in den Schwermetallabfall.' },
  feso4: { name: 'Eisen(II)-sulfat', formel: 'FeSO₄', gehalt: '1 mol/l', ghs: ['reizend'], signal: 'Achtung', h: ['H315 Verursacht Hautreizungen.', 'H319 Verursacht schwere Augenreizung.'], hinweis: 'Frisch ansetzen, an der Luft wird es braun.' },
  cuso4: { name: 'Kupfersulfat', formel: 'CuSO₄', gehalt: '1 mol/l', ghs: ['aetzend', 'umwelt'], signal: 'Gefahr', h: ['H318 Verursacht schwere Augenschäden.', 'H410 Sehr giftig für Wasserorganismen mit langfristiger Wirkung.'], hinweis: 'Nie in den Abfluss.' },
  agno31: { name: 'Silbernitrat', formel: 'AgNO₃', gehalt: '1 mol/l', ghs: ['aetzend', 'umwelt'], signal: 'Gefahr', h: ['H290 Kann gegenüber Metallen korrosiv sein.', 'H314 Verursacht schwere Verätzungen der Haut und schwere Augenschäden.', 'H410 Sehr giftig für Wasserorganismen mit langfristiger Wirkung.'], hinweis: 'Handschuhe an. Nie in den Abfluss.' },
  cacl2: { name: 'Calciumchlorid, wasserfrei', formel: 'CaCl₂', ghs: ['reizend'], signal: 'Achtung', h: ['H319 Verursacht schwere Augenreizung.'], hinweis: 'Wird beim Lösen heiß: immer das Salz ins Wasser geben.' },
  nh4cl: { name: 'Ammoniumchlorid', formel: 'NH₄Cl', ghs: ['reizend'], signal: 'Achtung', h: ['H302 Gesundheitsschädlich bei Verschlucken.', 'H319 Verursacht schwere Augenreizung.'], hinweis: 'Nicht einatmen, Hände waschen.' },
} satisfies Record<string, Stoff>;
export type StoffId = keyof typeof STOFFE;
export const stoff = (id: StoffId): Stoff => STOFFE[id];

/* ---------- Titration ---------- */
export const PROBEN = {
  hcl: { stoff: 'hcl01' as StoffId, name: 'Salzsäure', pKs: null, indikatoren: ['bromthymolblau', 'phenolphthalein', 'methylorange'] },
  essig: { stoff: 'essig' as StoffId, name: 'Essigsäure', pKs: 4.76, indikatoren: ['phenolphthalein'] },
} as const;
export type ProbeId = keyof typeof PROBEN;

/** Leitfähigkeit in mS/cm aus den Ionenkonzentrationen (mol/l) und Grenzleitfähigkeiten bei 25 °C */
export function leitfaehigkeit(vb: number, { ca, va, cb, pKs }: { ca: number; va: number; cb: number; pKs: number | null }) {
  const h = 10 ** -phTitration(vb, { ca, va, cb, pKs }), oh = 1e-14 / h, V = va + vb;
  const na = (cb * vb) / V, rest = Math.max(0, h + na - oh); // Anion der Säure aus der Ladungsbilanz
  return 350 * h + 50 * na + 198 * oh + (pKs === null ? 76 : 41) * rest;
}

/* ---------- Ionennachweise ---------- */
export type Anion = 'Cl' | 'Br' | 'I' | 'SO4' | 'CO3' | 'NO3';
export type Salz = { id: string; formel: string; name: string; anion: Anion; ammonium?: boolean };
export const SALZE: Salz[] = [
  { id: 'nacl', formel: 'NaCl', name: 'Natriumchlorid', anion: 'Cl' },
  { id: 'nabr', formel: 'NaBr', name: 'Natriumbromid', anion: 'Br' },
  { id: 'ki', formel: 'KI', name: 'Kaliumiodid', anion: 'I' },
  { id: 'na2so4', formel: 'Na₂SO₄', name: 'Natriumsulfat', anion: 'SO4' },
  { id: 'na2co3', formel: 'Na₂CO₃', name: 'Natriumcarbonat', anion: 'CO3' },
  { id: 'nh4cl', formel: 'NH₄Cl', name: 'Ammoniumchlorid', anion: 'Cl', ammonium: true },
  { id: 'nh42so4', formel: '(NH₄)₂SO₄', name: 'Ammoniumsulfat', anion: 'SO4', ammonium: true },
];
export type Reagenz = 'hno3' | 'hcl1' | 'agno3' | 'bacl2' | 'nh3v' | 'nh3k' | 'naoh1';
export type Glas = { niederschlag: null | { farbe: string; name: string; flockig: string }; gas: null | 'CO2' | 'NH3' };

/** Zustand im Reagenzglas nach allen Zugaben (Reihenfolge zählt nur für das Gas: siehe `sprudelt`) */
export function reagiere(s: Salz, z: Reagenz[]): Glas {
  const hat = (r: Reagenz) => z.includes(r);
  const sauer = hat('hno3') || hat('hcl1');
  const carbonat = s.anion === 'CO3' && !sauer;
  const chlorid = s.anion === 'Cl' || hat('hcl1') || hat('bacl2');
  let n: Glas['niederschlag'] = null;
  if (hat('agno3')) {
    if (s.anion === 'I') n = { farbe: '#ecd955', name: 'Silberiodid', flockig: 'gelber' };
    else if (s.anion === 'Br' && !hat('nh3k')) n = { farbe: '#f3ecc4', name: 'Silberbromid', flockig: 'blassgelber' };
    else if (chlorid && !hat('nh3v') && !hat('nh3k')) n = { farbe: '#fbfbf8', name: 'Silberchlorid', flockig: 'weißer' };
    else if (carbonat && !hat('nh3v') && !hat('nh3k')) n = { farbe: '#f4efd6', name: 'Silbercarbonat', flockig: 'gelblich weißer' };
    else if (hat('naoh1') && !sauer && !hat('nh3v') && !hat('nh3k')) n = { farbe: '#6b4a33', name: 'Silberoxid', flockig: 'brauner' };
  }
  if (!n && hat('bacl2')) {
    if (s.anion === 'SO4') n = { farbe: '#fbfbf8', name: 'Bariumsulfat', flockig: 'weißer' };
    else if (carbonat) n = { farbe: '#fbfbf8', name: 'Bariumcarbonat', flockig: 'weißer' };
  }
  // Ammoniak wird frei, wenn Ammonium auf Natronlauge trifft, oder steigt aus der Ammoniaklösung selbst auf
  const gas = (s.ammonium && hat('naoh1') && !sauer) || ((hat('nh3v') || hat('nh3k')) && !sauer) || hat('nh3k') ? 'NH3' : null;
  return { niederschlag: n, gas };
}
/** Löst diese Zugabe eine CO₂-Entwicklung aus? */
export const sprudelt = (s: Salz, vorher: Reagenz[], neu: Reagenz) => s.anion === 'CO3' && (neu === 'hno3' || neu === 'hcl1') && !vorher.includes('hno3') && !vorher.includes('hcl1');

/* ---------- Galvanische Zelle ---------- */
export const METALLE = {
  zn: { name: 'Zink', symbol: 'Zn', ion: 'Zn²⁺', z: 2, e0: -0.76, farbe: '#aab4ba', loesung: '#eaf3f6', stoff: 'znso4' as StoffId },
  fe: { name: 'Eisen', symbol: 'Fe', ion: 'Fe²⁺', z: 2, e0: -0.41, farbe: '#6d7378', loesung: '#d3e6cf', stoff: 'feso4' as StoffId },
  cu: { name: 'Kupfer', symbol: 'Cu', ion: 'Cu²⁺', z: 2, e0: 0.34, farbe: '#c5713f', loesung: '#4aa8dc', stoff: 'cuso4' as StoffId },
  ag: { name: 'Silber', symbol: 'Ag', ion: 'Ag⁺', z: 1, e0: 0.8, farbe: '#dfe4e7', loesung: '#eff4f5', stoff: 'agno31' as StoffId },
} as const;
export type MetallId = keyof typeof METALLE;
/** Nernst-Gleichung für Me^z+/Me bei 25 °C */
export const potenzial = (m: MetallId, c: number) => METALLE[m].e0 + (0.059 / METALLE[m].z) * Math.log10(c);

/* ---------- Kalorimeter ---------- */
export type Reaktion = { id: string; titel: string; stoffe: StoffId[]; zugabe: string; vorlage: string; masse: number; n: number; dH: number; gleichung: string };
export const REAKTIONEN: Reaktion[] = [
  { id: 'neutral', titel: 'Neutralisation', stoffe: ['hcl1', 'naoh1'], vorlage: '50 ml Salzsäure, 1 mol/l', zugabe: '50 ml Natronlauge, 1 mol/l', masse: 100, n: 0.05, dH: -56, gleichung: '\\text{H}_3\\text{O}^+ + \\text{OH}^- \\rightarrow 2\\,\\text{H}_2\\text{O}' },
  { id: 'cacl2', titel: 'Calciumchlorid lösen', stoffe: ['cacl2'], vorlage: '100 ml Wasser', zugabe: '5,55 g Calciumchlorid (0,05 mol)', masse: 100, n: 0.05, dH: -81, gleichung: '\\text{CaCl}_2 \\rightarrow \\text{Ca}^{2+} + 2\\,\\text{Cl}^-' },
  { id: 'nh4cl', titel: 'Ammoniumchlorid lösen', stoffe: ['nh4cl'], vorlage: '100 ml Wasser', zugabe: '5,35 g Ammoniumchlorid (0,1 mol)', masse: 100, n: 0.1, dH: 15, gleichung: '\\text{NH}_4\\text{Cl} \\rightarrow \\text{NH}_4^+ + \\text{Cl}^-' },
];
export const RAUM = 20;
/** Temperaturänderung ohne jeden Verlust (Wasser, 4,18 J/(g·K)), 4 % schluckt das Gefäß */
export const deltaT = (r: Reaktion) => ((-r.dH * 1000 * r.n) / (4.18 * r.masse)) * 0.96;
/**
 * Ein Zeitschritt dt (min). offen = Wärme, die noch frei wird, als Temperaturdifferenz.
 * Ohne Rühren läuft die Reaktion langsam, ohne Deckel geht viel Wärme verloren.
 */
export function waermeSchritt(z: { T: number; offen: number }, dt: number, ruehrt: boolean, deckel: boolean) {
  const frei = z.offen * (1 - Math.exp(-dt / (ruehrt ? 0.12 : 0.9)));
  const verlust = (z.T - RAUM) * (1 - Math.exp(-dt * (deckel ? 0.018 : 0.11)));
  return { T: z.T + frei - verlust, offen: z.offen - frei };
}
