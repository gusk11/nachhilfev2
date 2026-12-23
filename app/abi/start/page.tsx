import { redirect } from 'next/navigation';
import { aktuellerSpieler } from '@/lib/lernwelt/auth';
import { Auswahl } from './Auswahl';

export default async function StartSeite() {
  const s = await aktuellerSpieler();
  if (!s) redirect('/abi');
  return <Auswahl name={s.name} jahr={s.abi_jahr} faecher={s.faecher} />;
}
