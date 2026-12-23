'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { MascotSay, mascot } from '@/app/components/Mascot';
import { Bilder, Tex } from '@/app/components/lernpfad/Aufgaben';
import { Werbung } from '@/app/components/lernwelt/Teile';
import { Lernzeit } from '@/app/components/lernwelt/Lernzeit';
import { FAECHER, PFADE } from '@/lib/lernwelt/themen';
import type { Karte } from '@/lib/lernwelt/karten/typen';
import { previews, type CardState, type Grade } from '@/lib/srs';

type K = Karte & { fsrs: CardState | null };
const NOTEN: [Grade, string, string][] = [
  [1, 'Nochmal', 'border-[#c44] text-[#b23a2a]'],
  [2, 'Schwer', 'border-[#c4862a] text-[#8a5a12]'],
  [3, 'Gut', 'border-[#2f6f84] text-[#2f6f84]'],
  [4, 'Leicht', 'border-[#2f6e45] text-[#2f6e45]'],
];
const WERBUNG_ALLE = 12; // nach so vielen Karten ein dezenter Hinweis

export function Feed() {
  const router = useRouter();
  const [karten, setKarten] = useState<K[] | null>(null);
  const [gesamt, setGesamt] = useState(0);
  const [um, setUm] = useState(false);
  const [geschafft, setGeschafft] = useState(0);
  const [werbung, setWerbung] = useState(false);

  useEffect(() => {
    let weg = false;
    fetch('/api/abi/karten')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!d || weg) return;
        setKarten(d.karten);
        setGesamt(d.gesamt);
      });
    return () => {
      weg = true;
    };
  }, []);

  if (!karten) return <div className="h-40" />;
  const k = karten[0];
  const pfad = k ? PFADE.find((p) => p.id === k.pfad) : undefined;
  const thema = pfad?.stationen.find((s) => s.id === k.station)?.titel ?? '';

  async function bewerten(note: Grade) {
    if (!k) return;
    const r = await fetch('/api/abi/karten', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ id: k.id, note }) });
    const d = r.ok ? await r.json() : null;
    setUm(false);
    const neu = geschafft + 1;
    setGeschafft(neu);
    // „Nochmal“ kommt in dieser Sitzung hinten wieder dran
    setKarten((alt) => {
      const rest = (alt ?? []).slice(1);
      return note === 1 && d ? [...rest, { ...k, fsrs: d.fsrs }] : rest;
    });
    if (neu % WERBUNG_ALLE === 0) setWerbung(true);
    if (karten!.length === 1 && note !== 1) {
      mascot('celebrate');
      router.refresh();
    }
  }

  if (werbung)
    return (
      <>
        <Werbung />
        <button onClick={() => setWerbung(false)} className="okto-dark py-3 rounded-xl font-medium">
          Weiter mit den Karten
        </button>
      </>
    );

  if (!k)
    return (
      <>
        {gesamt === 0 ? (
          <MascotSay expression="curious" size={52}>
            Deine Karten kommen aus den Lernpfaden: Sobald du eine Station schaffst, landen ihre Karten hier. <Link href="/abi/pfade" className="underline">Zu den Pfaden</Link>
          </MascotSay>
        ) : (
          <MascotSay expression="celebrate" size={52}>
            Alles wiederholt{geschafft ? `, ${geschafft} Karten heute` : ''}! Ich melde mich, wenn die nächsten Karten fällig sind.
          </MascotSay>
        )}
      </>
    );

  const vor = previews(k.fsrs);
  return (
    <>
      <Lernzeit />
      <div className="flex items-center gap-2 text-sm">
        <span className="font-semibold">Noch {karten.length} Karten</span>
      </div>
      <button
        onClick={() => setUm(true)}
        className="bg-white border border-[var(--line)] rounded-3xl p-6 min-h-[340px] flex flex-col text-left shadow-sm"
        aria-label={um ? 'Rückseite' : 'Karte umdrehen'}
      >
        <div className="text-xs font-semibold uppercase tracking-wider text-[#2f6f84]">
          {pfad ? FAECHER[pfad.fach] : ''} · {thema}
          {!k.fsrs && <span className="ml-2 text-[#a3701d]">neu</span>}
        </div>
        <div className="flex-1 grid place-items-center text-center py-4">
          <div className="w-full min-w-0">
            <div className="text-xl leading-snug whitespace-pre-line" style={{ fontFamily: 'var(--f-head)' }}>
              <Tex text={k.vorne} />
            </div>
            {k.bild && !um && <Bilder bild={k.bild} className="mt-5" />}
            {um && (
              <div className="mt-5 pt-5 border-t border-[var(--line)] text-[16px] leading-relaxed whitespace-pre-line">
                <Tex text={k.hinten} />
                {k.bildHinten && <Bilder bild={k.bildHinten} className="mt-4" />}
              </div>
            )}
          </div>
        </div>
        {!um && <div className="text-xs text-center text-[var(--muted)]">Erst selbst überlegen, dann tippen zum Umdrehen</div>}
      </button>
      {um && (
        <div className="grid grid-cols-4 gap-2">
          {NOTEN.map(([n, name, farbe]) => (
            <button key={n} onClick={() => bewerten(n)} className={`py-2.5 rounded-xl border-2 bg-white text-sm font-semibold flex flex-col items-center ${farbe}`}>
              {name}
              <span className="text-[11px] font-normal text-[var(--muted)]">{n === 1 ? 'gleich' : `in ${vor[n]}`}</span>
            </button>
          ))}
        </div>
      )}
    </>
  );
}
