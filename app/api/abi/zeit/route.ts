import { NextResponse } from 'next/server';
import { lw } from '@/lib/lernwelt/db';
import { aktuellerSpieler } from '@/lib/lernwelt/auth';
import { TAKT_S, sumsFuer } from '@/lib/lernwelt/lernzeit';

const TAG = `(now() at time zone 'Europe/Berlin')::date`;

// GET: heutige Lernzeit
export async function GET() {
  const s = await aktuellerSpieler();
  if (!s) return NextResponse.json({ fehler: 'nicht angemeldet' }, { status: 401 });
  const sql = lw();
  const [z] = await sql<{ sekunden: number }[]>`select sekunden from lw_lernzeit where spieler_id = ${s.id} and tag = ${sql.unsafe(TAG)}`;
  return NextResponse.json({ sekunden: z?.sekunden ?? 0 });
}

// POST: ein Takt aktive Lernzeit. Zählt höchstens einmal pro Takt (gegen mehrere Tabs und Doppelklicks).
export async function POST() {
  const s = await aktuellerSpieler();
  if (!s) return NextResponse.json({ fehler: 'nicht angemeldet' }, { status: 401 });
  const erg = await lw().begin(async (sql) => {
    const [z] = await sql<{ sekunden: number; neu: boolean }[]>`
      insert into lw_lernzeit (spieler_id, tag, sekunden, letzter) values (${s.id}, ${sql.unsafe(TAG)}, ${TAKT_S}, now())
      on conflict (spieler_id, tag) do update
        set sekunden = lw_lernzeit.sekunden + ${TAKT_S}, letzter = now()
        where lw_lernzeit.letzter is null or lw_lernzeit.letzter < now() - interval '25 seconds'
      returning sekunden, (xmax = 0) as neu`;
    if (!z) {
      const [alt] = await sql<{ sekunden: number }[]>`select sekunden from lw_lernzeit where spieler_id = ${s.id} and tag = ${sql.unsafe(TAG)}`;
      return { sekunden: alt.sekunden, plus: 0 };
    }
    const plus = sumsFuer(z.sekunden) - sumsFuer(z.sekunden - TAKT_S);
    if (plus > 0) await sql`update lw_spieler set sums = sums + ${plus}, zuletzt = now() where id = ${s.id}`;
    return { sekunden: z.sekunden, plus };
  });
  return NextResponse.json(erg);
}
