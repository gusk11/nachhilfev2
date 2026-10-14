import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { put } from '@vercel/blob';
import { verifyToken } from '@/lib/auth';
import { getInvoice, setInvoiceFile } from '@/lib/db';
import { deleteBlob } from '@/lib/blob';

async function requireTeacher() {
  const cookieStore = await cookies();
  const token = cookieStore.get('auth_token')?.value;
  const decoded = verifyToken(token || '');
  if (!decoded || decoded.role !== 'teacher') return null;
  return decoded;
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    if (!(await requireTeacher())) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const { id } = await params;
    const invoiceId = parseInt(id, 10);
    const existing = await getInvoice(invoiceId);
    if (!existing) return NextResponse.json({ error: 'Not found' }, { status: 404 });

    const formData = await req.formData();
    const file = formData.get('file') as File | null;
    if (!file) return NextResponse.json({ error: 'Keine Datei' }, { status: 400 });
    if (!file.name.toLowerCase().endsWith('.pdf')) {
      return NextResponse.json({ error: 'Nur PDF-Dateien erlaubt' }, { status: 400 });
    }

    const fileKey = `invoices/${invoiceId}/${Date.now()}-${file.name}`;
    const blob = await put(fileKey, file, { access: 'public' });

    if (existing.file_key) await deleteBlob(existing.file_key);
    const updated = await setInvoiceFile(invoiceId, blob.url, file.name);
    return NextResponse.json(updated);
  } catch (e) {
    console.error('POST /api/invoices/[id]/file', e);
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
    if (!existing) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    if (existing.file_key) await deleteBlob(existing.file_key);
    const updated = await setInvoiceFile(invoiceId, null, null);
    return NextResponse.json(updated);
  } catch (e) {
    console.error('DELETE /api/invoices/[id]/file', e);
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
