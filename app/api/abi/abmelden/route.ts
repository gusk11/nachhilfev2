import { NextResponse } from 'next/server';
import { sitzungBeenden } from '@/lib/lernwelt/auth';

export async function POST() {
  await sitzungBeenden();
  return NextResponse.json({ ok: true });
}
