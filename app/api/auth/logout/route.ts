import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { lernpfadeAbmelden } from '@/lib/lernpfade-bruecke';

export async function POST() {
  const cookieStore = await cookies();
  cookieStore.delete('auth_token');
  // eingebundene Lernpfade-App: deren Sitzung nicht beim nächsten Nutzer dieses Geräts lassen
  await lernpfadeAbmelden().catch(() => {});
  return NextResponse.json({ success: true });
}
