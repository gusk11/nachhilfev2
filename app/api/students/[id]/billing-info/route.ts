import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { verifyToken } from '@/lib/auth';
import { getStudentBillingInfo, updateStudentBillingInfo } from '@/lib/db';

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
  const info = await getStudentBillingInfo(parseInt(id, 10));
  if (!info) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  return NextResponse.json(info);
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
  const patch: Parameters<typeof updateStudentBillingInfo>[1] = {};
  if ('recipient_name' in body) {
    const v = body.recipient_name;
    patch.recipient_name = v == null || String(v).trim() === '' ? null : String(v).trim();
  }
  if ('recipient_address' in body) {
    const v = body.recipient_address;
    patch.recipient_address = v == null || String(v).trim() === '' ? null : String(v).trim();
  }
  if ('grade' in body) {
    const v = body.grade;
    patch.grade = v == null || String(v).trim() === '' ? null : String(v).trim();
  }
  const next = await updateStudentBillingInfo(parseInt(id, 10), patch);
  if (!next) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  return NextResponse.json(next);
}
