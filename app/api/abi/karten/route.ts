import { NextResponse } from 'next/server';
import { lw } from '@/lib/lernwelt/db';
import { aktuellerSpieler } from '@/lib/lernwelt/auth';
import { KARTEN, karte } from '@/lib/lernwelt/karten';
import { sichtbar } from '@/lib/lernwelt/zugang';
import { NEW_PER_DAY, isGrade, review, type CardState } from '@/lib/srs';

const MAX_SUMS_TAG = 30; // höchstens so viele Sums am Tag aus Karten
const heute = () => new Date().toISOString().slice(0, 10);

// GET: fällige Karten und neue Karten aus geschafften Stationen
export async function GET() {
  const s = await aktuellerSpieler();
  if (!s) return NextResponse.json({ fehler: 'nicht angemeldet' }, { status: 401 });
  const sql = lw();
  const stationen = await sql<{ k: string }[]>`select pfad || ':' || station as k from lw_station where spieler_id = ${s.id} and fertig_am is not null`;
  const frei = new Set(stationen.map((r) => r.k));
  const verfuegbar = KARTEN.filter((k) => sichtbar(s, k) && frei.has(`${k.pfad}:${k.station}`));
  const zeilen = await sql<{ karte: string; fsrs: CardState; faellig: Date }[]>`select karte, fsrs, faellig from lw_karte where spieler_id = ${s.id}`;
  const stand = new Map(zeilen.map((z) => [z.karte, z]));
  const jetzt = Date.now();
  const tagStart = new Date(heute()).getTime();
  const neuHeute = zeilen.filter((z) => z.fsrs.first >= tagStart).length;

  const faellig = verfuegbar.filter((k) => stand.has(k.id) && stand.get(k.id)!.faellig.getTime() <= jetzt).map((k) => ({ ...k, fsrs: stand.get(k.id)!.fsrs }));
  const neu = verfuegbar.filter((k) => !stand.has(k.id)).slice(0, Math.max(0, NEW_PER_DAY - neuHeute)).map((k) => ({ ...k, fsrs: null }));
  const naechste = zeilen.filter((z) => z.faellig.getTime() > jetzt).sort((a, b) => +a.faellig - +b.faellig)[0]?.faellig ?? null;
  return NextResponse.json({ karten: [...faellig, ...neu], gesamt: verfuegbar.length, naechste });
}

// POST { id, note: 1–4 }
export async function POST(req: Request) {
  const s = await aktuellerSpieler();
  if (!s) return NextResponse.json({ fehler: 'nicht angemeldet' }, { status: 401 });
  const { id = '', note } = await req.json().catch(() => ({}));
  const k = karte(String(id));
  if (!k || !sichtbar(s, k) || !isGrade(note)) return NextResponse.json({ fehler: 'ungültig' }, { status: 400 });
  const erg = await lw().begin(async (sql) => {
    const [alt] = await sql<{ fsrs: CardState }[]>`select fsrs from lw_karte where spieler_id = ${s.id} and karte = ${k.id} for update`;
    const neu = review(alt?.fsrs, note);
    await sql`insert into lw_karte (spieler_id, karte, fsrs, faellig) values (${s.id}, ${k.id}, ${sql.json(neu)}, ${new Date(neu.due)})
      on conflict (spieler_id, karte) do update set fsrs = excluded.fsrs, faellig = excluded.faellig`;
    let plus = 0;
    const [{ n }] = await sql<{ n: number }[]>`select count(*)::int as n from lw_buchung where spieler_id = ${s.id} and schluessel like ${`karte:${heute()}:%`}`;
    if (n < MAX_SUMS_TAG) {
      const r = await sql`insert into lw_buchung (spieler_id, betrag, schluessel) values (${s.id}, 1, ${`karte:${heute()}:${k.id}`}) on conflict do nothing returning id`;
      if (r.length) {
        plus = 1;
        await sql`update lw_spieler set sums = sums + 1, zuletzt = now() where id = ${s.id}`;
      }
    }
    return { plus, fsrs: neu };
  });
  return NextResponse.json(erg);
}
