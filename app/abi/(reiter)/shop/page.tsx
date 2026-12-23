import { aktuellerSpieler } from '@/lib/lernwelt/auth';
import { lw } from '@/lib/lernwelt/db';
import { zielItems } from '@/lib/lernwelt/themen';
import { Shop } from './Shop';

export default async function ShopSeite() {
  const s = (await aktuellerSpieler())!;
  const inventar = await lw()<{ item: string }[]>`select item from lw_inventar where spieler_id = ${s.id}`;
  return <Shop sums={s.sums} deko={s.deko} inventar={inventar.map((i) => i.item)} zielItems={zielItems(s.faecher)} />;
}
