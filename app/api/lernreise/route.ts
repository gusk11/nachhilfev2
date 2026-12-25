import { NextRequest, NextResponse } from 'next/server';
import { readRoom, resetRoom, writeKv, writeScene } from '@/lib/lernreise-db';

export const dynamic = 'force-dynamic';

const MAX_BYTES = 2_000_000;

function roomOf(v: unknown): string {
  const s = typeof v === 'string' ? v : '';
  return /^[a-zA-Z0-9_-]{1,40}$/.test(s) ? s : 'lebkuchen';
}

export async function GET(req: NextRequest) {
  try {
    const room = roomOf(req.nextUrl.searchParams.get('room'));
    const since = Number(req.nextUrl.searchParams.get('since') ?? 0) || 0;
    const data = await readRoom(room, since);
    return NextResponse.json(data, { headers: { 'Cache-Control': 'no-store' } });
  } catch (e) {
    console.error('lernreise GET', e);
    return NextResponse.json({ error: 'unavailable', detail: String((e as Error)?.message ?? e).slice(0, 200) }, { status: 503 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const raw = await req.text();
    if (raw.length > MAX_BYTES) return NextResponse.json({ error: 'too large' }, { status: 413 });
    const body = JSON.parse(raw);
    const room = roomOf(body.room);
    let written: Record<string, number> = {};
    if (body.kv && typeof body.kv === 'object') {
      const entries = body.kv as Record<string, unknown>;
      const keys = Object.keys(entries).filter((k) => k.length <= 120 && k !== '__reset');
      const clean: Record<string, unknown> = {};
      for (const k of keys) clean[k] = entries[k];
      if (keys.length) written = await writeKv(room, clean);
    }
    if (Array.isArray(body.scene) && body.scene.length) {
      const els = body.scene.filter(
        (e: { id?: unknown; version?: unknown; versionNonce?: unknown }) =>
          typeof e?.id === 'string' && typeof e?.version === 'number' && typeof e?.versionNonce === 'number',
      );
      await writeScene(room, els);
    }
    return NextResponse.json({ ok: true, t: written });
  } catch (e) {
    console.error('lernreise POST', e);
    return NextResponse.json({ error: 'failed' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  // Zurücksetzen nur mit festem Code
  if (req.nextUrl.searchParams.get('code') !== '4321') {
    return NextResponse.json({ error: 'code' }, { status: 403 });
  }
  try {
    await resetRoom(roomOf(req.nextUrl.searchParams.get('room')));
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error('lernreise DELETE', e);
    return NextResponse.json({ error: 'failed' }, { status: 500 });
  }
}
