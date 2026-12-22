import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { verifyToken } from '@/lib/auth';
import { getLsStudent, putLsCfg } from '@/lib/lernreise-db';
import { cleanCfg } from '@/lib/learnsome-shop';

export const dynamic = 'force-dynamic';

// Lehrer: LearnSum-Einstellungen eines Schülers (Tagesziel, Sumi-Shop Beta)
async function teacher() {
  const me = verifyToken((await cookies()).get('auth_token')?.value ?? '');
  return !!me && me.role === 'teacher';
}

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!(await teacher())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  try {
    const id = Number((await params).id);
    return NextResponse.json({ cfg: cleanCfg((await getLsStudent(id)).cfg) });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!(await teacher())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  try {
    const id = Number((await params).id);
    if (!Number.isInteger(id)) return NextResponse.json({ error: 'bad' }, { status: 400 });
    const cfg = cleanCfg(await req.json());
    await putLsCfg(id, cfg);
    return NextResponse.json({ cfg });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
