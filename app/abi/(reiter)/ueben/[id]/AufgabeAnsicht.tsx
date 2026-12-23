'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { MascotSay } from '@/app/components/Mascot';
import { Graph } from '@/app/components/lernpfad/Graph';
import { Tex } from '@/app/components/lernpfad/Aufgaben';
import { SchreibTafel } from '@/app/components/lernpfad/SchreibTafel';
import { Muenze, Werbung } from '@/app/components/lernwelt/Teile';
import { uebung } from '@/lib/lernwelt/uebungen';

const ABC = 'abcdefgh';

export function AufgabeAnsicht({ id }: { id: string }) {
  const router = useRouter();
  const u = uebung(id);
  // pro Teil: wie viele Schritte aufgedeckt (Schritte + 1 = Ergebnis)
  const [offen, setOffen] = useState<number[]>(() => (u ? u.teile.map(() => 0) : []));
  const [bew, setBew] = useState<number | null>(null);
  const [plus, setPlus] = useState(0);

  if (!u)
    return (
      <MascotSay expression="unsure" size={48}>
        Diese Aufgabe gibt es nicht (mehr). <Link href="/abi/ueben" className="underline">Zum Katalog</Link>
      </MascotSay>
    );

  async function bewerten(b: number) {
    setBew(b);
    const r = await fetch('/api/abi/aufgabe', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ id, bewertung: b }) });
    if (r.ok) {
      const d = await r.json();
      setPlus(d.plus);
      router.refresh();
    }
  }

  return (
    <>
      <Link href="/abi/ueben" className="text-sm text-[var(--muted)]">
        ← Übungskatalog
      </Link>
      <div className="bg-white border border-[var(--line)] rounded-2xl p-5">
        <div className="text-xs font-semibold uppercase tracking-wider text-[#2f6f84]">
          {u.hilfsmittel === 'ohne' ? 'Ohne Hilfsmittel' : 'Mit Hilfsmitteln (CAS)'} · {['', 'leicht', 'mittel', 'schwer'][u.stufe]}
          {u.lk ? ' · LK' : ''}
        </div>
        <h1 className="text-2xl mt-1" style={{ fontFamily: 'var(--f-head)' }}>
          {u.titel}
        </h1>
        <div className="mt-2 text-[17px] leading-relaxed whitespace-pre-line">
          <Tex text={u.text} />
        </div>
        {u.grafik && <Graph {...u.grafik} className="mt-3 border border-[var(--line)]" />}
      </div>

      {u.teile.map((teil, ti) => {
        const n = offen[ti];
        const alle = teil.schritte.length;
        return (
          <section key={ti} className="bg-white border border-[var(--line)] rounded-2xl overflow-hidden">
            <div className="px-5 pt-4 pb-3 text-[16px]">
              {u.teile.length > 1 && <b className="mr-1.5">{ABC[ti]})</b>}
              <Tex text={teil.frage} />
            </div>
            {teil.schritte.slice(0, n).map((s, si) => (
              <div key={si} className="border-t border-[var(--line)] px-5 py-3">
                <div className="flex items-center gap-2 font-medium text-[15px]">
                  <span className="w-6 h-6 rounded-full grid place-items-center text-xs bg-[#2f6f84] text-white">{si + 1}</span>
                  {s.titel}
                </div>
                <div className="mt-1.5 pl-8 text-[15px] overflow-x-auto">
                  <Tex text={s.text} />
                </div>
              </div>
            ))}
            {n > alle && (
              <div className="border-t border-[var(--line)] px-5 py-3 bg-[#eef6f1] text-[15px]">
                <b className="text-[#2f6e45]">Ergebnis: </b>
                <Tex text={teil.ergebnis} />
              </div>
            )}
            {n <= alle && (
              <div className="border-t border-[var(--line)] px-5 py-2.5 flex gap-4 text-sm font-medium">
                <button onClick={() => setOffen(offen.map((x, k) => (k === ti ? x + 1 : x)))} className="text-[#2f6f84]">
                  {n < alle ? (n === 0 ? 'Ersten Schritt zeigen' : 'Nächster Schritt') : 'Ergebnis zeigen'}
                </button>
                {n < alle && (
                  <button onClick={() => setOffen(offen.map((x, k) => (k === ti ? alle + 1 : x)))} className="text-[var(--muted)]">
                    Ganze Lösung
                  </button>
                )}
              </div>
            )}
          </section>
        );
      })}

      <SchreibTafel />

      <section className="bg-white border border-[var(--line)] rounded-2xl p-4">
        <div className="text-sm font-semibold mb-2">Wie lief’s? Vergleich mit der Lösung.</div>
        <div className="flex gap-2">
          {['nicht', 'teilweise', 'hatte ich'].map((x, i) => (
            <button
              key={x}
              onClick={() => bewerten(i)}
              className={`flex-1 py-2.5 rounded-xl border text-sm font-medium ${bew === i ? (i === 2 ? 'border-[#2f6e45] bg-[#e8f5ea]' : i === 1 ? 'border-[#c4862a] bg-[#fdf3dc]' : 'border-[#c44] bg-[#fbeae7]') : 'border-[var(--line)] bg-white'}`}
            >
              {x}
            </button>
          ))}
        </div>
        {plus > 0 && (
          <div className="mt-3 text-center font-semibold text-[#8a5a12] flex items-center justify-center gap-1.5">
            +{plus} <Muenze />
          </div>
        )}
      </section>
      {bew === 0 || bew === 1 ? (
        <Werbung klein text={<><b>Das hakt noch?</b> Genau solche Aufgaben gehen wir in der Nachhilfe Schritt für Schritt durch.</>} />
      ) : null}
    </>
  );
}
