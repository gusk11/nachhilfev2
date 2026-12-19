import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { verifyToken } from '@/lib/auth';
import { getStudents } from '@/lib/db';
import { deleteTafelbilder, getLesson, listTafelbilder, saveTafelbild } from '@/lib/lernreise-db';

export const dynamic = 'force-dynamic';

async function who() {
  const token = (await cookies()).get('auth_token')?.value;
  return (token && verifyToken(token)) || null;
}

const IMG = /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/;

// GET: Lehrer bekommt alle Tafelbilder (plus Schülernamen für die Filter), Schüler nur die eigenen.
export async function GET() {
  try {
    const me = await who();
    if (me?.role === 'teacher') {
      const [items, students] = await Promise.all([listTafelbilder(), getStudents()]);
      return NextResponse.json({ items, students: students.map((s) => ({ id: Number(s.id), name: String(s.name) })) });
    }
    if (me?.role === 'student') return NextResponse.json({ items: await listTafelbilder(Number(me.studentId)) });
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}

// POST: Tafelbild speichern (nur Lehrer). Stunde, Pfad und Schüler kommen aus dem Raum.
export async function POST(req: NextRequest) {
  try {
    const me = await who();
    if (me?.role !== 'teacher') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const b = await req.json();
    if (typeof b.room !== 'string' || !/^[a-zA-Z0-9_-]{1,40}$/.test(b.room)) return NextResponse.json({ error: 'bad room' }, { status: 400 });
    if (typeof b.image !== 'string' || typeof b.thumb !== 'string' || !IMG.test(b.image) || !IMG.test(b.thumb) || b.image.length > 4_000_000 || b.thumb.length > 400_000)
      return NextResponse.json({ error: 'bad image' }, { status: 400 });
    const lesson = await getLesson(b.room);
    const str = (v: unknown, n: number) => (typeof v === 'string' && v.trim() ? v.trim().slice(0, n) : null);
    const saved = await saveTafelbild({
      room: b.room,
      lessonTitle: lesson?.title ?? str(b.lessonTitle, 80) ?? 'Tafel',
      path: lesson?.path ?? 'tafel',
      station: str(b.station, 120),
      note: str(b.note, 300),
      studentIds: lesson?.studentIds ?? [],
      width: Number.isFinite(b.width) ? Math.round(b.width) : null,
      height: Number.isFinite(b.height) ? Math.round(b.height) : null,
      thumb: b.thumb,
      image: b.image,
    });
    return NextResponse.json({ item: saved });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}

// DELETE { ids: number[] }: mehrere Tafelbilder auf einmal löschen (nur Lehrer)
export async function DELETE(req: NextRequest) {
  const me = await who();
  if (me?.role !== 'teacher') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const b = await req.json().catch(() => ({}));
  const ids: number[] = Array.isArray(b.ids) ? b.ids.map(Number).filter(Number.isInteger).slice(0, 1000) : [];
  if (!ids.length) return NextResponse.json({ error: 'bad' }, { status: 400 });
  try {
    return NextResponse.json({ deleted: await deleteTafelbilder(ids) });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
