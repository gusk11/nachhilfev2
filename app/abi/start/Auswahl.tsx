'use client';

import { rufname } from '@/lib/lernwelt/marke';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { MascotSay } from '@/app/components/Mascot';
import { GlassIcon } from '@/app/components/GlassEffect';

type K = 'GK' | 'LK';

// Abi-Jahre: das laufende Schuljahr und das nächste (ab August zählt das neue Schuljahr)
function jahre() {
  const d = new Date();
  const j = d.getFullYear() + (d.getMonth() >= 7 ? 1 : 0);
  return [j, j + 1];
}

export function Auswahl({ name, jahr, faecher }: { name: string; jahr: number | null; faecher: Record<string, K> }) {
  const router = useRouter();
  const [abi, setAbi] = useState<number | null>(jahr ?? null);
  const [f, setF] = useState<Record<string, K | null>>({ mathe: faecher.mathe ?? 'GK', chemie: faecher.chemie ?? null });
  const [fehler, setFehler] = useState('');

  async function speichern() {
    setFehler('');
    const r = await fetch('/api/abi/profil', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ abi_jahr: abi, faecher: f }) });
    if (!r.ok) return setFehler((await r.json()).fehler ?? 'Speichern ging nicht.');
    router.replace('/abi/heute');
    router.refresh();
  }

  return (
    <main className="max-w-md mx-auto p-5 flex flex-col gap-5">
      <MascotSay expression="curious" size={56}>
        Hi{rufname(name) && ` ${rufname(name)}`}! Zwei kurze Fragen, dann passe ich alles an dich an.
      </MascotSay>
      <section className="bg-white border border-[var(--line)] rounded-2xl p-5">
        <div className="font-semibold mb-3">Wann schreibst du Abi?</div>
        <div className="flex gap-2">
          {jahre().map((j) => (
            <button key={j} onClick={() => setAbi(j)} className={`flex-1 text-center py-3 rounded-xl border font-semibold ${abi === j ? 'bg-[#2f6f84] text-white border-[#2f6f84]' : 'border-[var(--line)]'}`}>
              {j}
            </button>
          ))}
        </div>
      </section>
      <section className="bg-white border border-[var(--line)] rounded-2xl p-5 grid gap-3">
        <div className="font-semibold">Welche Fächer, welcher Kurs?</div>
        {(['mathe', 'chemie'] as const).map((fach) => {
          const k = f[fach];
          return (
            <div key={fach} className="flex items-center gap-3 rounded-xl border border-[var(--line)] p-3">
              <GlassIcon size="sm" tone={fach === 'mathe' ? 'petrol' : 'gold'} icon={<span className="font-bold text-sm">{fach === 'mathe' ? 'Σ' : 'H⁺'}</span>} />
              <span className="flex-1 font-medium">{fach === 'mathe' ? 'Mathe' : 'Chemie'}</span>
              <span className="flex rounded-lg bg-[#efeee9] p-0.5 text-sm">
                {(['GK', 'LK'] as K[]).map((x) => (
                  <button key={x} onClick={() => setF({ ...f, [fach]: x })} className={`px-3 py-1 rounded-md ${x === k ? 'bg-white shadow font-semibold' : 'text-[var(--muted)]'}`}>
                    {x}
                  </button>
                ))}
              </span>
              <button
                aria-label={k ? 'abwählen' : 'auswählen'}
                onClick={() => setF({ ...f, [fach]: k ? null : 'GK' })}
                className={`w-6 h-6 rounded-md grid place-items-center text-white ${k ? 'bg-[#2f6f84]' : 'border border-[var(--line)]'}`}
              >
                {k ? '✓' : ''}
              </button>
            </div>
          );
        })}
      </section>
      {fehler && <p className="text-sm text-[#b23a2a]">{fehler}</p>}
      <button disabled={!abi || (!f.mathe && !f.chemie)} onClick={speichern} className="okto-dark py-3 rounded-xl font-medium disabled:opacity-40">
        Weiter
      </button>
    </main>
  );
}
