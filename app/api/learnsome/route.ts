import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { verifyToken } from '@/lib/auth';
import { decksForStudent } from '@/lib/learnsome-decks';
import { getProgress, putProgress, getCardStates, getReviewTimes, getLsStudent, getLsTime, liveLessonsFor, within } from '@/lib/lernreise-db';
import { cleanCfg, cleanShop } from '@/lib/learnsome-shop';
import { getStudent } from '@/lib/db';

export const dynamic = 'force-dynamic';

async function studentFrom(req: NextRequest) {
  const token = (await cookies()).get('auth_token')?.value;
  const me = token ? verifyToken(token) : null;
  if (!me) return null;
  // Schüler sehen nur ihre eigenen Decks; der Lehrer darf ?student=<id> ansehen
  const id = me.role === 'teacher' ? Number(req.nextUrl.searchParams.get('student')) : Number(me.studentId);
  if (!Number.isInteger(id)) return null;
  const st = await getStudent(id);
  return st ? { id, name: st.name as string } : null;
}

export async function GET(req: NextRequest) {
  try {
    const t0 = Date.now();
    const ms: Record<string, number> = {};
    const mess = <T,>(name: string, p: Promise<T>) => p.finally(() => (ms[name] = Date.now() - t0));
    const st = await mess('schueler', studentFrom(req));
    if (!st) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const dayQ = req.nextUrl.searchParams.get('day') ?? '';
    const day = /^\d{4}-\d{2}-\d{2}$/.test(dayQ) ? dayQ : new Date().toISOString().slice(0, 10);
    const [{ decks, weak }, progress, cards, reviews, ls, time, live] = await Promise.all([
      mess('decks', decksForStudent(st.id, st.name)),
      mess('fortschritt', within(getProgress(st.id), 6000, {})),
      mess('karten', getCardStates(st.id)),
      mess('verlauf', within(getReviewTimes(st.id), 6000, [] as number[])),
      mess('einstellungen', within(getLsStudent(st.id), 6000, { cfg: {}, shop: {} } as { cfg: unknown; shop: unknown })),
      mess('zeit', within(getLsTime(st.id, day), 6000, { total: 0, today: 0 })),
      mess('live', within(liveLessonsFor(st.id).then((l) => l.length > 0), 6000, false)),
    ]);
    const cfg = cleanCfg(ls.cfg);
    // Zeitmessung im Browser unter Netzwerk → Timing sichtbar und in der Antwort, zur Fehlersuche
    const timing = Object.entries(ms).map(([k, v]) => `${k};dur=${v}`).join(', ');
    return NextResponse.json(
      { name: st.name, decks, weak, progress, cards, reviews, cfg, time, live, shop: cfg.beta ? cleanShop(ls.shop) : null, ms },
      { headers: { 'Server-Timing': timing } },
    );
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const st = await studentFrom(req);
    if (!st) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const b = await req.json();
    if (typeof b.deck !== 'string' || !/^[a-zA-Z0-9_-]{1,60}$/.test(b.deck) || JSON.stringify(b.state ?? {}).length > 20000)
      return NextResponse.json({ error: 'bad' }, { status: 400 });
    await putProgress(st.id, b.deck, b.state ?? {});
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
