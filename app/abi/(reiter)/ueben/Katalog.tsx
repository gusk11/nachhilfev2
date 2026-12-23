'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { MascotSay } from '@/app/components/Mascot';
import { Tex } from '@/app/components/lernpfad/Aufgaben';
import { Muenze, Werbung } from '@/app/components/lernwelt/Teile';
import { UEBUNGEN } from '@/lib/lernwelt/uebungen';
import { PFADE } from '@/lib/lernwelt/themen';

const STUFE = ['', 'leicht', 'mittel', 'schwer'];
const BEW = ['nicht gelöst', 'teilweise', '✓ gelöst'];

function Chip({ an, onClick, children }: { an: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
  <button onClick={onClick} className={`px-3 py-1.5 rounded-full border whitespace-nowrap text-sm ${an ? 'bg-[#2f6f84] text-white border-[#2f6f84]' : 'bg-white border-[var(--line)]'}`}>
    {children}
  </button>
  );
}

export function Katalog({ faecher }: { faecher: Record<string, 'GK' | 'LK'> }) {
  const [bew, setBew] = useState<Record<string, number>>({});
  const [hm, setHm] = useState<'alle' | 'ohne' | 'mit'>('alle');
  const [stufe, setStufe] = useState(0);
  const [thema, setThema] = useState('');
  const [nurOffen, setNurOffen] = useState(false);

  useEffect(() => {
    fetch('/api/abi/aufgabe')
      .then((r) => (r.ok ? r.json() : {}))
      .then(setBew)
      .catch(() => {});
  }, []);

  const titel = (pfad: string, st: string) => PFADE.find((p) => p.id === pfad)?.stationen.find((x) => x.id === st)?.titel ?? st;
  const meine = useMemo(
    () =>
      UEBUNGEN.filter((u) => {
        const p = PFADE.find((x) => x.id === u.pfad);
        const k = p && faecher[p.fach];
        return k && (k === 'LK' || !u.lk);
      }),
    [faecher],
  );
  const themen = [...new Set(meine.map((u) => `${u.pfad}:${u.thema}`))];
  const liste = meine.filter(
    (u) => (hm === 'alle' || u.hilfsmittel === hm) && (!stufe || u.stufe === stufe) && (!thema || `${u.pfad}:${u.thema}` === thema) && (!nurOffen || bew[u.id] !== 2),
  );
  const geloest = meine.filter((u) => bew[u.id] === 2).length;

  return (
    <>
      <div className="text-sm text-[var(--muted)]">
        {geloest} von {meine.length} Aufgaben gelöst · nach Art von Abituraufgaben aus Sachsen
      </div>
      <select value={thema} onChange={(e) => setThema(e.target.value)} className="h-10 px-3 rounded-xl border border-[var(--line)] bg-white text-sm" aria-label="Thema">
        <option value="">Alle Themen</option>
        {themen.map((x) => (
          <option key={x} value={x}>
            {titel(...(x.split(':') as [string, string]))}
          </option>
        ))}
      </select>
      <div className="flex gap-2 overflow-x-auto pb-1 -mx-4 px-4">
        <Chip an={hm === 'ohne'} onClick={() => setHm(hm === 'ohne' ? 'alle' : 'ohne')}>
          ohne Hilfsmittel
        </Chip>
        <Chip an={hm === 'mit'} onClick={() => setHm(hm === 'mit' ? 'alle' : 'mit')}>
          mit CAS
        </Chip>
        {[1, 2, 3].map((s) => (
          <Chip key={s} an={stufe === s} onClick={() => setStufe(stufe === s ? 0 : s)}>
            {STUFE[s]}
          </Chip>
        ))}
        <Chip an={nurOffen} onClick={() => setNurOffen(!nurOffen)}>
          noch offen
        </Chip>
      </div>
      {liste.map((u, i) => (
        <div key={u.id} className="contents">
          <Link href={`/abi/ueben/${u.id}`} className="block bg-white border border-[var(--line)] rounded-2xl p-4">
            <div className="flex items-center gap-2 text-xs">
              <span className="font-semibold uppercase tracking-wider text-[#2f6f84] truncate">{titel(u.pfad, u.thema)}</span>
              <span className="text-[var(--muted)] whitespace-nowrap">
                · {u.hilfsmittel === 'ohne' ? 'ohne Hilfsmittel' : 'mit CAS'} · {STUFE[u.stufe]}
                {u.lk ? ' · LK' : ''}
              </span>
              <span className="ml-auto flex items-center gap-1 font-semibold text-[#8a5a12]">
                +{u.stufe} <Muenze s={14} />
              </span>
            </div>
            <div className="mt-1.5 font-semibold">{u.titel}</div>
            <div className="mt-0.5 text-[15px] text-[#34363a] line-clamp-2">
              <Tex text={u.text.split('\n')[0]} />
            </div>
            {bew[u.id] !== undefined && <div className={`text-xs mt-1.5 font-medium ${bew[u.id] === 2 ? 'text-[#2f6e45]' : 'text-[var(--muted)]'}`}>{BEW[bew[u.id]]}</div>}
          </Link>
          {i === 5 && <Werbung klein text={<><b>Abi-Aufgaben mit Plan?</b> In der Nachhilfe üben wir genau das, in kleinen Gruppen.</>} />}
        </div>
      ))}
      {!liste.length && (
        <MascotSay expression="curious" size={48}>
          Zu diesen Filtern gibt es noch keine Aufgaben. Gerade fertig sind die Aufgaben zur Differentialrechnung, Chemie folgt.
        </MascotSay>
      )}
    </>
  );
}
