import { redirect } from 'next/navigation';
import { aktuellerSpieler } from '@/lib/lernwelt/auth';
import { Mascot } from '@/app/components/Mascot';
import { Werbung } from '@/app/components/lernwelt/Teile';
import { Anmeldung } from './Anmeldung';

export default async function AbiStart() {
  const s = await aktuellerSpieler();
  if (s) redirect(s.abi_jahr ? '/abi/pfade' : '/abi/start');
  return (
    <main className="max-w-md mx-auto p-5 flex flex-col gap-5">
      <div className="flex flex-col items-center text-center pt-6">
        <Mascot size={110} expression="joy" />
        <h1 className="text-3xl mt-3" style={{ fontFamily: 'var(--f-head)' }}>
          LearnSum Abi
        </h1>
        <p className="text-[var(--muted)] mt-1">Mathe und Chemie fürs Abi in Sachsen. Kostenlos. Mit Sumi.</p>
      </div>
      <Anmeldung />
      <Werbung />
    </main>
  );
}
