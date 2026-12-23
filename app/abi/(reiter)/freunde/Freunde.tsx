'use client';

import { useEffect, useState } from 'react';
import { Muenze } from '@/app/components/lernwelt/Teile';
import { Mascot } from '@/app/components/Mascot';

type Eintrag = { id: number; name: string; sums: number; ich: boolean };

export function Freunde() {
  const [code, setCode] = useState('');
  const [liste, setListe] = useState<Eintrag[] | null>(null);
  const [eingabe, setEingabe] = useState('');
  const [meldung, setMeldung] = useState('');

  async function laden() {
    const r = await fetch('/api/abi/freunde');
    if (!r.ok) return;
    const d = await r.json();
    setCode(d.code);
    setListe(d.liste);
  }
  useEffect(() => {
    let weg = false;
    fetch('/api/abi/freunde')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d && !weg) {
          setCode(d.code);
          setListe(d.liste);
        }
      });
    return () => {
      weg = true;
    };
  }, []);

  async function hinzufuegen() {
    setMeldung('');
    const r = await fetch('/api/abi/freunde', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ code: eingabe }) });
    const d = await r.json();
    if (!r.ok) return setMeldung(d.fehler ?? 'Ging nicht.');
    setMeldung(`${d.name} ist jetzt in deiner Liste.`);
    setEingabe('');
    laden();
  }

  return (
    <>
      <form
        className="bg-white border border-[var(--line)] rounded-2xl p-4 flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          if (eingabe.trim()) hinzufuegen();
        }}
      >
        <input value={eingabe} onChange={(e) => setEingabe(e.target.value)} className="flex-1 min-w-0 h-11 px-3 rounded-xl border border-[var(--line)] uppercase placeholder:normal-case" placeholder="Freundescode, z. B. LENA-4821" />
        <button className="okto-dark px-4 rounded-xl text-sm">Hinzufügen</button>
      </form>
      {meldung && <p className="text-sm text-center">{meldung}</p>}
      <div className="text-sm text-[var(--muted)]">
        Dein Code zum Weitergeben: <b className="text-[var(--ink)] select-all">{code}</b>
      </div>
      {liste && <h2 className="mt-2 text-sm font-semibold">Gesammelte Sums</h2>}
      {liste?.map((p, i) => (
        <div key={p.id} className={`bg-white border rounded-2xl p-3 flex items-center gap-3 ${p.ich ? 'border-[#2f6f84]' : 'border-[var(--line)]'}`}>
          <span className="w-6 text-center font-bold text-[var(--muted)]">{i + 1}</span>
          <Mascot size={32} />
          <span className="flex-1 font-medium">
            {p.name}
            {p.ich && ' (du)'}
          </span>
          <span className="flex items-center gap-1 text-sm font-semibold">
            {p.sums} <Muenze s={14} />
          </span>
        </div>
      ))}
      {liste && liste.length === 1 && <p className="text-sm text-center text-[var(--muted)]">Noch keine Freunde drin. Schick deinen Code an deine Kursleute.</p>}
    </>
  );
}
