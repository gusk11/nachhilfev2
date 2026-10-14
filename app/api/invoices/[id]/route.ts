import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { verifyToken } from '@/lib/auth';
import { updateInvoice, deleteInvoice, getInvoice } from '@/lib/db';
import { deleteBlob } from '@/lib/blob';

async function requireTeacher() {
  const cookieStore = await cookies();
  const token = cookieStore.get('auth_token')?.value;
  const decoded = verifyToken(token || '');
  if (!decoded || decoded.role !== 'teacher') return null;
  return decoded;
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    if (!(await requireTeacher())) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const { id } = await params;
    const invoiceId = parseInt(id, 10);
    const body = await req.json();

    const patch: Parameters<typeof updateInvoice>[1] = {};
    if ('invoice_number' in body) {
      const v = body.invoice_number;
      patch.invoiceNumber = v == null || v === '' ? null : String(v);
    }
    if ('lesson_date' in body) patch.lessonDate = String(body.lesson_date).slice(0, 10);
    if ('hours' in body) patch.hours = Number(body.hours);
    if ('amount_cents' in body) patch.amountCents = Math.round(Number(body.amount_cents));
    if ('status_created' in body) patch.statusCreated = !!body.status_created;
    if ('status_sent' in body) patch.statusSent = !!body.status_sent;
    if ('status_paid' in body) patch.statusPaid = !!body.status_paid;
    if ('student_id' in body) patch.studentId = Number(body.student_id);

    const updated = await updateInvoice(invoiceId, patch);
    if (!updated) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    return NextResponse.json(updated);
  } catch (e) {
    console.error('PATCH /api/invoices/[id]', e);
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    if (!(await requireTeacher())) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const { id } = await params;
    const invoiceId = parseInt(id, 10);
    const existing = await getInvoice(invoiceId);
    const row = await deleteInvoice(invoiceId);
    if (existing?.file_key) {
      await deleteBlob(existing.file_key);
    }
    if (!row) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error('DELETE /api/invoices/[id]', e);
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
