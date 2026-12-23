import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { verifyToken } from '@/lib/auth';
import { getStudent } from '@/lib/db';
import { getLsStudent, getLsTime, liveLessonsFor, putLsShop, within } from '@/lib/lernreise-db';
import { boxById, cleanCfg, cleanShop, drawBox, itemById, sums } from '@/lib/learnsome-shop';

export const dynamic = 'force-dynamic';

// Schnell fürs Dashboard: nur Sumis Sachen, Vorname und ob gerade eine Stunde läuft (ohne die Decks)
export async function GET(req: NextRequest) {
  try {
    const me = verifyToken((await cookies()).get('auth_token')?.value ?? '');
    if (!me || me.role !== 'student') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const id = Number(me.studentId);
    const dayQ = req.nextUrl.searchParams.get('day') ?? '';
    const day = /^\d{4}-\d{2}-\d{2}$/.test(dayQ) ? dayQ : new Date().toISOString().slice(0, 10);
    const [ls, st, live, time] = await Promise.all([
      getLsStudent(id),
      within(getStudent(id), 6000, null),
      within(liveLessonsFor(id).then((l) => l.length > 0), 6000, false),
      within(getLsTime(id, day), 6000, null as { total: number; today: number } | null),
    ]);
    return NextResponse.json({ name: st?.name ?? '', live, time, shop: cleanCfg(ls.cfg).beta ? cleanShop(ls.shop) : null });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}

// Sumi-Shop (Beta): kaufen, Kisten öffnen und anziehen. Nur für Schüler, bei denen der Lehrer die Beta angeschaltet hat.
export async function POST(req: NextRequest) {
  try {
    const me = verifyToken((await cookies()).get('auth_token')?.value ?? '');
    if (!me || me.role !== 'student') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const id = Number(me.studentId);
    const ls = await getLsStudent(id);
    if (!cleanCfg(ls.cfg).beta) return NextResponse.json({ error: 'Shop ist nicht freigeschaltet' }, { status: 403 });
    if ((await liveLessonsFor(id)).length) return NextResponse.json({ error: 'Während der Stunde ist der Shop geschlossen' }, { status: 423 });
    const shop = cleanShop(ls.shop);
    const b = await req.json();
    // Kiste: der Server würfelt das Item, es wird gleich angezogen
    if (b.action === 'box') {
      const box = typeof b.box === 'string' ? boxById(b.box) : undefined;
      if (!box) return NextResponse.json({ error: 'unbekannt' }, { status: 400 });
      const { total } = await getLsTime(id, '');
      if (sums(total, shop) < box.price) return NextResponse.json({ error: 'Zu wenige Sums' }, { status: 400 });
      const won = drawBox(box, shop.owned);
      if (!won) return NextResponse.json({ error: 'Du hast schon alles!' }, { status: 400 });
      shop.owned.push(won.id);
      shop.spent += box.price;
      shop.equipped[won.slot] = won.id;
      await putLsShop(id, shop);
      return NextResponse.json({ shop, won: won.id });
    }
    const it = typeof b.item === 'string' ? itemById(b.item) : undefined;
    if (!it) return NextResponse.json({ error: 'unbekannt' }, { status: 400 });
    if (b.action === 'buy') {
      // Einzelkauf gibt es nicht mehr: Sachen kommen nur aus Kisten
      return NextResponse.json({ error: 'Sachen gibt es nur aus Kisten' }, { status: 400 });
    } else if (b.action === 'equip') {
      if (!shop.owned.includes(it.id)) return NextResponse.json({ error: 'nicht gekauft' }, { status: 400 });
      if (shop.equipped[it.slot] === it.id) delete shop.equipped[it.slot];
      else shop.equipped[it.slot] = it.id;
    } else return NextResponse.json({ error: 'bad' }, { status: 400 });
    await putLsShop(id, shop);
    return NextResponse.json({ shop });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
