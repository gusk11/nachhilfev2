import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { verifyToken } from '@/lib/auth';
import { addNote, deleteNote, listNotes, updateNote } from '@/lib/lernreise-db';

export const dynamic = 'force-dynamic';

// Notizen des Lehrers zur Stunde. Alles nur für den Lehrer.
async function teacher() {
  const token = (await cookies()).get('auth_token')?.value;
  const me = (token && verifyToken(token)) || null;
  return me?.role === 'teacher';
}
const okRoom = (r: unknown): r is string => typeof r === 'string' && /^[a-zA-Z0-9_-]{1,40}$/.test(r);
const deny = () => NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
const fail = (e: unknown) => NextResponse.json({ error: String((e as Error)?.message ?? e).slice(0, 200) }, { status: 500 });

// GET ?room=x -> { here, earlier }
export async function GET(req: NextRequest) {
  if (!(await teacher())) return deny();
  const room = req.nextUrl.searchParams.get('room');
  if (!okRoom(room)) return NextResponse.json({ error: 'bad' }, { status: 400 });
  try {
    return NextResponse.json(await listNotes(room), { headers: { 'Cache-Control': 'no-store' } });
  } catch (e) {
    return fail(e);
  }
}

// POST { room, text, station } -> neue Notiz
export async function POST(req: NextRequest) {
  if (!(await teacher())) return deny();
  const b = await req.json().catch(() => ({}));
  const text = typeof b.text === 'string' ? b.text.trim().slice(0, 1000) : '';
  if (!okRoom(b.room) || !text) return NextResponse.json({ error: 'bad' }, { status: 400 });
  try {
    const station = typeof b.station === 'string' ? b.station.slice(0, 120) : null;
    return NextResponse.json({ note: await addNote(b.room, text, station) });
  } catch (e) {
    return fail(e);
  }
}

// PATCH { id, done?, text? }
export async function PATCH(req: NextRequest) {
  if (!(await teacher())) return deny();
  const b = await req.json().catch(() => ({}));
  const id = Number(b.id);
  if (!Number.isInteger(id)) return NextResponse.json({ error: 'bad' }, { status: 400 });
  try {
    await updateNote(id, {
      done: typeof b.done === 'boolean' ? b.done : undefined,
      text: typeof b.text === 'string' && b.text.trim() ? b.text.trim().slice(0, 1000) : undefined,
    });
    return NextResponse.json({ ok: true });
  } catch (e) {
    return fail(e);
  }
}

// DELETE ?id=n
export async function DELETE(req: NextRequest) {
  if (!(await teacher())) return deny();
  const id = Number(req.nextUrl.searchParams.get('id'));
  if (!Number.isInteger(id)) return NextResponse.json({ error: 'bad' }, { status: 400 });
  try {
    await deleteNote(id);
    return NextResponse.json({ ok: true });
  } catch (e) {
    return fail(e);
  }
}
