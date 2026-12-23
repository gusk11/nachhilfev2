import { NextResponse } from 'next/server';
import { lw } from '@/lib/lernwelt/db';
import { aktuellerSpieler } from '@/lib/lernwelt/auth';

export async function GET() {
  const s = await aktuellerSpieler();
  return s ? NextResponse.json(s) : NextResponse.json({ fehler: 'nicht angemeldet' }, { status: 401 });
}

// POST { abi_jahr, faecher: { mathe?: 'GK'|'LK', chemie?: 'GK'|'LK' } }
export async function POST(req: Request) {
  const s = await aktuellerSpieler();
  if (!s) return NextResponse.json({ fehler: 'nicht angemeldet' }, { status: 401 });
  const { abi_jahr, faecher } = await req.json().catch(() => ({}));
  const jahr = Number(abi_jahr);
  if (!Number.isInteger(jahr) || jahr < 2026 || jahr > 2035) return NextResponse.json({ fehler: 'Abi-Jahr fehlt' }, { status: 400 });
  const f: Record<string, string> = {};
  for (const fach of ['mathe', 'chemie']) {
    const k = faecher?.[fach];
    if (k === 'GK' || k === 'LK') f[fach] = k;
  }
  if (!Object.keys(f).length) return NextResponse.json({ fehler: 'Wähl mindestens ein Fach.' }, { status: 400 });
  await lw()`update lw_spieler set abi_jahr = ${jahr}, faecher = ${lw().json(f)} where id = ${s.id}`;
  return NextResponse.json({ ok: true });
}
