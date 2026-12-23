import { redirect } from 'next/navigation';
import { aktuellerSpieler } from '@/lib/lernwelt/auth';
import { Leiste } from '@/app/components/lernwelt/Teile';
import { DekoMerken } from './DekoMerken';
import { Kopfzeile } from './Kopfzeile';

export default async function ReiterLayout({ children }: { children: React.ReactNode }) {
  const s = await aktuellerSpieler();
  if (!s) redirect('/abi');
  if (!s.abi_jahr) redirect('/abi/start');
  const kuerzel = s.name.split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase();
  return (
    <div className="min-h-[100dvh] flex flex-col md:grid md:grid-cols-[208px_minmax(0,1fr)]">
      <div className="min-w-0 flex-1 flex flex-col md:order-2">
        <Kopfzeile sums={s.sums} kuerzel={kuerzel} />
        <main className="flex-1 w-full max-w-5xl mx-auto p-4 md:p-6 flex flex-col gap-3">{children}</main>
      </div>
      <Leiste />
      <DekoMerken deko={s.deko} />
    </div>
  );
}
