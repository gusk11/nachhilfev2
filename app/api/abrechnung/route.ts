import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { berlinDay, listLessonDays } from '@/lib/lernreise-db';
import { getStudents } from '@/lib/db';

export const dynamic = 'force-dynamic';

// Schnittstelle für die automatische Abrechnung durch Claude.
// Liefert nur, welche Stunde an welchem Tag wie lange stattgefunden hat, mit Schüler-Kürzeln.
// Keine Beträge, keine Adressen. Zugang nur mit dem Schlüssel aus der Vercel-Variable ABRECHNUNG_TOKEN
// (Header "Authorization: Bearer …"). Ist die Variable nicht gesetzt, gibt es die Schnittstelle nicht.
const DAY = /^\d{4}-\d{2}-\d{2}$/;

function erlaubt(req: NextRequest) {
  const soll = process.env.ABRECHNUNG_TOKEN ?? '';
  if (soll.length < 24) return null; // abgeschaltet
  const ist = (req.headers.get('authorization') ?? '').replace(/^Bearer\s+/i, '');
  const h = (s: string) => crypto.createHash('sha256').update(s).digest();
  return crypto.timingSafeEqual(h(ist), h(soll));
}

export async function GET(req: NextRequest) {
  const ok = erlaubt(req);
  if (ok === null) return NextResponse.json({ error: 'Nicht verfügbar' }, { status: 404 });
  if (!ok) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const sp = req.nextUrl.searchParams;
  const bis = DAY.test(sp.get('bis') ?? '') ? (sp.get('bis') as string) : berlinDay();
  const von = DAY.test(sp.get('von') ?? '') ? (sp.get('von') as string) : berlinDay(Date.now() - 14 * 86400e3);
  try {
    const [days, students] = await Promise.all([listLessonDays(von, bis), getStudents()]);
    const kuerzel = new Map(students.map((s) => [Number(s.id), String(s.name)]));
    return NextResponse.json(
      {
        von,
        bis,
        stunden: days
          .sort((a, b) => a.day.localeCompare(b.day))
          .map((d) => ({
            datum: d.day,
            stunde: d.room,
            titel: d.title,
            minuten: d.minutes,
            schueler: d.studentIds.map((id) => ({ id, kuerzel: kuerzel.get(id) ?? `#${id}` })),
          })),
      },
      { headers: { 'Cache-Control': 'no-store' } },
    );
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
