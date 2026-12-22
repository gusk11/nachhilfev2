import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { verifyToken } from '@/lib/auth';
import { berlinDay, deleteLessonDay, listLessonDays, removeStudentFromLessonDay, updateLessonDay } from '@/lib/lernreise-db';

export const dynamic = 'force-dynamic';

// Gehaltene Stunden pro Tag (nur Lehrer): ansehen, Minuten ändern, Eintrag löschen.
async function teacher() {
  const token = (await cookies()).get('auth_token')?.value;
  const t = token ? verifyToken(token) : null;
  return t?.role === 'teacher';
}
const DAY = /^\d{4}-\d{2}-\d{2}$/;
const ROOM = /^[a-zA-Z0-9_-]{1,40}$/;

export async function GET(req: NextRequest) {
  if (!(await teacher())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const tage = Math.min(400, Math.max(1, Number(req.nextUrl.searchParams.get('tage')) || 60));
  try {
    return NextResponse.json({ days: await listLessonDays(berlinDay(Date.now() - tage * 86400e3), berlinDay()) });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  if (!(await teacher())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const b = await req.json().catch(() => ({}));
  const minutes = Math.round(Number(b.minutes));
  if (!ROOM.test(String(b.room)) || !DAY.test(String(b.day)) || !(minutes >= 5 && minutes <= 600))
    return NextResponse.json({ error: 'bad' }, { status: 400 });
  await updateLessonDay(b.room, b.day, minutes);
  return NextResponse.json({ ok: true });
}

export async function DELETE(req: NextRequest) {
  if (!(await teacher())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const room = req.nextUrl.searchParams.get('room') ?? '';
  const day = req.nextUrl.searchParams.get('day') ?? '';
  if (!ROOM.test(room) || !DAY.test(day)) return NextResponse.json({ error: 'bad' }, { status: 400 });
  // ?student=ID: nur diesen Schüler nicht abrechnen
  const student = Number(req.nextUrl.searchParams.get('student'));
  if (Number.isInteger(student) && student > 0) await removeStudentFromLessonDay(room, day, student);
  else await deleteLessonDay(room, day);
  return NextResponse.json({ ok: true });
}
