import { NextResponse } from 'next/server';
import { lw } from '@/lib/lernwelt/db';
import { aktuellerSpieler } from '@/lib/lernwelt/auth';
import { itemById } from '@/lib/learnsome-shop';

// POST { item, an }: eigenes Item anziehen (ersetzt das im selben Platz) oder ablegen
export async function POST(req: Request) {
  const s = await aktuellerSpieler();
  if (!s) return NextResponse.json({ fehler: 'nicht angemeldet' }, { status: 401 });
  const { item = '', an } = await req.json().catch(() => ({}));
  const it = itemById(String(item));
  if (!it) return NextResponse.json({ fehler: 'ungültig' }, { status: 400 });
  const sql = lw();
  const [hat] = await sql`select 1 from lw_inventar where spieler_id = ${s.id} and item = ${it.id}`;
  if (!hat) return NextResponse.json({ fehler: 'nicht im Inventar' }, { status: 403 });
  const deko: Record<string, string> = { ...((s.deko as Record<string, string>) ?? {}) };
  if (an) deko[it.slot] = it.id;
  else if (deko[it.slot] === it.id) delete deko[it.slot];
  await sql`update lw_spieler set deko = ${sql.json(deko)} where id = ${s.id}`;
  return NextResponse.json({ deko });
}
