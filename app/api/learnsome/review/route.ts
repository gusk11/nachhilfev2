import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { verifyToken } from '@/lib/auth';
import { decksForStudent } from '@/lib/learnsome-decks';
import { getCardState, saveReview } from '@/lib/lernreise-db';
import { getStudent } from '@/lib/db';
import { KEY_RE, reviewItems, review, type CardState } from '@/lib/srs';

export const dynamic = 'force-dynamic';

// Eine Bewertung speichern. Der neue FSRS-Stand wird hier auf dem Server berechnet.
// Nur Schüler selbst bewerten; der Lehrer schaut nur zu.
export async function POST(req: NextRequest) {
  try {
    const token = (await cookies()).get('auth_token')?.value;
    const me = token ? verifyToken(token) : null;
    if (!me || me.role !== 'student') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const id = Number(me.studentId);
    const st = Number.isInteger(id) ? await getStudent(id) : null;
    if (!st) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const b = await req.json();
    const rating = b.rating === 1 || b.rating === 3 ? (b.rating as 1 | 3) : null;
    if (typeof b.key !== 'string' || !KEY_RE.test(b.key) || !rating) return NextResponse.json({ error: 'bad' }, { status: 400 });
    // nur Karten, die es in den eigenen Decks wirklich gibt
    if (!reviewItems((await decksForStudent(id, st.name as string)).decks).some((i) => i.key === b.key)) return NextResponse.json({ error: 'unknown card' }, { status: 404 });

    const now = Date.now();
    const next = review((await getCardState(id, b.key)) as CardState | null, rating, now);
    await saveReview(id, b.key, rating, next, now);
    return NextResponse.json({ key: b.key, state: next });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
