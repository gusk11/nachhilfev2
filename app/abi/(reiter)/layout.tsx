import { redirect } from 'next/navigation';
import { aktuellerSpieler } from '@/lib/lernwelt/auth';
import { Leiste } from '@/app/components/lernwelt/Teile';
import { Kopfzeile } from './Kopfzeile';

export default async function ReiterLayout({ children }: { children: React.ReactNode }) {
  const s = await aktuellerSpieler();
  if (!s) redirect('/abi');
  if (!s.abi_jahr) redirect('/abi/start');
  const kuerzel = s.name.split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase();
  return (
    <div className="max-w-md mx-auto min-h-[100dvh] flex flex-col">
      <Kopfzeile sums={s.sums} kuerzel={kuerzel} />
      <main className="flex-1 p-4 flex flex-col gap-3">{children}</main>
      <Leiste />
    </div>
  );
}
