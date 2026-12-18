import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { verifyToken } from '@/lib/auth';
import { deleteTafelbild, getTafelbildData, updateTafelbildNote } from '@/lib/lernreise-db';

export const dynamic = 'force-dynamic';

async function who() {
  const token = (await cookies()).get('auth_token')?.value;
  return (token && verifyToken(token)) || null;
}

// GET ?size=thumb|full[&download=1]: das Bild selbst. Lehrer alle, Schüler nur Bilder aus ihren Stunden.
export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const me = await who();
    if (!me) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const id = Number((await params).id);
    const size = req.nextUrl.searchParams.get('size') === 'thumb' ? 'thumb' : 'full';
    const t = Number.isInteger(id) ? await getTafelbildData(id, size) : null;
    if (!t || (me.role !== 'teacher' && !t.studentIds.includes(Number(me.studentId))))
      return NextResponse.json({ error: 'not found' }, { status: 404 });
    const mime = t.data.slice(5, t.data.indexOf(';'));
    const body = Buffer.from(t.data.slice(t.data.indexOf(',') + 1), 'base64');
    const headers: Record<string, string> = { 'Content-Type': mime, 'Cache-Control': 'private, max-age=31536000, immutable' };
    if (req.nextUrl.searchParams.get('download')) headers['Content-Disposition'] = `attachment; filename="tafelbild-${id}.${mime.split('/')[1]}"`;
    return new NextResponse(body, { headers });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}

// PATCH { note }: Notiz ändern (nur Lehrer)
export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const me = await who();
  if (me?.role !== 'teacher') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const b = await req.json();
  const note = typeof b.note === 'string' && b.note.trim() ? b.note.trim().slice(0, 300) : null;
  await updateTafelbildNote(Number((await params).id), note);
  return NextResponse.json({ ok: true });
}

// DELETE: Tafelbild löschen (nur Lehrer)
export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const me = await who();
  if (me?.role !== 'teacher') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  await deleteTafelbild(Number((await params).id));
  return NextResponse.json({ ok: true });
}
