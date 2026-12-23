'use client';

import Link from 'next/link';
import { useState } from 'react';
import { ItemBild, SumiDeko } from '@/app/components/SumiDeko';
import { Muenze, Werbung } from '@/app/components/lernwelt/Teile';
import { itemById } from '@/lib/learnsome-shop';
import { MAX_SUMS_TAG, SEK_PRO_SUM, sumsFuer } from '@/lib/lernwelt/lernzeit';

const TIPPS = [
  'Lieber jeden Tag 20 Minuten als einmal pro Woche drei Stunden. Dein Gehirn speichert beim Wiederholen.',
  'Rechne Aufgaben erst selbst, bevor du die Lösung aufdeckst. Auch ein falscher Versuch hilft beim Merken.',
  'Die Karteikarten kommen genau dann wieder, wenn du sie fast vergessen hättest. Darum lohnt sich das tägliche Wiederholen.',
  'Im Abi gibt es einen Teil ohne Hilfsmittel. Übe Ableiten und pH-Werte auch mal ganz ohne Taschenrechner.',
  'Erklär ein Thema einem Freund. Wenn du es erklären kannst, sitzt es.',
  'Handy weg, 25 Minuten konzentriert, 5 Minuten Pause: So schaffst du mehr in kürzerer Zeit.',
  'Schreib bei jeder Aufgabe zuerst auf, was gegeben und was gesucht ist. Das spart im Abi Zeit.',
  'Fehler sind Daten: Markier dir Aufgaben mit „teilweise“ und mach sie in ein paar Tagen nochmal.',
  'Schlaf gehört zum Lernen. Was du abends wiederholst, festigt sich über Nacht.',
  'Bei Sachaufgaben immer mit einem Antwortsatz und Einheit enden. Dafür gibt es im Abi Punkte.',
];

type Props = {
  name: string;
  deko: Record<string, string>;
  inventar: string[];
  sekunden: number;
  faellig: number;
  weiter: { pfad: string; pfadTitel: string; station: string } | null;
  aufgabe: { id: string; titel: string; thema: string } | null;
  tage: number | null;
  stunde: number;
  tagNr: number;
  fertigeStationen: number;
};

