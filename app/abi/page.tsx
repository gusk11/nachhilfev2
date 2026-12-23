import { redirect } from 'next/navigation';
import { aktuellerSpieler, gastAnlegen } from '@/lib/lernwelt/auth';
import { MIT_ANMELDUNG, SPRUCH } from '@/lib/lernwelt/marke';
import { Mascot } from '@/app/components/Mascot';
import { Werbung } from '@/app/components/lernwelt/Teile';
import { Anmeldung } from './Anmeldung';

async function loslegen() {
  'use server';
  if (MIT_ANMELDUNG) return;
  if (!(await aktuellerSpieler())) await gastAnlegen();
  redirect('/abi/start');
}

export default async function AbiStart() {
  const s = await aktuellerSpieler();
  if (s) redirect(s.abi_jahr ? '/abi/heute' : '/abi/start');
  return (
    <main className="max-w-md mx-auto p-5 flex flex-col gap-5">
      <div className="flex flex-col items-center text-center pt-6">
        <Mascot size={110} expression="joy" />
        <h1 className="text-3xl mt-3" style={{ fontFamily: 'var(--f-head)' }}>
          LearnSum
        </h1>
        <p className="text-[var(--muted)] mt-1">{SPRUCH}</p>
      </div>
      {MIT_ANMELDUNG ? (
        <Anmeldung />
      ) : (
        <form action={loslegen} className="grid">
          <button className="okto-dark py-3 rounded-xl font-medium">Los geht’s</button>
        </form>
      )}
      <Werbung />
    </main>
  );
}
