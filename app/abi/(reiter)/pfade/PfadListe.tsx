'use client';

/* eslint-disable @next/next/no-img-element */
import Link from 'next/link';
import { useState } from 'react';
import { GlassIcon } from '@/app/components/GlassEffect';
import { Werbung } from '@/app/components/lernwelt/Teile';

type P = { id: string; titel: string; stufe: string; item: string | null; stationen: number; fertig: number };
type F = { fach: string; kurs: string; pfade: P[] };

export function PfadListe({ faecher }: { faecher: F[] }) {
  const [i, setI] = useState(0);
  const f = faecher[i] ?? faecher[0];
  return (
    <>
      {faecher.length > 1 && (
        <div className="flex rounded-xl bg-[#efeee9] p-1 text-sm font-medium">
          {faecher.map((x, k) => (
            <button key={x.fach} onClick={() => setI(k)} className={`flex-1 text-center py-2 rounded-lg ${k === i ? 'bg-white shadow' : 'text-[var(--muted)]'}`}>
              {x.fach === 'mathe' ? 'Mathe' : 'Chemie'} · {x.kurs}
            </button>
          ))}
        </div>
      )}
      {[...new Set(f.pfade.map((p) => p.stufe))].map((stufe) => (
        <section key={stufe} className="flex flex-col gap-3">
          <h2 className="text-xs uppercase tracking-widest text-[var(--steel)] mt-2">{stufe === '11/12' ? `Abitur · ${f.kurs}` : stufe === 'G' ? 'Grundlagen fürs Abi' : `Grundlagen · Klasse ${stufe}`}</h2>
          {f.pfade
            .filter((p) => p.stufe === stufe)
            .map((p, k) => (
              <Link key={p.id} href={`/abi/pfade/${p.id}`} className="bg-white border border-[var(--line)] rounded-2xl p-4 flex items-center gap-3">
                <GlassIcon tone={p.fertig > 0 ? 'petrol' : 'hell'} icon={<span className="text-xl font-bold">{k + 1}</span>} />
                <div className="flex-1 min-w-0">
                  <div className="font-semibold leading-tight">{p.titel}</div>
                  <div className="text-xs text-[var(--muted)] mt-0.5">
                    {p.fertig} von {p.stationen} Stationen
                  </div>
                  <div className="mt-2 h-1.5 rounded-full bg-[#ebeae6] overflow-hidden">
                    <i className="block h-full bg-[#2f6f84]" style={{ width: `${(p.fertig / p.stationen) * 100}%` }} />
                  </div>
                </div>
                {p.item && (
                  <div className="flex flex-col items-center">
                    <span className="ls-rahmen r-e" style={{ width: 52, height: 52, '--rc': '#7b4fc9' } as React.CSSProperties}>
                      <img src={`/learnsum/items/${p.item}.webp`} alt="" width={30} height={30} style={{ filter: p.fertig >= p.stationen ? '' : 'grayscale(1) opacity(.5)' }} />
                    </span>
                    <span className="text-[10px] text-[var(--muted)] mt-1">am Ziel</span>
                  </div>
                )}
              </Link>
            ))}
        </section>
      ))}
      <p className="text-xs text-center text-[var(--muted)]">Items warten am Ende mancher Pfade, verteilt nach Lernzeit: bei 45 Minuten am Tag je Fach etwa alle drei Tage eins.</p>
      <Werbung klein />
    </>
  );
}
