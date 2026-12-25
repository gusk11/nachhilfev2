import { NextRequest, NextResponse } from 'next/server';
import { deleteKonto, fremdeSitzungWeg, getKonto, ich, kontoPruefen, listKonten, nameOk, pinOk, setKonto } from '@/lib/lernpfade-bruecke';

export const dynamic = 'force-dynamic';

// GET ?me=1 -> { konto, name }: hat der angemeldete Nutzer ein Lernpfade-Konto hinterlegt?
// GET       -> { konten: [{ studentId, name, fehler, updated }] } (nur Lehrer, nie die PIN)
export async function GET(req: NextRequest) {
  try {
    const me = await ich();
    if (!me) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    await fremdeSitzungWeg(me.id); // Nutzerwechsel am selben Gerät: alte Lernpfade-Sitzung nicht weiterreichen
    if (req.nextUrl.searchParams.get('me')) {
      const k = await getKonto(me.id);
      return NextResponse.json({ konto: !!k, name: k?.name ?? null });
    }
    if (!me.teacher) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    return NextResponse.json({ konten: await listKonten() });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}

// POST { studentId (0 = Lehrer), name, pin } -> speichern und einmal prüfen (nur Lehrer)
export async function POST(req: NextRequest) {
  const me = await ich();
  if (!me?.teacher) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  try {
    const b = await req.json();
    const id = Number(b.studentId);
    const name = String(b.name ?? '');
    const pin = String(b.pin ?? '');
    if (!Number.isInteger(id) || id < 0) return NextResponse.json({ error: 'Schüler fehlt.' }, { status: 400 });
    if (!nameOk(name)) return NextResponse.json({ error: 'Der Name braucht 2 bis 24 Zeichen (Buchstaben, Ziffern, Leerzeichen, . _ -).' }, { status: 400 });
    if (!pinOk(pin)) return NextResponse.json({ error: 'Die PIN hat genau 4 Ziffern.' }, { status: 400 });
    await setKonto(id, name, pin);
    const p = await kontoPruefen(id);
    return NextResponse.json({ ok: true, geprueft: p.ok, hinweis: p.fehler ?? null, konto: await getKonto(id) });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}

// DELETE ?studentId=… (nur Lehrer). Das Konto in der Lernpfade-App bleibt bestehen, wir vergessen nur die Zugangsdaten.
export async function DELETE(req: NextRequest) {
  const me = await ich();
  if (!me?.teacher) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  try {
    const id = Number(req.nextUrl.searchParams.get('studentId'));
    if (!Number.isInteger(id) || id < 0) return NextResponse.json({ error: 'Schüler fehlt.' }, { status: 400 });
    await deleteKonto(id);
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
