import { NextResponse } from 'next/server';
import { lw } from '@/lib/lernwelt/db';
import { aktuellerSpieler } from '@/lib/lernwelt/auth';
import { uebung } from '@/lib/lernwelt/uebungen';
import { sichtbar } from '@/lib/lernwelt/zugang';

// GET: eigene Bewertungen { id: 0|1|2 }
export async function GET() {
  const s = await aktuellerSpieler();
  if (!s) return NextResponse.json({ fehler: 'nicht angemeldet' }, { status: 401 });
  const rows = await lw()<{ aufgabe: string; bewertung: number }[]>`select aufgabe, bewertung from lw_aufgabe where spieler_id = ${s.id}`;
  return NextResponse.json(Object.fromEntries(rows.map((r) => [r.aufgabe, r.bewertung])));
}

// POST { id, bewertung }: 0 nicht gelöst, 1 teilweise, 2 gelöst.
// Sums einmalig: teilweise 1, gelöst insgesamt so viele wie die Stufe (1–3).
export async function POST(req: Request) {
  const s = await aktuellerSpieler();
  if (!s) return NextResponse.json({ fehler: 'nicht angemeldet' }, { status: 401 });
  const { id = '', bewertung } = await req.json().catch(() => ({}));
  const u = uebung(String(id));
  const b = Number(bewertung);
  if (!u || !sichtbar(s, u) || ![0, 1, 2].includes(b)) return NextResponse.json({ fehler: 'ungültig' }, { status: 400 });

  const erg = await lw().begin(async (sql) => {
    await sql`insert into lw_aufgabe (spieler_id, aufgabe, bewertung) values (${s.id}, ${u.id}, ${b})
      on conflict (spieler_id, aufgabe) do update set bewertung = excluded.bewertung, zeit = now()`;
    let plus = 0;
    const buche = async (schluessel: string, betrag: number) => {
      if (betrag <= 0) return;
      const r = await sql`insert into lw_buchung (spieler_id, betrag, schluessel) values (${s.id}, ${betrag}, ${schluessel}) on conflict do nothing returning id`;
      if (r.length) plus += betrag;
    };
    if (b >= 1) await buche(`aufgabe:${u.id}:teil`, 1);
    if (b === 2) await buche(`aufgabe:${u.id}:ok`, u.stufe - 1);
    const [{ sums }] = await sql<{ sums: number }[]>`update lw_spieler set sums = sums + ${plus}, zuletzt = now() where id = ${s.id} returning sums`;
    return { plus, sums };
  });
  return NextResponse.json(erg);
}
