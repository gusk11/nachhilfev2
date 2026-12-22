import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { verifyToken } from '@/lib/auth';
import { addLsTime, getLsTime } from '@/lib/lernreise-db';

export const dynamic = 'force-dynamic';

// Lernzeit im Feed: Der Browser meldet etwa alle 30 Sekunden, wie lange aktiv gelernt wurde.
export async function POST(req: NextRequest) {
  try {
    const me = verifyToken((await cookies()).get('auth_token')?.value ?? '');
    if (!me || me.role !== 'student') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const id = Number(me.studentId);
    const b = await req.json();
    const day = typeof b.day === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(b.day) ? b.day : null;
    const sec = Math.round(Number(b.sec));
    if (!Number.isInteger(id) || !day || !Number.isFinite(sec) || sec <= 0) return NextResponse.json({ error: 'bad' }, { status: 400 });
    await addLsTime(id, day, Math.min(sec, 60));
    return NextResponse.json(await getLsTime(id, day));
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
