import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { verifyToken } from '@/lib/auth';
import { getStudentHourlyRate, updateStudentHourlyRate } from '@/lib/db';

async function requireTeacher() {
  const cookieStore = await cookies();
  const token = cookieStore.get('auth_token')?.value;
  const decoded = verifyToken(token || '');
  if (!decoded || decoded.role !== 'teacher') return null;
  return decoded;
}

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await requireTeacher())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const { id } = await params;
  const rate = await getStudentHourlyRate(parseInt(id, 10));
  return NextResponse.json({ hourly_rate_cents: rate });
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await requireTeacher())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const { id } = await params;
  const body = await req.json();
  let rate: number | null = null;
  if (body.hourly_rate_cents != null && body.hourly_rate_cents !== '') {
    const n = Number(body.hourly_rate_cents);
    if (!Number.isFinite(n) || n < 0) {
      return NextResponse.json({ error: 'Ungültiger Stundensatz' }, { status: 400 });
    }
    rate = Math.round(n);
  }
  await updateStudentHourlyRate(parseInt(id, 10), rate);
  return NextResponse.json({ ok: true, hourly_rate_cents: rate });
}
