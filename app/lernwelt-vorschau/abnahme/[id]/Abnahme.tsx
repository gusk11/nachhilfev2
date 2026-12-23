'use client';

import dynamic from 'next/dynamic';
import { AufgabeKarte, Bilder, Tex, type Aufgabe, type Bild } from '@/app/components/lernpfad/Aufgaben';
import { inhaltFuer } from '@/lib/lernwelt/inhalte';
import { UEBUNGEN } from '@/lib/lernwelt/uebungen';

const Animation = dynamic(() => import('@/app/components/animation/register').then((m) => m.Animation), { ssr: false, loading: () => <div className="h-64 rounded-2xl bg-[#f4f6f7] animate-pulse" /> });

type Eintrag = { ort: string; text: string; inhalt: React.ReactNode };
/** Diese Aufgabenarten bestehen selbst aus einem Bild zum Anfassen */
const ZUM_ANFASSEN = ['entdecken', 'anpassen', 'graphwahl', 'tippen', 'sekante', 'tangente'];

const bilder = (a: Aufgabe): Bild[] => [
  ...('grafik' in a && a.grafik ? [a.grafik] : []),
  ...('nachher' in a && a.nachher ? [a.nachher] : []),
];

function sammeln(id: string) {
  const animationen: Eintrag[] = [], standbilder: Eintrag[] = [];
  (inhaltFuer(id, 'LK') ?? []).forEach((s, i) =>
    s.aufgaben.forEach((a, k) => {
      const ort = `Station ${i + 1} ${s.titel}, Karte ${k + 1}${a.lk || s.lk ? ' (LK)' : ''}`;
      const text = 'frage' in a ? a.frage : a.titel;
      if (a.typ === 'animation') animationen.push({ ort, text, inhalt: <Animation id={a.anim} /> });
      else if (ZUM_ANFASSEN.includes(a.typ)) standbilder.push({ ort, text: '', inhalt: <AufgabeKarte a={a} vn="" fuss={null} onFertig={() => {}} /> });
      else if (bilder(a).length) standbilder.push({ ort, text, inhalt: bilder(a).map((b, n) => <Bilder key={n} bild={b} className="mb-2" />) });
    }),
  );
  for (const u of UEBUNGEN) if (u.pfad === id && u.grafik) standbilder.push({ ort: 'Üben', text: u.titel, inhalt: <Bilder bild={u.grafik} /> });
  return { animationen, standbilder };
}

function Liste({ name, kuerzel, eintraege }: { name: string; kuerzel: string; eintraege: Eintrag[] }) {
  return (
    <section className="mt-8">
      <h2 className="text-2xl mb-3" style={{ fontFamily: 'var(--f-head)' }}>{name} ({eintraege.length})</h2>
      <div className="grid grid-cols-1 gap-x-6 gap-y-8 md:grid-cols-2 items-start">
        {eintraege.map((e, i) => (
          <article key={i} id={`${kuerzel}${i + 1}`} className="min-w-0">
            <div className="flex items-baseline gap-2 mb-2">
              <b className="shrink-0 rounded-lg bg-[#2f6f84] text-[#fff] px-2 py-0.5 text-sm">{kuerzel}{i + 1}</b>
              <span className="text-sm text-[var(--muted)]">{e.ort}</span>
            </div>
            {e.text && <p className="text-[15px] leading-snug mb-2"><Tex text={e.text} /></p>}
            {e.inhalt}
          </article>
        ))}
      </div>
    </section>
  );
}

export function Abnahme({ id, titel }: { id: string; titel: string }) {
  const { animationen, standbilder } = sammeln(id);
  return (
    <div className="min-h-[100dvh] bg-white">
      <main className="max-w-4xl mx-auto p-4 lg:p-6">
        <h1 className="text-3xl" style={{ fontFamily: 'var(--f-head)' }}>{titel}</h1>
        <p className="mt-1 text-[15px]">
          Zum Abnehmen reichen die Nummern, zum Beispiel „A3 zu schnell, B5 weg“. <a href={`/lernwelt-vorschau/pfad/${id}`} className="underline text-[#2f6f84]">Ganzen Pfad öffnen</a>
        </p>
        {animationen.length + standbilder.length === 0 && <p className="mt-8">Für diesen Pfad gibt es noch keine Bilder.</p>}
        {animationen.length > 0 && <Liste name="Animationen" kuerzel="A" eintraege={animationen} />}
        {standbilder.length > 0 && <Liste name="Bilder" kuerzel="B" eintraege={standbilder} />}
      </main>
    </div>
  );
}
