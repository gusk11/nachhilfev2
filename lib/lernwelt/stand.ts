import { lw } from './db';
import type { Spieler } from './auth';
import { KARTEN } from './karten';
import { sichtbar } from './zugang';
import { NEW_PER_DAY, type CardState } from '@/lib/srs';

/** Pfade, zu denen es schon Inhalte gibt (muss zu lib/lernwelt/inhalte/index.ts passen). */
export const MIT_INHALT = ['m1', 'c5', 'ch9-1'];

/** Tage bis zum Datum (über die DB-Uhr, damit Serverkomponenten rein bleiben) */
export async function tageBis(ziel: Date) {
  const [{ t }] = await lw()<{ t: number }[]>`select ceil(extract(epoch from (${ziel}::timestamptz - now())) / 86400)::int as t`;
  return Math.max(0, t);
}

/** Karten des Spielers: freigeschaltete, fällige und heute noch mögliche neue */
export async function kartenStand(s: Spieler) {
  const sql = lw();
  const stationen = await sql<{ k: string }[]>`select pfad || ':' || station as k from lw_station where spieler_id = ${s.id} and fertig_am is not null`;
  const frei = new Set(stationen.map((r) => r.k));
  const verfuegbar = KARTEN.filter((k) => sichtbar(s, k) && frei.has(`${k.pfad}:${k.station}`));
  const zeilen = await sql<{ karte: string; fsrs: CardState; faellig: Date }[]>`select karte, fsrs, faellig from lw_karte where spieler_id = ${s.id}`;
  const stand = new Map(zeilen.map((z) => [z.karte, z]));
  const jetzt = Date.now();
  const tagStart = new Date(new Date().toISOString().slice(0, 10)).getTime();
  const neuHeute = zeilen.filter((z) => z.fsrs.first >= tagStart).length;
  const faellig = verfuegbar.filter((k) => stand.has(k.id) && stand.get(k.id)!.faellig.getTime() <= jetzt).map((k) => ({ ...k, fsrs: stand.get(k.id)!.fsrs }));
  const neu = verfuegbar.filter((k) => !stand.has(k.id)).slice(0, Math.max(0, NEW_PER_DAY - neuHeute)).map((k) => ({ ...k, fsrs: null }));
  const naechste = zeilen.filter((z) => z.faellig.getTime() > jetzt).sort((a, b) => +a.faellig - +b.faellig)[0]?.faellig ?? null;
  return { faellig, neu, gesamt: verfuegbar.length, naechste };
}
