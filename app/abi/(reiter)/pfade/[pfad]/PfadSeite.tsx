'use client';

import { Lernzeit } from '@/app/components/lernwelt/Lernzeit';
/* eslint-disable @next/next/no-img-element */
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useMemo, useState } from 'react';
import { MascotSay } from '@/app/components/Mascot';
import { PfadWeg } from '@/app/components/lernpfad/PfadWeg';
import { StationAnsicht } from '@/app/components/lernpfad/StationAnsicht';
import { Muenze, Werbung } from '@/app/components/lernwelt/Teile';
import { inhaltFuer } from '@/lib/lernwelt/inhalte';
import type { StationDef } from '@/lib/lernwelt/themen';

type Stand = Record<string, { fertig: boolean; beste: number }>;
type Belohnung = { plus: number; sums: number; item: string | null } | null;

export function PfadSeite({
  pfad,
  kurs,
  stand: start,
  naechster,
  itemDa,
  name,
}: {
  /** item: nur manche Pfade haben eins (etwa alle 2¼ h Lernzeit im Fach) */
  pfad: { id: string; titel: string; stufe: string; item: string | null; stationen: StationDef[] };
  /** ohne eigenes Item: der nächste Pfad, an dessen Ende eins wartet */
  naechster: { titel: string; item: string } | null;
  kurs: 'GK' | 'LK';
  stand: Stand;
  itemDa: boolean;
  name: string;
}) {
  const router = useRouter();
  const inhalt = useMemo(() => inhaltFuer(pfad.id, kurs), [pfad.id, kurs]);
  const [stand, setStand] = useState<Stand>(start);
  const [offen, setOffen] = useState<number | null>(null);
  const [lohn, setLohn] = useState<Belohnung>(null);
  const [item, setItem] = useState(itemDa);
  const vn = name.split(' ')[0];

  if (!inhalt)
    return (
      <>
        <Link href="/abi/pfade" className="text-sm text-[var(--muted)]">
          ← alle Pfade
        </Link>
        <h1 className="text-2xl" style={{ fontFamily: 'var(--f-head)' }}>
          {pfad.titel}
        </h1>
        <MascotSay expression="curious" size={52}>
          An diesem Pfad baue ich gerade. Diese Stationen kommen:
        </MascotSay>
        <ol className="bg-white border border-[var(--line)] rounded-2xl p-5 grid gap-2 list-decimal list-inside">
          {pfad.stationen.map((s) => (
            <li key={s.id}>{s.titel}</li>
          ))}
        </ol>
        <Werbung klein text={<><b>Du brauchst das Thema jetzt?</b> In der Nachhilfe erkläre ich es dir.</>} />
      </>
    );

  const done = inhalt.map((s) => !!stand[s.id]?.fertig);
  const beste = inhalt.map((s) => stand[s.id]?.beste ?? 0);
  const fertig = done.filter(Boolean).length;
  const st = offen !== null ? inhalt[offen] : null;

  async function geschafft(i: number, prozent: number) {
    const id = inhalt![i].id;
    setStand((x) => ({ ...x, [id]: { fertig: true, beste: Math.max(prozent, x[id]?.beste ?? 0) } }));
    setLohn(null);
    const r = await fetch('/api/abi/station', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ pfad: pfad.id, station: id, prozent }) });
    if (r.ok) {
      const d = await r.json();
      setLohn(d);
      if (d.item) setItem(true);
      router.refresh(); // Sums oben aktualisieren
    }
  }

  return (
    <>
      <Lernzeit />
      <section className="rounded-2xl bg-white border border-[var(--line)] p-5">
        <Link href="/abi/pfade" className="text-xs uppercase tracking-widest text-[var(--steel)]">
          ← Pfade · {pfad.stufe === '11/12' ? kurs : `Klasse ${pfad.stufe}`}
        </Link>
        <div className="flex items-center gap-3 mt-1">
          <h1 className="flex-1 text-2xl" style={{ fontFamily: 'var(--f-head)' }}>
            {pfad.titel}
          </h1>
          {pfad.item ? (
            <span className="ls-rahmen r-e" style={{ width: 52, height: 52, '--rc': '#7b4fc9' } as React.CSSProperties} title="Item am Ziel">
              <img src={`/learnsum/items/${pfad.item}.webp`} alt="Item am Ziel" width={30} height={30} style={{ filter: item ? '' : 'grayscale(1) opacity(.5)' }} />
            </span>
          ) : naechster ? (
            <span className="flex flex-col items-center max-w-[86px] text-center" title={`Das nächste Item wartet am Ende von „${naechster.titel}“`}>
              <img src={`/learnsum/items/${naechster.item}.webp`} alt="" width={26} height={26} style={{ filter: 'grayscale(1) opacity(.45)' }} />
              <span className="text-[10px] leading-tight text-[var(--muted)] mt-0.5">nächstes Item: {naechster.titel}</span>
            </span>
          ) : null}
        </div>
        <div className="mt-3 flex gap-1.5" aria-label={`${fertig} von ${inhalt.length} Stationen geschafft`}>
          {inhalt.map((s, i) => (
            <i key={s.id} className="h-2 flex-1 rounded-full" style={{ background: done[i] ? '#2f6f84' : i === done.indexOf(false) ? '#9ccbd8' : '#ebeae6' }} />
          ))}
        </div>
        {done.indexOf(false) !== -1 ? (
          <button onClick={() => setOffen(done.indexOf(false))} className="mt-4 w-full okto-dark py-3 rounded-xl font-medium">
            {fertig ? 'Weiter' : 'Los geht’s'}: {inhalt[done.indexOf(false)].titel}
          </button>
        ) : (
          <MascotSay expression="celebrate" size={52} className="mt-4">
            Pfad geschafft, {vn}!{pfad.item ? ' Das Item gehört jetzt dir.' : ''} Die Karten dazu sind jetzt in deiner Wiederholung. Alle Stationen kannst du jederzeit wiederholen.
          </MascotSay>
        )}
      </section>

      <div className="overflow-x-hidden">
        <PfadWeg stationen={inhalt} done={done} beste={beste} ziel={pfad.item ? 'Item am Ziel' : 'Ziel'} onOeffnen={setOffen} />
      </div>

      {st && offen !== null && (
        <StationAnsicht
          key={st.id}
          st={st}
          nr={offen + 1}
          vn={vn}
          onZu={() => setOffen(null)}
          onFertig={(p) => geschafft(offen, p)}
          extra={
            lohn && (lohn.plus > 0 || lohn.item) ? (
              <div className="mt-4 rounded-xl bg-[#fdf3dc] px-4 py-3 text-[#8a5a12] font-semibold flex items-center justify-center gap-2">
                {lohn.plus > 0 && (
                  <>
                    +{lohn.plus} <Muenze />
                  </>
                )}
                {lohn.item && (
                  <span className="flex items-center gap-2">
                    <img src={`/learnsum/items/${lohn.item}.webp`} alt="" width={32} height={32} /> neues Item!
                  </span>
                )}
              </div>
            ) : null
          }
        />
      )}
    </>
  );
}
