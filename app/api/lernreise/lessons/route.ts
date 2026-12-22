import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { verifyToken } from '@/lib/auth';
import { createLesson, deleteLesson, getAutoEndMin, getKvValue, setAutoEndMin, getLesson, lessonHistory, listLessons, liveLessonsFor, markLessonHeld, setLessonDuration, setLessonStatus, writeKv } from '@/lib/lernreise-db';
import { PATHS } from '@/app/lernreise/paths';

export const dynamic = 'force-dynamic';

async function who() {
  const token = (await cookies()).get('auth_token')?.value;
  return (token && verifyToken(token)) || null;
}

// GET ?room=x            -> Stundeninfo (öffentlich, nur Titel/Pfad)
// GET ?live=1            -> laufende Stunden des angemeldeten Schülers
// GET ?list=1            -> Stunden des Lehrers
// GET ?history=1         -> alle Stunden mit Zählern (Übersicht)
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
    if (sp.get('history') && me?.role === 'teacher') return NextResponse.json({ lessons: await lessonHistory() });
    if (sp.get('list') && me?.role === 'teacher') {
      // unterbrochene Stunden: wo es weitergeht
      const lessons = await Promise.all(
        (await listLessons()).map(async (l) => (l.status === 'paused' ? { ...l, pausedAt: await getKvValue(l.room, 'pausedAt') } : l)),
      );
      return NextResponse.json({ lessons, autoEndMin: await getAutoEndMin() });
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
    // Dauer für die Abrechnung (Minuten), später pro Tag in der Stundenübersicht änderbar
    const minutes = Math.round(Number(b.durationMin));
    await setLessonDuration(room, minutes >= 5 && minutes <= 600 ? minutes : 60);
    if (b.status === 'live') await markLessonHeld(room);
    return NextResponse.json({ room });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}

// PATCH: Status ändern (prep | live | paused | ended) oder { autoEndMin }, nur Lehrer.
// paused = Stunde unterbrochen: Raum bleibt komplett erhalten, Schüler sehen einen Hinweis, Fortsetzen = wieder live.
export async function PATCH(req: NextRequest) {
  const me = await who();
  if (me?.role !== 'teacher') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const b = await req.json();
  // Nachlauf fürs automatische Ende (Minuten nach Stundenende, 0 = aus)
  if (b && 'autoEndMin' in b && b.room === undefined) {
    const n = Number(b.autoEndMin);
    if (!Number.isFinite(n) || n < 0 || n > 600) return NextResponse.json({ error: 'bad' }, { status: 400 });
    await setAutoEndMin(n);
    return NextResponse.json({ autoEndMin: await getAutoEndMin() });
  }
  if (typeof b.room !== 'string' || !/^[a-zA-Z0-9_-]{1,40}$/.test(b.room) || !['prep', 'live', 'paused', 'ended'].includes(b.status))
    return NextResponse.json({ error: 'bad' }, { status: 400 });
  await setLessonStatus(b.room, b.status);
  if (b.status === 'paused') {
    const step = Number(await getKvValue(b.room, 'step')) || 0;
    const station = typeof b.station === 'string' ? b.station.slice(0, 120) : null;
    await writeKv(b.room, { session: 'paused', paused: false, pausedAt: { step, station, t: Date.now() } });
  } else if (b.status === 'live') {
    await writeKv(b.room, { session: 'live' });
    await markLessonHeld(b.room);
  }
  return NextResponse.json({ ok: true });
}

// DELETE ?room=x: Stunde ganz entfernen (nur Lehrer). Tafelbilder im Archiv bleiben.
export async function DELETE(req: NextRequest) {
  const me = await who();
  if (me?.role !== 'teacher') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const room = req.nextUrl.searchParams.get('room');
  if (!room || !/^[a-zA-Z0-9_-]{1,40}$/.test(room)) return NextResponse.json({ error: 'bad' }, { status: 400 });
  await deleteLesson(room);
  return NextResponse.json({ ok: true });
}