export function Start({ name, deko: dekoStart, inventar, sekunden, faellig, weiter, aufgabe, tage, stunde, tagNr, fertigeStationen }: Props) {
  const [deko, setDeko] = useState(dekoStart);
  const vorname = name.split(' ')[0];
  const minuten = Math.floor(sekunden / 60);
  const sums = sumsFuer(sekunden);
  const zielMin = (MAX_SUMS_TAG * SEK_PRO_SUM) / 60;
  const geschafft = sums >= MAX_SUMS_TAG;
  const gruss = stunde < 11 ? 'Guten Morgen' : stunde < 18 ? 'Hallo' : 'Guten Abend';

  const satz = geschafft
    ? `Tagesziel geschafft: ${minuten} Minuten! Alle Sums für heute sind eingesammelt. Was du jetzt noch lernst, ist Bonus für dein Abi.`
    : minuten > 0
      ? `Schon ${minuten} ${minuten === 1 ? 'Minute' : 'Minuten'} heute, stark. Noch ${zielMin - minuten} bis zum vollen Tagesziel.`
      : fertigeStationen === 0
        ? 'Schön, dass du da bist! Fang mit dem ersten Pfad an. Für jede aktive Lernminute sammelst du Sums.'
        : stunde >= 20
          ? 'Noch eine kurze Runde vor dem Schlafen? Ein paar Karten reichen schon.'
          : 'Bereit für heute? Schon 10 Minuten bringen dich weiter.';
  const ausdruck = geschafft ? 'celebrate' : minuten > 0 ? 'joy' : 'curious';

  async function tragen(id: string) {
    const it = itemById(id);
    if (!it) return;
    const an = deko[it.slot] !== id;
    const neu = { ...deko };
    if (an) neu[it.slot] = id;
    else delete neu[it.slot];
    setDeko(neu);
    await fetch('/api/abi/deko', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ item: id, an }) });
  }

  return (
    <>
      <section className="rounded-3xl bg-white border border-[var(--line)] p-5 pt-6 text-center">
        <h1 className="text-2xl" style={{ fontFamily: 'var(--f-head)' }}>
          {gruss}, {vorname}!
        </h1>
        <div className="mt-14 mb-4 flex justify-center">
          <SumiDeko size={150} equipped={deko} expression={ausdruck} listen follow />
        </div>
        <div className="relative mx-auto max-w-[320px] rounded-2xl bg-[#eef5f7] px-4 py-3 text-[15px] leading-snug">
          <span className="absolute -top-2 left-1/2 -translate-x-1/2 w-4 h-4 rotate-45 bg-[#eef5f7]" />
          <span className="relative">{satz}</span>
        </div>

        <div className="mt-5 text-left">
          <div className="flex items-center text-sm">
            <span className="font-semibold">Heute</span>
            <span className="ml-auto flex items-center gap-1 font-semibold text-[#8a5a12]">
              {sums} / {MAX_SUMS_TAG} <Muenze s={14} />
            </span>
          </div>
          <div className="mt-1.5 h-3 rounded-full bg-[#eceae4] overflow-hidden">
            <div className="h-full rounded-full bg-gradient-to-r from-[#e7b84e] to-[#d69a35] transition-all" style={{ width: `${(sums / MAX_SUMS_TAG) * 100}%` }} />
          </div>
          <div className="mt-1 text-xs text-[var(--muted)]">
            {minuten} von {zielMin} Minuten · alle 2 Minuten aktives Lernen gibt 1 Sum
          </div>
        </div>
      </section>

      {weiter && (
        <Link href={`/abi/pfade/${weiter.pfad}`} className="okto-dark rounded-2xl px-5 py-4 flex items-center gap-3">
          <div className="flex-1 text-left">
            <div className="text-xs opacity-70 uppercase tracking-wider">Weiter lernen · {weiter.pfadTitel}</div>
            <div className="font-semibold text-[17px]">{weiter.station}</div>
          </div>
          <span className="text-xl">→</span>
        </Link>
      )}

      <div className="grid grid-cols-2 gap-3">
        <Link href="/abi/karten" className="bg-white border border-[var(--line)] rounded-2xl p-4">
          <div className="text-3xl font-semibold" style={{ fontFamily: 'var(--f-head)' }}>
            {faellig}
          </div>
          <div className="text-sm text-[var(--muted)]">{faellig === 1 ? 'Karte wartet' : 'Karten warten'}</div>
        </Link>
        <div className="bg-white border border-[var(--line)] rounded-2xl p-4">
          <div className="text-3xl font-semibold" style={{ fontFamily: 'var(--f-head)' }}>
            {tage ?? '–'}
          </div>
          <div className="text-sm text-[var(--muted)]">Tage bis zum Abi</div>
        </div>
      </div>

      {aufgabe && (
        <Link href={`/abi/ueben/${aufgabe.id}`} className="block bg-white border border-[var(--line)] rounded-2xl p-4">
          <div className="text-xs font-semibold uppercase tracking-wider text-[#2f6f84]">Aufgabe des Tages · {aufgabe.thema}</div>
          <div className="mt-1 font-semibold">{aufgabe.titel}</div>
        </Link>
      )}

      <section className="rounded-2xl border border-[#d8e7ec] bg-[#f3f8fa] p-4">
        <div className="text-xs font-semibold uppercase tracking-wider text-[#2f6f84]">Tipp des Tages</div>
        <p className="mt-1 text-[15px] leading-snug">{TIPPS[tagNr % TIPPS.length]}</p>
      </section>

      <section className="bg-white border border-[var(--line)] rounded-2xl p-4">
        <div className="text-sm font-semibold">Sumis Sachen</div>
        {inventar.length ? (
          <>
            <div className="mt-3 flex gap-3 overflow-x-auto">
              {inventar.map((id) => {
                const an = Object.values(deko).includes(id);
                return (
                  <button key={id} onClick={() => tragen(id)} className={`shrink-0 rounded-xl border-2 p-2 ${an ? 'border-[#2f6f84] bg-[#eef5f7]' : 'border-[var(--line)]'}`} aria-pressed={an}>
                    <ItemBild id={id} size={52} />
                    <div className="text-[11px] mt-1">{itemById(id)?.name}</div>
                  </button>
                );
              })}
            </div>
            <div className="mt-2 text-xs text-[var(--muted)]">Tippen zum Anziehen oder Ablegen</div>
          </>
        ) : (
          <p className="mt-1 text-sm text-[var(--muted)]">Am Ende mancher Pfade wartet ein Item für Sumi, etwa alle drei Tage, wenn du 45 Minuten am Tag je Fach lernst.</p>
        )}
      </section>

      <Werbung klein text={<><b>Mit Plan zum Abi:</b> Nachhilfe in Mathe und Chemie, einzeln oder in kleinen Gruppen.</>} />
    </>
  );
}
