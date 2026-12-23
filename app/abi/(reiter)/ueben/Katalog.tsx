'use client';

import Link from 'next/link';
import { useState } from 'react';
import { MascotSay } from '@/app/components/Mascot';
import { Tex } from '@/app/components/lernpfad/Aufgaben';
import { Werbung } from '@/app/components/lernwelt/Teile';
import { HilfsmittelZeichen } from '@/app/components/lernwelt/Hilfsmittel';
import { uebung } from '@/lib/lernwelt/uebungen';
import { pfadDef } from '@/lib/lernwelt/themen';
import type { Vorschlag } from '@/lib/lernwelt/vorschlag';
import { ThemaWahl, type ThemaOption } from './ThemaWahl';

const STUFE = ['', 'leicht', 'mittel', 'schwer'];
const BEW = ['nicht gelöst', 'teilweise', '✓ gelöst'];
const titel = (pfad: string, st: string) => pfadDef(pfad)?.stationen.find((x) => x.id === st)?.titel ?? st;

function Chip({ an, onClick, children }: { an: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button onClick={onClick} aria-pressed={an} className={`px-4 h-10 rounded-full border whitespace-nowrap text-sm font-medium transition-colors ${an ? 'bg-[#2f6f84] text-[#fff] border-[#2f6f84]' : 'bg-white border-[var(--line)] hover:border-[#9ccbd8]'}`}>
      {children}
    </button>
  );
}

