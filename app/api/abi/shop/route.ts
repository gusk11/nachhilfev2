import { NextResponse } from 'next/server';
import { lw } from '@/lib/lernwelt/db';
import { aktuellerSpieler } from '@/lib/lernwelt/auth';
import { boxById, drawBox } from '@/lib/learnsome-shop';
import { zielItems } from '@/lib/lernwelt/themen';

// POST { box }: Kiste öffnen. Der Server würfelt, bucht die Sums ab und zieht Sumi das Teil gleich an.
export async function POST(req: Request) {
  const s = await aktuellerSpieler();
  if (!s) return NextResponse.json({ fehler: 'nicht angemeldet' }, { status: 401 });
  const { box: id = '' } = await req.json().catch(() => ({}));
  const box = boxById(String(id));
  if (!box) return NextResponse.json({ fehler: 'Diese Kiste gibt es nicht.' }, { status: 400 });

  const erg = await lw().begin(async (sql) => {
    // Zeile sperren: Zwei Klicks gleichzeitig dürfen nicht zweimal mit denselben Sums bezahlen
    const [k] = await sql<{ sums: number; deko: Record<string, string> }[]>`select sums, deko from lw_spieler where id = ${s.id} for update`;
    if (k.sums < box.price) return { fehler: 'Dafür reichen deine Sums noch nicht.' };
    const hat = await sql<{ item: string }[]>`select item from lw_inventar where spieler_id = ${s.id}`;
    // Belohnungen am Pfadende bleiben dort, sonst wartet am Ziel nichts mehr
    const teil = drawBox(box, [...hat.map((r) => r.item), ...zielItems(s.faecher)]);
    if (!teil) return { fehler: 'Du hast schon alles aus den Kisten!' };
    const deko = { ...k.deko, [teil.slot]: teil.id };
    await sql`insert into lw_inventar (spieler_id, item) values (${s.id}, ${teil.id})`;
    await sql`insert into lw_buchung (spieler_id, betrag, schluessel) values (${s.id}, ${-box.price}, ${`kiste:${teil.id}`})`;
    await sql`update lw_spieler set sums = sums - ${box.price}, deko = ${sql.json(deko)}, zuletzt = now() where id = ${s.id}`;
    return { teil: teil.id, deko, sums: k.sums - box.price };
  });
  return NextResponse.json(erg, { status: 'fehler' in erg ? 400 : 200 });
}
