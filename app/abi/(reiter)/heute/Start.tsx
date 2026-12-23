'use client';

import { rufname } from '@/lib/lernwelt/marke';
import { an } from '@/lib/vorname';
import Link from 'next/link';
import { useEffect } from 'react';
import { Tour } from './Tour';
import { mascot, type Expression } from '@/app/components/Mascot';
import { SumiDeko } from '@/app/components/SumiDeko';
import { Muenze, Werbung } from '@/app/components/lernwelt/Teile';
import { MAX_SUMS_TAG, SEK_PRO_SUM, sumsFuer } from '@/lib/lernwelt/lernzeit';

/** Kleine Gesten zwischendurch, damit Sumi lebendig wirkt */
const EMOTES: Expression[] = ['wink', 'curious', 'idea', 'joy', 'think', 'surprise', 'proud'];

type Props = {
  name: string;
  deko: Record<string, string>;
  sekunden: number;
  faellig: number;
  weiter: { pfad: string; pfadTitel: string; station: string } | null;
  aufgabe: { id: string; titel: string; thema: string } | null;
  tage: number | null;
  stunde: number;
  fertigeStationen: number;
};

export function Start({ name, deko, sekunden, faellig, weiter, aufgabe, tage, stunde, fertigeStationen }: Props) {
  const vorname = rufname(name);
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

  // Alle 8 bis 16 Sekunden eine Geste, nicht zweimal dieselbe hintereinander
  useEffect(() => {
    let letzte = -1;
    let t: ReturnType<typeof setTimeout>;
    const planen = () => {
      t = setTimeout(() => {
        letzte = (letzte + 1 + Math.floor(Math.random() * (EMOTES.length - 1))) % EMOTES.length;
        if (!document.hidden) mascot(EMOTES[letzte]);
        planen();
      }, 8000 + Math.random() * 8000);
    };
    planen();
    return () => clearTimeout(t);
  }, []);

  return (
    <>
      <section className="rounded-3xl bg-white border border-[var(--line)] p-5 pt-6 text-center">
        <h1 className="text-2xl" style={{ fontFamily: 'var(--f-head)' }}>
          {gruss}{an(vorname)}!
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

      <Link href="/abi/stand" className="bg-white border border-[var(--line)] rounded-2xl p-4 flex items-center gap-4">
        <svg width="44" height="44" viewBox="0 0 44 44" fill="none" strokeWidth="3" aria-hidden><path d="M22 13v5q0 5-6 7l-4 3M22 18q0 5 6 7l4 3" stroke="#b9d3db" /><circle cx="22" cy="8" r="5.5" fill="#2f6f84" /><circle cx="11" cy="34" r="5.5" stroke="#2f6f84" /><circle cx="33" cy="34" r="5.5" stroke="#2f6f84" /></svg>
        <div className="flex-1">
          <div className="font-semibold">Deine Themenkarte</div>
          <div className="text-sm text-[var(--muted)]">{fertigeStationen ? `${fertigeStationen} ${fertigeStationen === 1 ? 'Station' : 'Stationen'} geschafft. Sieh, was als Nächstes passt.` : 'Sieh, wie die Themen aufeinander aufbauen.'}</div>
        </div>
        <span className="text-xl text-[#2f6f84]">→</span>
      </Link>

      {aufgabe && (
        <Link href={`/abi/ueben/${aufgabe.id}`} className="block bg-white border border-[var(--line)] rounded-2xl p-4">
          <div className="text-xs font-semibold uppercase tracking-wider text-[#2f6f84]">Aufgabe des Tages · {aufgabe.thema}</div>
          <div className="mt-1 font-semibold">{aufgabe.titel}</div>
        </Link>
      )}

      <Tour neu={fertigeStationen === 0} />
      <Werbung klein text={<><b>Mit Plan zum Abi:</b> Nachhilfe in Mathe und Chemie, einzeln oder in kleinen Gruppen.</>} />
    </>
  );
}
