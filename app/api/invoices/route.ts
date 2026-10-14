import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { verifyToken } from '@/lib/auth';
import {
  listInvoices,
  createInvoice,
  ensureInvoiceDraftsForPastLessons,
  getStudentHourlyRate,
} from '@/lib/db';

async function requireTeacher() {
  const cookieStore = await cookies();
  const token = cookieStore.get('auth_token')?.value;
  const decoded = verifyToken(token || '');
  if (!decoded || decoded.role !== 'teacher') return null;
  return decoded;
}

export async function GET() {
  try {
    if (!(await requireTeacher())) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    await ensureInvoiceDraftsForPastLessons();
    const rows = await listInvoices();
    return NextResponse.json(rows);
  } catch (e) {
    console.error('GET /api/invoices', e);
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    if (!(await requireTeacher())) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const body = await req.json();
    const studentId = Number(body.student_id);
    const lessonDate = String(body.lesson_date || '').slice(0, 10);
    const hours = Number(body.hours);
    if (!studentId || !lessonDate || !Number.isFinite(hours) || hours <= 0) {
      return NextResponse.json({ error: 'student_id, lesson_date und hours erforderlich' }, { status: 400 });
    }

    let amountCents: number;
    if (body.amount_cents != null && Number.isFinite(Number(body.amount_cents))) {
      amountCents = Math.round(Number(body.amount_cents));
    } else {
      const rate = (await getStudentHourlyRate(studentId)) ?? 0;
      amountCents = Math.round(rate * hours);
    }

    const row = await createInvoice({
      studentId,
      lessonDate,
      hours,
      amountCents,
      invoiceNumber: body.invoice_number ? String(body.invoice_number) : null,
      statusCreated: !!body.status_created,
      statusSent: !!body.status_sent,
      statusPaid: !!body.status_paid,
    });
    return NextResponse.json(row, { status: 201 });
  } catch (e) {
    console.error('POST /api/invoices', e);
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
