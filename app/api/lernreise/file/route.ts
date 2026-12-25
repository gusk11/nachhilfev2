import { NextRequest, NextResponse } from 'next/server';
import { getFile, putFile } from '@/lib/lernreise-db';

export const dynamic = 'force-dynamic';
const ok = (s: unknown) => typeof s === 'string' && /^[a-zA-Z0-9_-]{1,60}$/.test(s);

export async function GET(req: NextRequest) {
  const room = req.nextUrl.searchParams.get('room');
  const id = req.nextUrl.searchParams.get('id');
  if (!ok(room) || !ok(id)) return NextResponse.json({ error: 'bad' }, { status: 400 });
  try {
    const data = await getFile(room!, id!);
    if (!data) return NextResponse.json({ error: 'nf' }, { status: 404 });
    return NextResponse.json({ data }, { headers: { 'Cache-Control': 'private, max-age=3600' } });
  } catch {
    return NextResponse.json({ error: 'unavailable' }, { status: 503 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const raw = await req.text();
    if (raw.length > 3_500_000) return NextResponse.json({ error: 'too large' }, { status: 413 });
    const b = JSON.parse(raw);
    if (!ok(b.room) || !ok(b.id) || typeof b.data !== 'string' || !/^data:(image\/|text\/html;base64,)/.test(b.data))
      return NextResponse.json({ error: 'bad' }, { status: 400 });
    await putFile(b.room, b.id, b.data);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: 'failed' }, { status: 500 });
  }
}
