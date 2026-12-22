import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { verifyToken } from '@/lib/auth';
import { getLsStudent, getLsTime, liveLessonsFor, putLsShop } from '@/lib/lernreise-db';
import { cleanCfg, cleanShop, itemById, sums } from '@/lib/learnsome-shop';

export const dynamic = 'force-dynamic';

// Sumi-Shop (Beta): kaufen und anziehen. Nur für Schüler, bei denen der Lehrer die Beta angeschaltet hat.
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
    const it = typeof b.item === 'string' ? itemById(b.item) : undefined;
    if (!it) return NextResponse.json({ error: 'unbekannt' }, { status: 400 });
    if (b.action === 'buy') {
      if (!shop.owned.includes(it.id)) {
        const { total } = await getLsTime(id, '');
        if (sums(total, shop) < it.price) return NextResponse.json({ error: 'Zu wenige Sums' }, { status: 400 });
        shop.owned.push(it.id);
        shop.spent += it.price;
      }
      shop.equipped[it.slot] = it.id;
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
