import { NextResponse } from 'next/server';
import { lw } from '@/lib/lernwelt/db';
import { aktuellerSpieler } from '@/lib/lernwelt/auth';

// Rangliste: ich und meine Freunde (Freundschaft gilt in beide Richtungen)
export async function GET() {
  const s = await aktuellerSpieler();
  if (!s) return NextResponse.json({ fehler: 'nicht angemeldet' }, { status: 401 });
  const liste = await lw()`
    select p.id::int as id, p.name, p.deko,
           -- gesammelte Sums: Was in Kisten ausgegeben wurde, zählt weiter mit
           p.sums + coalesce((select -sum(b.betrag) from lw_buchung b where b.spieler_id = p.id and b.schluessel like 'kiste:%'), 0)::int as sums, p.id = ${s.id} as ich
    from lw_spieler p
    where p.id = ${s.id}
       or p.id in (select freund_id from lw_freund where spieler_id = ${s.id})
       or p.id in (select spieler_id from lw_freund where freund_id = ${s.id})
    order by sums desc, p.name`;
  return NextResponse.json({ code: s.freundes_code, liste });
}

// POST { code }
export async function POST(req: Request) {
  const s = await aktuellerSpieler();
  if (!s) return NextResponse.json({ fehler: 'nicht angemeldet' }, { status: 401 });
  const { code = '' } = await req.json().catch(() => ({}));
  const [f] = await lw()<{ id: number; name: string }[]>`select id::int as id, name from lw_spieler where freundes_code = ${String(code).trim().toUpperCase()}`;
  if (!f) return NextResponse.json({ fehler: 'Diesen Code gibt es nicht.' }, { status: 404 });
  if (f.id === s.id) return NextResponse.json({ fehler: 'Das ist dein eigener Code.' }, { status: 400 });
  await lw()`insert into lw_freund (spieler_id, freund_id) values (${s.id}, ${f.id}) on conflict do nothing`;
  return NextResponse.json({ ok: true, name: f.name });
}
