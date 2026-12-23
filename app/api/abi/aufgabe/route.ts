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

// POST { id, bewertung }: 0 nicht gelöst, 1 teilweise, 2 gelöst. Sums gibt es für Lernzeit (/api/abi/zeit).
export async function POST(req: Request) {
  const s = await aktuellerSpieler();
  if (!s) return NextResponse.json({ fehler: 'nicht angemeldet' }, { status: 401 });
  const { id = '', bewertung } = await req.json().catch(() => ({}));
  const u = uebung(String(id));
  const b = Number(bewertung);
  if (!u || !sichtbar(s, u) || ![0, 1, 2].includes(b)) return NextResponse.json({ fehler: 'ungültig' }, { status: 400 });

  await lw()`insert into lw_aufgabe (spieler_id, aufgabe, bewertung) values (${s.id}, ${u.id}, ${b})
    on conflict (spieler_id, aufgabe) do update set bewertung = excluded.bewertung, zeit = now()`;
  return NextResponse.json({ ok: true });
}
