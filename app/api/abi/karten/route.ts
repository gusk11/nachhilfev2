import { NextResponse } from 'next/server';
import { lw } from '@/lib/lernwelt/db';
import { aktuellerSpieler } from '@/lib/lernwelt/auth';
import { karte } from '@/lib/lernwelt/karten';
import { kartenStand } from '@/lib/lernwelt/stand';
import { sichtbar } from '@/lib/lernwelt/zugang';
import { isGrade, review, type CardState } from '@/lib/srs';


// GET: fällige Karten und neue Karten aus geschafften Stationen
export async function GET() {
  const s = await aktuellerSpieler();
  if (!s) return NextResponse.json({ fehler: 'nicht angemeldet' }, { status: 401 });
  const { faellig, neu, gesamt, naechste } = await kartenStand(s);
  return NextResponse.json({ karten: [...faellig, ...neu], gesamt, naechste });
}

// POST { id, note: 1–4 }. Sums gibt es nicht pro Karte, sondern für Lernzeit (/api/abi/zeit).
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
    return { fsrs: neu };
  });
  return NextResponse.json(erg);
}
