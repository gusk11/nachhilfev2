'use client';

import { useState } from 'react';
import { AufgabeKarte, Tex, type Aufgabe } from '@/app/components/lernpfad/Aufgaben';
import { StationAnsicht } from '@/app/components/lernpfad/StationAnsicht';
import { M6 } from '@/lib/lernwelt/inhalte/m6-integral';
import { M6_MUSTER } from '@/lib/lernwelt/inhalte/m6-muster';
import type { Station } from '@/lib/lernpfade/typen';

type Fassung = 'alt' | 'neu';
const FASSUNG: Record<Fassung, { name: string; stationen: Station[] }> = {
  alt: { name: 'Bisher', stationen: M6 },
  neu: { name: 'Muster', stationen: M6_MUSTER },
};

type Art = 'text' | 'probieren' | 'frage';
const ART: Record<Art, { name: string; farbe: string; hell: string }> = {
  probieren: { name: 'Anschauen und ausprobieren', farbe: '#b27a1e', hell: '#fdf3dc' },
  text: { name: 'Lesen', farbe: '#66707a', hell: '#eef0f2' },
  frage: { name: 'Selbst lösen', farbe: '#2f6f84', hell: '#e3f1f6' },
};
const artVon = (a: Aufgabe): Art => (['animation', 'entdecken'].includes(a.typ) ? 'probieren' : ['info', 'rezept'].includes(a.typ) ? 'text' : 'frage');
const TYP: Partial<Record<Aufgabe['typ'], string>> = { info: 'Merke', rezept: 'Rezept', animation: 'Animation', entdecken: 'Regler', mc: 'Auswahl', eingabe: 'Rechnen', zuordnung: 'Zuordnen', anpassen: 'Einstellen', graphwahl: 'Graph wählen' };

export function Vergleich() {
  const ids = [...new Set([...M6_MUSTER, ...M6].map((s) => s.id))];
  const [id, setId] = useState(ids[0]);
  const [handy, setHandy] = useState<Fassung>('neu');
  const [spielt, setSpielt] = useState<Fassung | null>(null);
  const stationVon = (f: Fassung) => FASSUNG[f].stationen.find((s) => s.id === id);
  const st = spielt ? stationVon(spielt) : undefined;

  return (
    <main className="min-h-[100dvh] bg-[#f6f5f1]">
      <div className="max-w-6xl mx-auto p-4 lg:p-6">
        <h1 className="text-2xl lg:text-3xl" style={{ fontFamily: 'var(--f-head)' }}>Integralrechnung: bisher und Muster</h1>
        <p className="text-[var(--muted)] mt-1">Wähl eine Station. Tippe auf eine Karte, um sie zu öffnen, oder spiel die ganze Station durch.</p>

        <label className="md:hidden block mt-4 text-sm font-medium">
          Station
          <select value={id} onChange={(e) => setId(e.target.value)} className="mt-1 w-full h-12 px-3 rounded-xl border border-[var(--line)] bg-white text-base">
            {ids.map((x, i) => <option key={x} value={x}>{i + 1}. {(M6_MUSTER.find((s) => s.id === x) ?? M6.find((s) => s.id === x))!.titel}</option>)}
          </select>
        </label>
        <div role="group" className="hidden md:flex flex-wrap gap-2 mt-4" aria-label="Stationen">
          {ids.map((x, i) => (
            <button key={x} onClick={() => setId(x)} aria-pressed={x === id} className={`h-11 px-4 rounded-xl text-[15px] font-medium border ${x === id ? 'bg-[#2f6f84] border-[#2f6f84] text-[#fff]' : 'bg-white border-[var(--line)]'}`}>
              {i + 1}. {(M6_MUSTER.find((s) => s.id === x) ?? M6.find((s) => s.id === x))!.titel}
            </button>
          ))}
        </div>

        <div className="md:hidden sticky top-0 z-10 -mx-4 px-4 py-3 bg-[#f6f5f1]">
          <div className="grid grid-cols-2 rounded-xl bg-[#e9e7e0] p-1">
            {(['alt', 'neu'] as Fassung[]).map((f) => (
              <button key={f} onClick={() => setHandy(f)} aria-pressed={handy === f} className={`h-11 rounded-lg font-medium ${handy === f ? 'bg-white shadow' : 'text-[var(--muted)]'}`}>{FASSUNG[f].name}</button>
            ))}
          </div>
        </div>

        <ul className="flex flex-wrap gap-x-5 gap-y-1 mt-1 md:mt-5 text-sm text-[var(--muted)]">
          {Object.values(ART).map((a) => <li key={a.name} className="flex items-center gap-2"><i className="w-3 h-3 rounded-[4px]" style={{ background: a.farbe }} />{a.name}</li>)}
        </ul>

        <div className="mt-3 grid md:grid-cols-2 gap-4 lg:gap-6 items-start">
          {(['alt', 'neu'] as Fassung[]).map((f) => (
            <div key={f} className={`min-w-0 ${handy === f ? '' : 'hidden md:block'}`}>
              <Spalte key={id} f={f} st={stationVon(f)} onSpielen={() => setSpielt(f)} />
            </div>
          ))}
        </div>
      </div>
      {st && spielt && (
        <StationAnsicht key={spielt + st.id} st={st} nr={ids.indexOf(id) + 1} vn="" wiederholen={spielt === 'neu'} onZu={() => setSpielt(null)} onFertig={() => {}} />
      )}
    </main>
  );
}

