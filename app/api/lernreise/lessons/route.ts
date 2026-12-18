import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { verifyToken } from '@/lib/auth';
import { createLesson, getLesson, listLessons, liveLessonsFor, setLessonStatus } from '@/lib/lernreise-db';
import { PATHS } from '@/app/lernreise/paths';

export const dynamic = 'force-dynamic';

async function who() {
  const token = (await cookies()).get('auth_token')?.value;
  return (token && verifyToken(token)) || null;
}

// GET ?room=x            -> Stundeninfo (öffentlich, nur Titel/Pfad)
// GET ?live=1            -> laufende Stunden des angemeldeten Schülers
// GET ?list=1            -> Stunden des Lehrers
export async function GET(req: NextRequest) {
  try {
    const sp = req.nextUrl.searchParams;
    const room = sp.get('room');
    if (sp.get('me')) return NextResponse.json({ teacher: (await who())?.role === 'teacher' });
    if (room) {
      const l = await getLesson(room);
      return NextResponse.json(l ? { title: l.title, path: l.path, status: l.status } : { title: null, path: null });
    }
    const me = await who();
    if (sp.get('live') && me?.role === 'student') {
      return NextResponse.json({ lessons: await liveLessonsFor(Number(me.studentId)) });
    }
    if (sp.get('list') && me?.role === 'teacher') {
      return NextResponse.json({ lessons: await listLessons() });
    }
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}

// POST: Stunde anlegen (nur Lehrer). status 'prep' = nur vorbereiten, 'live' = Schüler sehen sie sofort.
export async function POST(req: NextRequest) {
  const me = await who();
  if (me?.role !== 'teacher') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  try {
    const b = await req.json();
    const path = typeof b.path === 'string' && PATHS[b.path] ? b.path : 'tafel';
    const ids = Array.isArray(b.studentIds) ? b.studentIds.map(Number).filter(Number.isInteger) : [];
    const title = String(b.title || PATHS[path].title).slice(0, 80);
    const room = `l${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`;
    await createLesson(room, title, path, ids, b.status === 'live' ? 'live' : 'prep');
    return NextResponse.json({ room });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}

// PATCH: Status ändern (prep | live | ended), nur Lehrer
export async function PATCH(req: NextRequest) {
  const me = await who();
  if (me?.role !== 'teacher') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const b = await req.json();
  if (typeof b.room !== 'string' || !['prep', 'live', 'ended'].includes(b.status))
    return NextResponse.json({ error: 'bad' }, { status: 400 });
  await setLessonStatus(b.room, b.status);
  return NextResponse.json({ ok: true });
}
