import { NextRequest, NextResponse } from 'next/server';
import { putLaser, readLasers } from '@/lib/lernreise-db';

export const dynamic = 'force-dynamic';
const ok = (s: unknown) => typeof s === 'string' && /^[a-zA-Z0-9_-]{1,40}$/.test(s);

export async function GET(req: NextRequest) {
  const room = req.nextUrl.searchParams.get('room');
  if (!ok(room)) return NextResponse.json({ lasers: [] });
  try {
    return NextResponse.json({ lasers: await readLasers(room!) }, { headers: { 'Cache-Control': 'no-store' } });
  } catch {
    return NextResponse.json({ lasers: [] });
  }
}

export async function POST(req: NextRequest) {
  try {
    const b = await req.json();
    if (!ok(b.room) || !ok(b.who) || !Number.isFinite(b.x) || !Number.isFinite(b.y))
      return NextResponse.json({ error: 'bad' }, { status: 400 });
    await putLaser(b.room, b.who, String(b.name ?? '').slice(0, 30), b.x, b.y, b.btn === 'down' ? 'down' : 'up');
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: 'failed' }, { status: 500 });
  }
}
