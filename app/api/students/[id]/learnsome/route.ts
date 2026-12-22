import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { verifyToken } from '@/lib/auth';
import { getLsStudent, getLsTime, putLsCfg, putLsShop } from '@/lib/lernreise-db';
import { cleanCfg, cleanShop, itemById, sums } from '@/lib/learnsome-shop';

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
    const ls = await getLsStudent(id);
    const shop = cleanShop(ls.shop);
    const { total } = await getLsTime(id, '');
    return NextResponse.json({ cfg: cleanCfg(ls.cfg), sums: sums(total, shop), awards: shop.awards.slice(-8).reverse(), owned: shop.owned });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!(await teacher())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  try {
    const id = Number((await params).id);
    if (!Number.isInteger(id)) return NextResponse.json({ error: 'bad' }, { status: 400 });
    const b = await req.json();
    // Item schenken (z. B. Newtons Apfel für eine starke Mechanik-Stunde); landet im Schrank und wird angezogen
    if (b && typeof b.gift === 'object') {
      const it = itemById(String(b.gift.item));
      if (!it) return NextResponse.json({ error: 'bad' }, { status: 400 });
      const ls = await getLsStudent(id);
      const shop = cleanShop(ls.shop);
      if (!shop.owned.includes(it.id)) shop.owned.push(it.id);
      shop.equipped[it.slot] = it.id;
      const why = String(b.gift.why ?? '').trim().slice(0, 80);
      shop.awards = [...shop.awards, { n: 0, why: `Geschenk: ${it.name}${why ? ` · ${why}` : ''}`, at: Date.now() }].slice(-50);
      await putLsShop(id, shop);
      const { total } = await getLsTime(id, '');
      return NextResponse.json({ sums: sums(total, shop), awards: shop.awards.slice(-8).reverse(), owned: shop.owned });
    }
    // Sums vergeben (für die Stunde, einen Test …); negative Zahlen ziehen ab
    if (b && typeof b.award === 'object') {
      const n = Math.round(Number(b.award.n));
      if (!Number.isFinite(n) || n === 0 || Math.abs(n) > 1000) return NextResponse.json({ error: 'bad' }, { status: 400 });
      const ls = await getLsStudent(id);
      const shop = cleanShop(ls.shop);
      shop.bonus += n;
      shop.awards = [...shop.awards, { n, why: String(b.award.why ?? '').slice(0, 120), at: Date.now() }].slice(-50);
      await putLsShop(id, shop);
      const { total } = await getLsTime(id, '');
      return NextResponse.json({ sums: sums(total, shop), awards: shop.awards.slice(-8).reverse(), owned: shop.owned });
    }
    const cfg = cleanCfg(b);
    await putLsCfg(id, cfg);
    return NextResponse.json({ cfg });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
