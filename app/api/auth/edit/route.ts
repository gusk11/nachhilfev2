import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import crypto from 'crypto';
import { generatePINHash, generateStudentToken, generateTeacherToken } from '@/lib/auth';
import { createStudent, getStudents } from '@/lib/db';
import { EDIT_STUDENT, editModeOn } from '@/lib/edit-mode';

export const dynamic = 'force-dynamic';

export async function GET() {
  return NextResponse.json({ enabled: editModeOn(), student: editModeOn() ? EDIT_STUDENT : null });
}

export async function POST(req: NextRequest) {
  if (!editModeOn()) return NextResponse.json({ error: 'Nicht verfügbar' }, { status: 404 });
  const { role } = await req.json().catch(() => ({}));
  const jar = await cookies();
  if (role === 'teacher') {
    jar.set('auth_token', generateTeacherToken(), { httpOnly: true, maxAge: 86400, path: '/' });
    return NextResponse.json({ success: true, to: '/lehrer/dashboard' });
  }
  if (role === 'student') {
    const all = await getStudents();
    let s = all.find((x) => String(x.name).toLowerCase() === EDIT_STUDENT.toLowerCase() && String(x.name) === EDIT_STUDENT.toUpperCase())
      ?? all.find((x) => String(x.name).toLowerCase() === EDIT_STUDENT.toLowerCase());
    if (!s) {
      // Test-Schüler anlegen, mit zufälliger PIN (Login nur über diesen Knopf)
      const { hash, salt } = generatePINHash(crypto.randomBytes(12).toString('hex'));
      s = await createStudent(EDIT_STUDENT, hash, salt);
    }
    jar.set('auth_token', generateStudentToken(Number(s.id)), { httpOnly: true, maxAge: 86400, path: '/' });
    return NextResponse.json({ success: true, to: `/student/${s.id}` });
  }
  return NextResponse.json({ error: 'role fehlt' }, { status: 400 });
}