export function Katalog({ ids, bew, vorschlag }: { ids: string[]; bew: Record<string, number>; vorschlag: Vorschlag | null }) {
  const [thema, setThema] = useState(vorschlag?.thema ?? '');
  const [suche, setSuche] = useState('');
  const [hm, setHm] = useState<'' | 'ohne' | 'mit'>('');
  const [stufe, setStufe] = useState(0);
  const [nurOffen, setNurOffen] = useState(false);

  const meine = ids.map((id) => uebung(id)!);
  const themen: ThemaOption[] = [];
  for (const u of meine) {
    const wert = `${u.pfad}:${u.thema}`;
    let o = themen.find((x) => x.wert === wert);
    if (!o) themen.push((o = { wert, name: titel(u.pfad, u.thema), gruppe: pfadDef(u.pfad)?.titel ?? '', offen: 0, vorschlag: wert === vorschlag?.thema }));
    if (bew[u.id] !== 2) o.offen++;
  }
  const woerter = suche.toLowerCase().split(/\s+/).filter(Boolean);
  const liste = meine.filter((u) => {
    if ((hm && u.hilfsmittel !== hm) || (stufe && u.stufe !== stufe) || (nurOffen && bew[u.id] === 2)) return false;
    if (thema && `${u.pfad}:${u.thema}` !== thema) return false;
    const text = `${u.titel} ${titel(u.pfad, u.thema)} ${pfadDef(u.pfad)?.titel} ${u.text}`.toLowerCase();
    return woerter.every((w) => text.includes(w));
  });
  const gruppen = themen.map((t) => ({ ...t, aufgaben: liste.filter((u) => `${u.pfad}:${u.thema}` === t.wert) })).filter((g) => g.aufgaben.length);
  const geloest = meine.filter((u) => bew[u.id] === 2).length;
  const alles = () => {
    setThema('');
    setSuche('');
    setHm('');
    setStufe(0);
    setNurOffen(false);
  };

  return (
    <div className="flex flex-col gap-6">
      <section className="bg-white border border-[var(--line)] rounded-3xl p-4 sm:p-5 grid gap-4">
        <div className="grid gap-3 md:grid-cols-2">
          <label className="relative block">
            <svg className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--muted)]" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden><path d="M11 4a7 7 0 1 1 0 14 7 7 0 0 1 0-14ZM20 20l-4-4" /></svg>
            <input
              type="search"
              value={suche}
              onChange={(e) => {
                setSuche(e.target.value);
                setThema(''); // gesucht wird in allen Themen
              }}
              placeholder="In allen Aufgaben suchen"
              aria-label="Aufgaben suchen"
              className="w-full h-12 pl-11 pr-4 rounded-xl border border-[var(--line)] text-[15px]"
            />
          </label>
          <ThemaWahl themen={themen} wert={thema} onWahl={setThema} />
        </div>
        <div className="flex gap-2 flex-wrap">
          <Chip an={hm === 'ohne'} onClick={() => setHm(hm === 'ohne' ? '' : 'ohne')}>ohne Hilfsmittel</Chip>
          <Chip an={hm === 'mit'} onClick={() => setHm(hm === 'mit' ? '' : 'mit')}>mit Hilfsmitteln</Chip>
          {[1, 2, 3].map((s) => (
            <Chip key={s} an={stufe === s} onClick={() => setStufe(stufe === s ? 0 : s)}>{STUFE[s]}</Chip>
          ))}
          <Chip an={nurOffen} onClick={() => setNurOffen(!nurOffen)}>noch offen</Chip>
        </div>
      </section>

      {vorschlag && thema === vorschlag.thema && (
        <MascotSay expression="idea" size={52}>
          <b>Mein Vorschlag: {themen.find((t) => t.wert === thema)?.name}.</b> {vorschlag.grund}
        </MascotSay>
      )}

      {gruppen.map((g) => (
        <section key={g.wert}>
          <h2 className="text-xl" style={{ fontFamily: 'var(--f-head)' }}>{g.name}</h2>
          <div className="text-sm text-[var(--muted)]">{g.gruppe}</div>
          <div className="mt-3 grid gap-4 lg:grid-cols-2">
            {g.aufgaben.map((u) => (
              <Link key={u.id} href={`/abi/ueben/${u.id}`} className="flex flex-col bg-white border border-[var(--line)] rounded-2xl p-5">
                <div className="flex items-start gap-3">
                  <div className="flex-1 font-semibold text-[17px] leading-snug">{u.titel}</div>
                  <HilfsmittelZeichen mit={u.hilfsmittel === 'mit'} />
                </div>
                <div className="mt-1.5 text-[15px] leading-relaxed text-[#34363a] line-clamp-2"><Tex text={u.text.split('\n')[0]} /></div>
                <div className="mt-auto pt-3 flex items-center gap-2 text-sm text-[var(--muted)]">
                  <span className="flex gap-1" aria-hidden>{[1, 2, 3].map((n) => <i key={n} className={`w-2 h-2 rounded-full ${n <= u.stufe ? 'bg-[#d69a35]' : 'bg-[#e4e2dc]'}`} />)}</span>
                  {STUFE[u.stufe]}{u.lk ? ' · LK' : ''}
                  {bew[u.id] !== undefined && <span className={`ml-auto font-medium ${bew[u.id] === 2 ? 'text-[#2f6e45]' : 'text-[#a85a10]'}`}>{BEW[bew[u.id]]}</span>}
                </div>
              </Link>
            ))}
          </div>
        </section>
      ))}
      {!gruppen.length && (
        <div className="grid gap-3 justify-items-center">
          <MascotSay expression="curious" size={52}>Dazu habe ich noch keine Aufgabe.</MascotSay>
          <button onClick={alles} className="okto-dark px-5 h-11 rounded-xl font-medium">Alle Aufgaben zeigen</button>
        </div>
      )}
      {thema && gruppen.length > 0 && (
        <button onClick={alles} className="self-center px-5 h-11 rounded-xl border border-[var(--line)] bg-white font-medium">Alle {meine.length} Aufgaben zeigen</button>
      )}
      <Werbung klein text={<><b>Abi-Aufgaben mit Plan?</b> In der Nachhilfe üben wir genau das, in kleinen Gruppen.</>} />
      <p className="text-sm text-center text-[var(--muted)]">{geloest} von {meine.length} Aufgaben gelöst</p>
    </div>
  );
}
