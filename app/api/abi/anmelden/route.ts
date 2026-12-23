import { NextResponse } from 'next/server';
import { lw } from '@/lib/lernwelt/db';
import { MAX_FEHLER, SPERRE_MIN, nameKey, nameOk, neuerFreundesCode, pinHash, pinOk, pinPruefen, sitzungStarten } from '@/lib/lernwelt/auth';

// POST { name, pin, anlegen? }
// Name vorhanden → PIN prüfen. Name frei → { frei: true }, erst mit anlegen: true wird das Konto erstellt.
export async function POST(req: Request) {
  const { name = '', pin = '', anlegen = false } = await req.json().catch(() => ({}));
  if (!nameOk(name)) return NextResponse.json({ fehler: 'Der Name braucht 2 bis 24 Zeichen (Buchstaben, Ziffern, Leerzeichen, . _ -).' }, { status: 400 });
  if (!pinOk(pin)) return NextResponse.json({ fehler: 'Die PIN hat genau 4 Ziffern.' }, { status: 400 });

  const sql = lw();
  const key = nameKey(name);
  const [s] = await sql<{ id: number; pin_hash: string; fehlversuche: number; gesperrt_bis: Date | null }[]>`
    select id::int as id, pin_hash, fehlversuche, gesperrt_bis from lw_spieler where name_key = ${key}`;

  if (!s) {
    if (!anlegen) return NextResponse.json({ frei: true });
    const code = await neuerFreundesCode(name);
    const [neu] = await sql<{ id: number }[]>`
      insert into lw_spieler (name, name_key, pin_hash, freundes_code)
      values (${name.trim().replace(/\s+/g, ' ')}, ${key}, ${await pinHash(pin)}, ${code})
      on conflict (name_key) do nothing returning id::int as id`;
    if (!neu) return NextResponse.json({ fehler: 'Den Namen hat gerade jemand anderes genommen.' }, { status: 409 });
    await sitzungStarten(neu.id);
    return NextResponse.json({ ok: true, neu: true });
  }

  if (s.gesperrt_bis && s.gesperrt_bis > new Date()) {
    const min = Math.ceil((s.gesperrt_bis.getTime() - Date.now()) / 60000);
    return NextResponse.json({ fehler: `Zu viele falsche Versuche. Probier es in ${min} Minuten noch mal.` }, { status: 429 });
  }
  if (!(await pinPruefen(pin, s.pin_hash))) {
    const f = s.fehlversuche + 1;
    if (f >= MAX_FEHLER) await sql`update lw_spieler set fehlversuche = 0, gesperrt_bis = now() + ${SPERRE_MIN + ' minutes'}::interval where id = ${s.id}`;
    else await sql`update lw_spieler set fehlversuche = ${f} where id = ${s.id}`;
    return NextResponse.json({ fehler: 'Name oder PIN stimmen nicht. Ist der Name schon vergeben, such dir einen anderen aus.' }, { status: 401 });
  }
  await sql`update lw_spieler set fehlversuche = 0, gesperrt_bis = null, zuletzt = now() where id = ${s.id}`;
  await sitzungStarten(s.id);
  return NextResponse.json({ ok: true });
}
