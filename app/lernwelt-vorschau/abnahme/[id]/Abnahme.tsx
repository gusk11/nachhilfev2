'use client';

import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useState } from 'react';
import { AufgabeKarte, Bilder, Tex } from '@/app/components/lernpfad/Aufgaben';
import { setzeNotiz, useNotizen, type Notiz } from '../notizen';
import { sammeln, type Eintrag } from '../sammeln';

const Animation = dynamic(() => import('@/app/components/animation/register').then((m) => m.Animation), { ssr: false, loading: () => <div className="h-64 rounded-2xl bg-[#f4f6f7] animate-pulse" /> });

const knopf = 'min-h-11 rounded-xl px-4 text-[15px] font-semibold border';
const feld = 'mt-2 w-full rounded-xl border border-[#9fb8c1] bg-white p-3 text-[16px]';

function Karte({ e, n, setze }: { e: Eintrag; n: Notiz; setze: (n: Notiz) => void }) {
  const [auf, setAuf] = useState(false);
  const offen = auf || !!n.text;
  return (
    <article id={`g${e.nr}`} className="min-w-0">
      <div className="flex items-baseline gap-2 mb-2">
        <b className="shrink-0 rounded-lg bg-[#2f6f84] text-[#fff] px-2 py-0.5 text-sm">{e.nr}</b>
        <span className="text-sm text-[var(--muted)]">{e.ort}</span>
      </div>
      {!e.aufgabe && <p className="text-[15px] leading-snug mb-2"><Tex text={e.text} /></p>}
      {e.anim && <Animation id={e.anim} />}
      {e.aufgabe && <AufgabeKarte a={e.aufgabe} vn="" fuss={null} onFertig={() => {}} />}
      {e.bilder?.map((b, i) => <Bilder key={i} bild={b} className="mb-2" />)}
      <div className="mt-3 flex gap-2">
        <button aria-pressed={!!n.ok} onClick={() => { setAuf(false); setze(n.ok ? {} : { ok: true }); }} className={`${knopf} ${n.ok ? 'bg-[#2f7a3d] border-[#2f7a3d] text-[#fff]' : 'border-[#9fb8c1]'}`}>Passt</button>
        <button aria-expanded={offen} onClick={() => { setAuf(!offen); if (n.ok) setze({}); }} className={`${knopf} ${offen ? 'bg-[#fdf3dc] border-[#d9a441] text-[#8a5a12]' : 'border-[#9fb8c1]'}`}>Ändern</button>
      </div>
      {offen && <textarea aria-label={`Änderung zu ${e.nr}`} rows={3} value={n.text ?? ''} onChange={(ev) => { setAuf(true); setze({ text: ev.target.value }); }} placeholder="Was soll anders werden?" className={feld} />}
    </article>
  );
}

export function Abnahme({ id, titel }: { id: string; titel: string }) {
  const gruppen = sammeln(id);
  const n = useNotizen(id);
  const [meldung, setMeldung] = useState('');
  const [ausgabe, setAusgabe] = useState(false);
  const setze = (key: string) => (x: Notiz) => setMeldung(setzeNotiz(id, key, x) ? '' : 'Dein Browser speichert hier nichts. Schreib die Änderung bitte direkt in den Chat.');

  const alle = gruppen.flatMap((g) => g.eintraege);
  const passt = alle.filter((e) => n[e.key]?.ok).length;
  const zeilen = gruppen.flatMap((g) => [
    ...g.eintraege.filter((e) => n[e.key]?.text?.trim()).map((e) => `- ${e.nr} (${g.titel}, ${e.ort}${e.anim ? `, Animation ${e.anim}` : ''}): ${n[e.key].text!.trim()}`),
    ...(n[`allgemein:${g.key}`]?.text?.trim() ? [`- ${g.titel}, allgemein: ${n[`allgemein:${g.key}`].text!.trim()}`] : []),
  ]);
  const offen = alle.filter((e) => !n[e.key]?.ok && !n[e.key]?.text?.trim()).map((e) => e.nr);
  const text = [`Abnahme ${titel} (${id}): ${passt} von ${alle.length} passt`, ...(zeilen.length ? ['Änderungen:', ...zeilen] : ['Keine Änderungen.']), ...(offen.length ? [`Noch nicht angeschaut: ${offen.join(', ')}`] : [])].join('\n');

  const kopieren = async () => {
    try { await navigator.clipboard.writeText(text); setMeldung('Kopiert. Jetzt in den Chat einfügen.'); }
    catch { setAusgabe(true); setMeldung('Bitte den Text unten markieren und kopieren.'); }
  };

  return (
    <div className="min-h-[100dvh] bg-white">
      <main className="max-w-4xl mx-auto p-4 pb-40 lg:p-6 lg:pb-40">
        <Link href="/lernwelt-vorschau/abnahme" className="inline-flex min-h-11 items-center text-[#2f6f84] underline">Alle Pfade</Link>
        <h1 className="text-3xl" style={{ fontFamily: 'var(--f-head)' }}>{titel}</h1>
        <Link href={`/lernwelt-vorschau/pfad/${id}`} className="inline-flex min-h-11 items-center text-[#2f6f84] underline">Ganzen Pfad öffnen</Link>
        {gruppen.length === 0 && <p className="mt-8">Dieser Pfad ist noch nicht gebaut.</p>}
        {gruppen.map((g) => (
          <section key={g.key} className="mt-8">
            <h2 className="text-2xl mb-4 border-b border-[var(--line)] pb-2" style={{ fontFamily: 'var(--f-head)' }}>{g.titel}</h2>
            {g.eintraege.length === 0 && <p className="mb-4 text-[var(--muted)]">Keine Grafiken in dieser Station.</p>}
            <div className="grid grid-cols-1 gap-x-6 gap-y-10 md:grid-cols-2 items-start">
              {g.eintraege.map((e) => <Karte key={e.key} e={e} n={n[e.key] ?? {}} setze={setze(e.key)} />)}
            </div>
            <label className="mt-6 block text-[15px] font-semibold">
              Allgemein zu diesem Abschnitt
              <textarea rows={2} value={n[`allgemein:${g.key}`]?.text ?? ''} onChange={(ev) => setze(`allgemein:${g.key}`)({ text: ev.target.value })} className={`${feld} font-normal`} />
            </label>
          </section>
        ))}
        {ausgabe && <textarea readOnly aria-label="Alle Anmerkungen" rows={8} value={text} onFocus={(ev) => ev.target.select()} className={`${feld} mt-8`} />}
      </main>
      {alle.length > 0 && (
        <div className="fixed inset-x-0 bottom-0 border-t border-[var(--line)] bg-white p-3">
          <div className="max-w-4xl mx-auto flex items-center gap-3">
            <p className="flex-1 min-w-0 text-sm" role="status">{meldung || `${passt} von ${alle.length} passt, ${zeilen.length} ${zeilen.length === 1 ? 'Änderung' : 'Änderungen'}`}</p>
            <button onClick={kopieren} className={`${knopf} shrink-0 bg-[#2f6f84] border-[#2f6f84] text-[#fff]`}>Für den Chat kopieren</button>
          </div>
        </div>
      )}
    </div>
  );
}