function Spalte({ f, st, onSpielen }: { f: Fassung; st?: Station; onSpielen: () => void }) {
  if (!st)
    return (
      <section className="rounded-2xl border border-dashed border-[#cfccc3] p-5">
        <h2 className="text-xl" style={{ fontFamily: 'var(--f-head)' }}>{FASSUNG[f].name}</h2>
        <p className="mt-2 text-[var(--muted)]">Diese Station gibt es hier nicht.</p>
      </section>
    );
  const zahl = (a: Art) => st.aufgaben.filter((x) => artVon(x) === a).length;
  return (
    <section className="rounded-2xl bg-white border border-[var(--line)] p-4 lg:p-5">
      <div className="flex items-center gap-3">
        <h2 className="flex-1 text-xl" style={{ fontFamily: 'var(--f-head)' }}>{FASSUNG[f].name}</h2>
        <button onClick={onSpielen} className={`h-11 px-4 rounded-xl font-semibold ${f === 'neu' ? 'okto-dark' : 'border border-[var(--line)] bg-white'}`}>Station spielen</button>
      </div>
      <div className="mt-3 flex gap-1" role="img" aria-label={`${zahl('probieren')} Karten zum Ausprobieren, ${zahl('text')} zum Lesen, ${zahl('frage')} zum Lösen`}>
        {st.aufgaben.map((a, i) => <i key={i} className="h-3 flex-1 rounded-[4px]" style={{ background: ART[artVon(a)].farbe }} />)}
      </div>
      <p className="mt-2 text-sm text-[var(--muted)]">{st.aufgaben.length} Karten: {zahl('probieren')} ausprobieren, {zahl('text')} lesen, {zahl('frage')} lösen</p>
      <ol className="mt-4 grid grid-cols-1 gap-2">
        {st.aufgaben.map((a, i) => <Zeile key={i} a={a} nr={i + 1} />)}
      </ol>
      {f === 'neu' && <p className="mt-4 rounded-xl bg-[#fdf3dc] px-4 py-3 text-[15px] text-[#8a5a12]">Danach kommen alle Fragen noch einmal, die nicht auf Anhieb geklappt haben.</p>}
    </section>
  );
}

function Zeile({ a, nr }: { a: Aufgabe; nr: number }) {
  const [offen, setOffen] = useState(false);
  const [lauf, setLauf] = useState(0);
  const [fuss, setFuss] = useState<HTMLElement | null>(null);
  const art = ART[artVon(a)];
  return (
    <li className="min-w-0 rounded-xl border border-[var(--line)] overflow-clip">
      <button onClick={() => setOffen(!offen)} aria-expanded={offen} className="w-full flex items-start gap-3 p-3 text-left">
        <span className="shrink-0 w-7 h-7 rounded-lg grid place-items-center text-sm font-semibold" style={{ background: art.hell, color: art.farbe }}>{nr}</span>
        <span className="flex-1 min-w-0">
          <span className="block text-[13px] font-medium" style={{ color: art.farbe }}>{TYP[a.typ] ?? 'Aufgabe'}{a.lk && ' · LK'}</span>
          <span className="block text-[15px] leading-snug"><Tex text={'frage' in a ? a.frage : a.titel} /></span>
        </span>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={`shrink-0 mt-1 text-[var(--muted)] ${offen ? 'rotate-180' : ''}`} aria-hidden><path d="M6 9l6 6 6-6" /></svg>
      </button>
      {offen && (
        <div className="p-2 pt-0">
          <AufgabeKarte key={lauf} a={a} vn="" fuss={fuss} onFertig={() => { setOffen(false); setLauf(lauf + 1); }} />
          <div ref={setFuss} className="mt-2" />
        </div>
      )}
    </li>
  );
}
