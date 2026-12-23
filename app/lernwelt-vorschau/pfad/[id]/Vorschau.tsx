'use client';

import { useMemo, useState } from 'react';
import { MascotSay } from '@/app/components/Mascot';
import { Tex } from '@/app/components/lernpfad/Aufgaben';
import { PfadWeg } from '@/app/components/lernpfad/PfadWeg';
import { StationAnsicht } from '@/app/components/lernpfad/StationAnsicht';
import { inhaltFuer } from '@/lib/lernwelt/inhalte';
import { KARTEN } from '@/lib/lernwelt/karten';
import { UEBUNGEN } from '@/lib/lernwelt/uebungen';

type Reiter = 'pfad' | 'karten' | 'aufgaben';

export function Vorschau({ id, titel, stufe, fach }: { id: string; titel: string; stufe: string; fach: string }) {
  const inhalt = useMemo(() => inhaltFuer(id, 'LK'), [id]);
  const [reiter, setReiter] = useState<Reiter>('pfad');
  const [done, setDone] = useState<Record<string, number>>({});
  const [offen, setOffen] = useState<number | null>(null);
  const karten = KARTEN.filter((k) => k.pfad === id);
  const aufgaben = UEBUNGEN.filter((u) => u.pfad === id);

  return (
    <main className="max-w-xl mx-auto p-4 flex flex-col gap-4 min-h-[100dvh] bg-[#f6f5f1]">
      <section className="rounded-2xl bg-white border border-[var(--line)] p-5">
        <div className="text-xs uppercase tracking-widest text-[var(--steel)]">
          Vorschau · {fach === 'chemie' ? 'Chemie' : 'Mathe'} · {stufe === '11/12' ? 'Abitur' : `Klasse ${stufe}`}
        </div>
        <h1 className="text-2xl mt-1" style={{ fontFamily: 'var(--f-head)' }}>{titel}</h1>
        <p className="text-sm text-[var(--muted)] mt-1">Testversion ohne Anmeldung. Der Fortschritt wird nicht gespeichert.</p>
        <div className="mt-4 flex rounded-xl bg-[#efeee9] p-1 text-sm font-medium">
          {([['pfad', 'Lernpfad'], ['karten', `Karten (${karten.length})`], ['aufgaben', `Aufgaben (${aufgaben.length})`]] as [Reiter, string][]).map(([r, l]) => (
            <button key={r} onClick={() => setReiter(r)} className={`flex-1 py-2 rounded-lg ${reiter === r ? 'bg-white shadow' : 'text-[var(--muted)]'}`}>{l}</button>
          ))}
        </div>
      </section>

      {reiter === 'pfad' && inhalt && (
        <div className="overflow-x-hidden">
          <PfadWeg stationen={inhalt} done={inhalt.map((s) => s.id in done)} beste={inhalt.map((s) => done[s.id] ?? 0)} ziel="Ziel" alleOffen onOeffnen={setOffen} />
        </div>
      )}
      {reiter === 'pfad' && !inhalt && <MascotSay expression="think">Für diesen Pfad gibt es noch keinen Inhalt.</MascotSay>}
      {inhalt && offen !== null && (
        <StationAnsicht
          key={inhalt[offen].id}
          st={inhalt[offen]}
          nr={offen + 1}
          vn="du"
          onZu={() => setOffen(null)}
          onFertig={(p) => setDone((d) => ({ ...d, [inhalt[offen].id]: Math.max(p, d[inhalt[offen].id] ?? 0) }))}
        />
      )}

      {reiter === 'karten' && (
        <section className="flex flex-col gap-2">
          <p className="text-sm text-[var(--muted)] px-1">Zum Wiederholen: Definitionen, Rezepte und Mini-Rechnungen. Tippen dreht die Karte.</p>
          {karten.map((k) => <Karte key={k.id} vorne={k.vorne} hinten={k.hinten} />)}
        </section>
      )}

      {reiter === 'aufgaben' && (
        <section className="flex flex-col gap-3">
          {aufgaben.map((u) => (
            <article key={u.id} className="rounded-2xl bg-white border border-[var(--line)] p-4">
              <div className="text-xs text-[var(--muted)]">Stufe {u.stufe} · {u.hilfsmittel === 'ohne' ? 'ohne Hilfsmittel' : 'mit Hilfsmitteln'}</div>
              <h2 className="text-lg font-semibold mt-0.5">{u.titel}</h2>
              <p className="text-[15px] mt-1 text-[#34363a]"><Tex text={u.text} /></p>
              <ol className="mt-3 flex flex-col gap-3">
                {u.teile.map((teil, i) => <Teil key={i} nr={i} frage={teil.frage} schritte={teil.schritte} ergebnis={teil.ergebnis} />)}
              </ol>
            </article>
          ))}
        </section>
      )}
    </main>
  );
}

function Karte({ vorne, hinten }: { vorne: string; hinten: string }) {
  const [um, setUm] = useState(false);
  return (
    <button onClick={() => setUm(!um)} className={`text-left rounded-2xl border p-4 min-h-[72px] ${um ? 'bg-[#eef7fa] border-[#bfe5f0]' : 'bg-white border-[var(--line)]'}`}>
      <div className="text-[11px] uppercase tracking-widest text-[var(--steel)] mb-1">{um ? 'Antwort' : 'Frage'}</div>
      <div className="text-[16px]"><Tex text={um ? hinten : vorne} /></div>
    </button>
  );
}

function Teil({ nr, frage, schritte, ergebnis }: { nr: number; frage: string; schritte: { titel: string; text: string }[]; ergebnis: string }) {
  const [n, setN] = useState(0);
  const alle = n > schritte.length;
  return (
    <li className="text-[15px]">
      <div className="flex gap-2"><span className="font-bold text-[#1F9CC0]">{String.fromCharCode(97 + nr)})</span><span><Tex text={frage} /></span></div>
      <div className="pl-5 mt-1.5 flex flex-col gap-1">
        {schritte.slice(0, n).map((s, i) => (
          <div key={i} className="text-[14px]"><span className="font-semibold">{s.titel}: </span><Tex text={s.text} /></div>
        ))}
        {alle && <div className="text-[14px] rounded-lg bg-[#eef7ec] px-3 py-2"><Tex text={ergebnis} /></div>}
        {!alle && (
          <button onClick={() => setN(n + 1)} className="self-start text-[13px] font-medium text-[#1F9CC0]">
            {n < schritte.length ? (n === 0 ? 'Tipp zeigen' : 'Nächster Schritt') : 'Lösung zeigen'}
          </button>
        )}
      </div>
    </li>
  );
}
