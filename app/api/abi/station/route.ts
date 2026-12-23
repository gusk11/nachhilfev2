import { NextResponse } from 'next/server';
import { lw } from '@/lib/lernwelt/db';
import { aktuellerSpieler } from '@/lib/lernwelt/auth';
import { pfadDef, pfadeFuer, type Fach } from '@/lib/lernwelt/themen';

const SUMS_STATION = 5;
const SUMS_BONUS = 3; // einmalig, wenn eine Station zu 100 % auf Anhieb gelingt

// POST { pfad, station, prozent } – Station geschafft
export async function POST(req: Request) {
  const s = await aktuellerSpieler();
  if (!s) return NextResponse.json({ fehler: 'nicht angemeldet' }, { status: 401 });
  const { pfad = '', station = '', prozent } = await req.json().catch(() => ({}));
  const def = pfadDef(String(pfad));
  const kurs = def ? s.faecher[def.fach as Fach] : undefined;
  const p = kurs ? pfadeFuer(def!.fach, kurs).find((x) => x.id === def!.id) : undefined;
  if (!p || !p.stationen.some((x) => x.id === station)) return NextResponse.json({ fehler: 'Station gibt es nicht' }, { status: 400 });
  const proz = Math.max(0, Math.min(100, Math.round(Number(prozent) || 0)));

  const ergebnis = await lw().begin(async (sql) => {
    await sql`
      insert into lw_station (spieler_id, pfad, station, beste, fertig_am) values (${s.id}, ${p.id}, ${station}, ${proz}, now())
      on conflict (spieler_id, pfad, station) do update set beste = greatest(lw_station.beste, excluded.beste), fertig_am = coalesce(lw_station.fertig_am, now())`;
    let plus = 0;
    const buche = async (schluessel: string, betrag: number) => {
      const r = await sql`insert into lw_buchung (spieler_id, betrag, schluessel) values (${s.id}, ${betrag}, ${schluessel}) on conflict do nothing returning id`;
      if (r.length) plus += betrag;
    };
    await buche(`station:${p.id}:${station}`, SUMS_STATION);
    if (proz === 100) await buche(`station100:${p.id}:${station}`, SUMS_BONUS);

    // Pfad komplett? Dann gibt es das Item am Ziel (nur Pfade mit Item, siehe verteileItems in themen.ts).
    const [{ n }] = await sql<{ n: number }[]>`select count(*)::int as n from lw_station where spieler_id = ${s.id} and pfad = ${p.id} and fertig_am is not null and station = any(${p.stationen.map((x) => x.id)})`;
    let item: string | null = null;
    if (p.item && n >= p.stationen.length) {
      const r = await sql`insert into lw_inventar (spieler_id, item) values (${s.id}, ${p.item}) on conflict do nothing returning item`;
      if (r.length) item = p.item;
    }
    const [{ sums }] = await sql<{ sums: number }[]>`update lw_spieler set sums = sums + ${plus}, zuletzt = now() where id = ${s.id} returning sums`;
    return { plus, sums, item };
  });
  return NextResponse.json(ergebnis);
}
