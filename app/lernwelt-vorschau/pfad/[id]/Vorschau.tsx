'use client';

import { useMemo, useState } from 'react';
import { MascotSay } from '@/app/components/Mascot';
import { Bilder, Tex } from '@/app/components/lernpfad/Aufgaben';
import { PfadWeg, SPRUNG_MS } from '@/app/components/lernpfad/PfadWeg';
import { AufgabeLoesen, punkteGesamt } from '@/app/components/lernwelt/AufgabeLoesen';
import { HilfsmittelZeichen } from '@/app/components/lernwelt/Hilfsmittel';
import { StationAnsicht } from '@/app/components/lernpfad/StationAnsicht';
import { inhaltFuer } from '@/lib/lernwelt/inhalte';
import type { Karte as KarteDaten } from '@/lib/lernwelt/karten/typen';
import { KARTEN } from '@/lib/lernwelt/karten';
import { UEBUNGEN } from '@/lib/lernwelt/uebungen';

type Reiter = 'pfad' | 'karten' | 'aufgaben';

export function Vorschau({ id, titel, stufe, fach, item }: { id: string; titel: string; stufe: string; fach: string; item: string | null }) {
  const inhalt = useMemo(() => inhaltFuer(id, 'LK'), [id]);
  const [reiter, setReiter] = useState<Reiter>('pfad');
  const [done, setDone] = useState<Record<string, number>>({});
  const [offen, setOffen] = useState<number | null>(null);
  const karten = KARTEN.filter((k) => k.pfad === id);
  const [uebungId, setUebungId] = useState<string | null>(null);
  const uebung = UEBUNGEN.find((u) => u.id === uebungId);
  const aufgaben = UEBUNGEN.filter((u) => u.pfad === id);

  const fertig = inhalt?.map((s) => s.id in done) ?? [];
  const naechste = fertig.findIndex((d, i) => !d && i !== offen);
  const hier = fertig.indexOf(false);

  return (
    <div className="min-h-[100dvh] bg-white">
    <nav className="border-b border-[var(--line)] flex justify-center gap-1 px-3" aria-label="Bereiche">
      {([['pfad', 'Pfad'], ['aufgaben', 'Üben'], ['karten', 'Karten']] as [Reiter, string][]).map(([r, l]) => (
        <button key={r} onClick={() => { setReiter(r); setUebungId(null); }} aria-current={reiter === r ? 'page' : undefined} className={`h-14 px-5 font-medium border-b-2 ${reiter === r ? 'border-[#2f6f84] text-[#2f6f84]' : 'border-transparent text-[var(--muted)]'}`}>{l}</button>
      ))}
    </nav>
    <main className="max-w-5xl mx-auto p-4 lg:p-6">
      {reiter === 'pfad' && (
        <div className="grid grid-cols-1 gap-4 lg:gap-6 lg:grid-cols-[340px_minmax(0,1fr)] items-start">
          <section className="rounded-2xl bg-white border border-[var(--line)] p-5 lg:sticky lg:top-6">
            <div className="text-sm text-[var(--steel)]">{fach === 'chemie' ? 'Chemie' : 'Mathe'} · {stufe === '11/12' ? 'Abitur' : stufe === 'G' ? 'Grundlagen' : `Klasse ${stufe}`}</div>
            <h1 className="text-2xl lg:text-[28px] leading-tight mt-1" style={{ fontFamily: 'var(--f-head)' }}>{titel}</h1>
            {inhalt && (
              <>
                <div className="mt-4 flex gap-1.5" role="img" aria-label={`${fertig.filter(Boolean).length} von ${fertig.length} Stationen geschafft`}>
                  {fertig.map((d, i) => (
                    <i key={i} className="h-2 flex-1 rounded-full" style={{ background: d ? '#2f6f84' : i === hier ? '#9ccbd8' : '#ebeae6' }} />
                  ))}
                </div>
                {hier >= 0 && (
                  <button onClick={() => setOffen(hier)} className="mt-4 w-full okto-dark py-3 px-3 rounded-xl font-medium">
                    {hier ? 'Weiter' : 'Los geht’s'}: {inhalt[hier].titel}
                  </button>
                )}
              </>
            )}
            <p className="text-xs text-[var(--muted)] mt-3">Testversion ohne Anmeldung. Der Fortschritt wird nicht gespeichert.</p>
          </section>
          {inhalt ? (
            <div className="lp-gross min-w-0">
              <PfadWeg fenster item={item} wartet={offen !== null} stationen={inhalt} done={fertig} beste={inhalt.map((s) => done[s.id] ?? 0)} ziel="Ziel" onOeffnen={setOffen} />
            </div>
          ) : (
            <MascotSay expression="think">Für diesen Pfad gibt es noch keinen Inhalt.</MascotSay>
          )}
        </div>
      )}
      {inhalt && offen !== null && (
        <StationAnsicht
          key={inhalt[offen].id}
          st={inhalt[offen]}
          nr={offen + 1}
          vn=""
          wiederholen
          onZu={() => setOffen(null)}
          onNaechste={naechste < 0 ? undefined : () => {
            setOffen(null);
            setTimeout(() => setOffen((o) => o ?? naechste), SPRUNG_MS);
          }}
          onFertig={(p) => setDone((d) => ({ ...d, [inhalt[offen].id]: Math.max(p, d[inhalt[offen].id] ?? 0) }))}
        />
      )}

      {reiter === 'karten' && (
        <section className="grid gap-4 md:grid-cols-2 items-start min-w-0">
          {karten.map((k) => <Karte key={k.id} k={k} />)}
        </section>
      )}

      {reiter === 'aufgaben' &&
        (uebung ? (
          <AufgabeLoesen key={uebung.id} u={uebung} onZurueck={() => setUebungId(null)} />
        ) : (
          <section className="grid grid-cols-1 gap-3 max-w-2xl mx-auto">
            {aufgaben.map((u) => (
              <button key={u.id} onClick={() => setUebungId(u.id)} className="rounded-2xl bg-white border border-[var(--line)] p-5 text-left flex items-center gap-4">
                <span className="flex-1 min-w-0">
                  <span className="block text-lg font-semibold">{u.titel}</span>
                  <span className="block text-sm text-[var(--muted)] mt-0.5">{['', 'leicht', 'mittel', 'schwer'][u.stufe]} · {punkteGesamt(u)} Punkte</span>
                </span>
                <HilfsmittelZeichen mit={u.hilfsmittel === 'mit'} />
              </button>
            ))}
          </section>
        ))}
    </main>
    </div>
  );
}

function Karte({ k }: { k: KarteDaten }) {
  const [um, setUm] = useState(false);
  const bild = um ? k.bildHinten : k.bild;
  return (
    <button onClick={() => setUm(!um)} className={`w-full min-w-0 text-left rounded-2xl border p-5 min-h-[260px] flex flex-col gap-4 ${um ? 'bg-[#f3f9fb] border-[#bfe5f0]' : 'bg-white border-[var(--line)]'}`}>
      <div className="text-xs font-semibold text-[#2f6f84]">{um ? 'Antwort' : 'Frage'}</div>
      <div className={`leading-relaxed whitespace-pre-line ${um ? 'text-[16px]' : 'text-[18px]'}`}><Tex text={um ? k.hinten : k.vorne} /></div>
      {bild && <div className="w-full my-auto"><Bilder bild={bild} className="grid gap-4" /></div>}
    </button>
  );
}
