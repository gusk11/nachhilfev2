import { aktuellerSpieler } from '@/lib/lernwelt/auth';
import { Katalog } from './Katalog';

export default async function UebenSeite() {
  const s = (await aktuellerSpieler())!;
  return <Katalog faecher={s.faecher} />;
}
