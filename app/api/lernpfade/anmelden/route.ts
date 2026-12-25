import { NextRequest, NextResponse } from 'next/server';
import { ich, lernpfadeAnmelden, zielOk } from '@/lib/lernpfade-bruecke';

export const dynamic = 'force-dynamic';

const seite = (text: string, status = 200) =>
  new NextResponse(
    `<!doctype html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>LearnSum Lernpfade</title>
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;font-family:system-ui,sans-serif;background:#f6f3ec;color:#1f2d33}main{max-width:26rem;padding:1.5rem;text-align:center;line-height:1.5}a{color:#2f6f84}</style></head>
<body><main><h1 style="font-size:1.3rem">Lernpfade</h1><p>${text}</p><p><a href="/">Zurück zu LearnSum</a></p></main></body></html>`,
    { status, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } },
  );

// GET ?weiter=/abi/…  -> in der Lernpfade-App anmelden (Konto des bei uns angemeldeten Nutzers), dann dorthin weiterleiten.
// Ohne hinterlegtes Konto geht es nur zu den offenen Seiten (Labor, Vorschau).
export async function GET(req: NextRequest) {
  const weiter = zielOk(req.nextUrl.searchParams.get('weiter')) ?? '/abi';
  const me = await ich();
  if (!me) return NextResponse.redirect(new URL('/', req.url), 303);
  try {
    const a = await lernpfadeAnmelden(me.id);
    const abi = weiter.startsWith('/abi');
    if (!a.ok && abi) return seite(a.fehler + (me.teacher ? ' Bitte im Dashboard unter „Lernpfade-Konten“ prüfen.' : ' Sag bitte Gustav Bescheid.'), 409);
    if (a.ok && !a.konto && abi) return seite(me.teacher ? 'Es ist noch kein Beispielkonto hinterlegt (Dashboard → „Lernpfade-Konten“).' : 'Für dich ist noch kein Lernpfade-Konto hinterlegt. Sag bitte Gustav Bescheid.', 404);
    return NextResponse.redirect(new URL(weiter, req.url), 303);
  } catch {
    return seite('Die Anmeldung in den Lernpfaden hat gerade nicht geklappt. Bitte später noch einmal versuchen.', 502);
  }
}

// POST -> dasselbe ohne Weiterleitung, für die Live-Stunde: { ok, konto, name?, faecher?, eingerichtet?, fehler? }
export async function POST() {
  const me = await ich();
  if (!me) return NextResponse.json({ ok: true, konto: false, gast: true });
  try {
    return NextResponse.json(await lernpfadeAnmelden(me.id), { headers: { 'Cache-Control': 'no-store' } });
  } catch {
    return NextResponse.json({ ok: false, konto: true, fehler: 'Die Anmeldung in den Lernpfaden hat gerade nicht geklappt.' });
  }
}
