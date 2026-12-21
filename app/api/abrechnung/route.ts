import { NextRequest, NextResponse } from 'next/server';
import { berlinDay, listLessonDays } from '@/lib/lernreise-db';
import { getStudents } from '@/lib/db';

export const dynamic = 'force-dynamic';

// Schnittstelle für die automatische Abrechnung durch Claude, ohne Zugangsschlüssel.
// Liefert bewusst nur Datum, Minuten und Schüler-Kürzel: keine Namen, keine Titel, keine Beträge, keine Adressen.
// Welches Kürzel zu welchem Schüler und welcher Rechnung gehört, weiß nur Claude.
const DAY = /^\d{4}-\d{2}-\d{2}$/;

export async function GET(req: NextRequest) {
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
