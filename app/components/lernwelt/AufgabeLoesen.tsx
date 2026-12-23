'use client';

import { useState } from 'react';
import { MascotSay, mascot } from '@/app/components/Mascot';
import { Graph } from '@/app/components/lernpfad/Graph';
import { Ablauf, lesezeit } from '@/app/components/lernpfad/Ablauf';
import { Tex } from '@/app/components/lernpfad/Aufgaben';
import { Hilfsmittel, HilfsmittelZeichen } from './Hilfsmittel';
import { Material } from './Material';
import type { Teil, Uebung } from '@/lib/lernwelt/uebungen/typen';
import { pfadDef } from '@/lib/lernwelt/themen';

const ABC = 'abcdefgh';
/** Wofür es Punkte gibt. Ohne eigene Liste: ein Punkt je Lösungsschritt und einer fürs Ergebnis. */
export const punkteVon = (t: Teil) => t.punkte ?? [...t.schritte.map((s) => s.titel), 'Ergebnis stimmt'];
export const punkteGesamt = (u: Uebung) => u.teile.reduce((n, t) => n + punkteVon(t).length, 0);

function Text({ u, fragen = false }: { u: Uebung; fragen?: boolean }) {
  return (
    <>
      <div className="text-[17px] leading-relaxed whitespace-pre-line"><Tex text={u.text} /></div>
      {u.grafik && <Graph {...u.grafik} className="mt-3 border border-[var(--line)]" />}
      {u.material && <Material material={u.material} />}
      {fragen && (
        <ol className="mt-5 grid gap-3">
          {u.teile.map((t, i) => (
            <li key={i} className="flex gap-2.5 text-[16px]">
              {u.teile.length > 1 && <b className="text-[#2f6f84]">{ABC[i]})</b>}
              <span className="flex-1 min-w-0"><Tex text={t.frage} /></span>
              <span className="text-sm text-[var(--muted)] whitespace-nowrap">{punkteVon(t).length} P</span>
            </li>
          ))}
        </ol>
      )}
    </>
  );
}

/**
 * Eine Übungsaufgabe: erst ganz lesen, dann Teil für Teil lösen, Punkte selbst abhaken, am Ende der Score.
 * onScore bekommt den Anteil 0 bis 1. naechste.auto: Es geht von selbst zur nächsten Aufgabe.
 */
export function AufgabeLoesen({ u, onScore, onZurueck, naechste }: { u: Uebung; onScore?: (anteil: number) => void; onZurueck: () => void; naechste?: { titel: string; los: () => void; auto: boolean } }) {
  const [i, setI] = useState(-1); // -1 = lesen, teile.length = Auswertung
  const [auf, setAuf] = useState(0); // aufgedeckte Schritte, danach die Lösung
  const [haken, setHaken] = useState<boolean[][]>(() => u.teile.map((t) => punkteVon(t).map(() => false)));
  const teil = u.teile[i] as Teil | undefined;
  const hat = haken.map((h) => h.filter(Boolean).length);
  const summe = hat.reduce((a, b) => a + b, 0), max = punkteGesamt(u);
  const anteil = summe / max;
  const geloest = !!teil && auf > teil.schritte.length;

  const starten = () => {
    setHaken(u.teile.map((t) => punkteVon(t).map(() => false)));
    setAuf(0);
    setI(0);
    scrollTo(0, 0);
  };
  const weiter = () => {
    if (i + 1 >= u.teile.length) {
      onScore?.(anteil);
      mascot(anteil >= 0.8 ? 'celebrate' : 'proud');
    }
    setAuf(0);
    setI(i + 1);
    scrollTo(0, 0);
  };

  const kopf = (
    <div className="flex items-center gap-3">
      <HilfsmittelZeichen mit={u.hilfsmittel === 'mit'} />
      <h1 className="flex-1 min-w-0 text-2xl leading-tight" style={{ fontFamily: 'var(--f-head)' }}>{u.titel}</h1>
      <span className="text-sm text-[var(--muted)] whitespace-nowrap">{['', 'leicht', 'mittel', 'schwer'][u.stufe]} · {max} P</span>
    </div>
  );
  const karte = 'min-w-0 rounded-2xl bg-white border border-[var(--line)] p-5';

  if (i < 0)
    return (
      <section className={`${karte} w-full max-w-3xl mx-auto`}>
        {kopf}
        <div className="mt-4"><Text u={u} fragen /></div>
        <button onClick={starten} className="okto-dark mt-6 w-full h-14 rounded-xl text-lg font-semibold">Lösen</button>
      </section>
    );

  if (!teil)
    return (
      <section className={`${karte} w-full max-w-2xl mx-auto`}>
        <div className="text-center">
          <div className="text-6xl" style={{ fontFamily: 'var(--f-head)' }}>{summe} <span className="text-3xl text-[var(--muted)]">von {max}</span></div>
          <div className="text-[var(--muted)] mt-1">Punkte in „{u.titel}“, {Math.round(anteil * 100)} %</div>
        </div>
        <div className="mt-6 grid gap-4">
          {u.teile.map((t, k) => (
            <div key={k}>
              <div className="flex justify-between text-[15px]"><b>{ABC[k]})</b><span>{hat[k]} von {punkteVon(t).length}</span></div>
              <div className="mt-1 h-2.5 rounded-full bg-[#ebeae6] overflow-hidden"><i className="block h-full rounded-full bg-[#2f6e45]" style={{ width: `${(hat[k] / punkteVon(t).length) * 100}%` }} /></div>
              {punkteVon(t).map((p, n) => !haken[k][n] && <div key={n} className="text-sm text-[#a85a10] mt-1">Fehlte: <Tex text={p} /></div>)}
            </div>
          ))}
        </div>
        <MascotSay expression={anteil >= 0.8 ? 'celebrate' : 'proud'} size={56} className="mt-6">
          {anteil >= 0.8 ? 'Das sitzt!' : anteil >= 0.4 ? 'Gute Grundlage. Schau dir an, was gefehlt hat, und versuch es in ein paar Tagen noch einmal.' : 'Gut, dass du ehrlich warst. Geh die Station im Pfad noch einmal durch, dann klappt es besser.'}
        </MascotSay>
        {naechste && (
          <button onClick={naechste.los} className="okto-dark relative overflow-hidden mt-6 w-full min-h-14 px-4 py-2 rounded-xl font-semibold">
            Nächste Aufgabe: {naechste.titel}
            {naechste.auto && <Ablauf onEnde={naechste.los} sekunden={lesezeit(u.teile.flatMap((t, k) => punkteVon(t).filter((_, n) => !haken[k][n])).join(' '))} />}
          </button>
        )}
        <div className={`grid sm:grid-cols-2 gap-2 ${naechste ? 'mt-2' : 'mt-6'}`}>
          <button onClick={onZurueck} className={`h-14 rounded-xl font-semibold ${naechste ? 'border border-[var(--line)]' : 'okto-dark'}`}>Zu den Aufgaben</button>
          <button onClick={starten} className="h-14 rounded-xl font-semibold border border-[var(--line)]">Noch einmal lösen</button>
        </div>
      </section>
    );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
      <section className={`${karte} lg:sticky lg:top-20`}>
        {kopf}
        {/* Am Handy zuklappbar, damit die Frage nah bleibt */}
        <details open className="mt-3">
          <summary className="cursor-pointer text-sm font-medium text-[#2f6f84] py-1">Aufgabe und Material</summary>
          <div className="mt-2"><Text u={u} /></div>
        </details>
      </section>
      <div className="min-w-0 grid grid-cols-1 gap-3">
        <div className="flex gap-1.5" role="img" aria-label={`Teil ${i + 1} von ${u.teile.length}`}>
          {u.teile.map((_, k) => <i key={k} className="h-2 flex-1 rounded-full" style={{ background: k < i ? '#2f6f84' : k === i ? '#9ccbd8' : '#ebeae6' }} />)}
        </div>
        <section className={karte}>
          <div className="flex gap-2.5 text-[18px] leading-snug">
            {u.teile.length > 1 && <b className="text-[#2f6f84]">{ABC[i]})</b>}
            <span className="flex-1 min-w-0"><Tex text={teil.frage} /></span>
            <span className="text-sm text-[var(--muted)] whitespace-nowrap pt-1">{punkteVon(teil).length} P</span>
          </div>
          {teil.schritte.slice(0, auf).map((s, k) => (
            <div key={k} className="mt-4 text-[16px] overflow-x-auto">
              <div className="flex items-center gap-2 font-semibold"><span className="w-6 h-6 rounded-full grid place-items-center text-xs bg-[#2f6f84] text-[#fff]">{k + 1}</span>{s.titel}</div>
              <div className="mt-1 pl-8"><Tex text={s.text} /></div>
            </div>
          ))}
          {geloest ? (
            <>
              <div className="mt-4 rounded-xl bg-[#e8f5ea] px-4 py-3 text-[16px] leading-relaxed overflow-x-auto"><b className="text-[#2f6e45]">Lösung: </b><Tex text={teil.ergebnis} /></div>
              <fieldset className="mt-5">
                <legend className="font-semibold">Was hattest du? Sei ehrlich zu dir.</legend>
                <div className="mt-2 grid grid-cols-1 gap-2">
                  {punkteVon(teil).map((p, n) => {
                    const an = haken[i][n];
                    return (
                      <label key={n} className={`flex items-start gap-3 rounded-xl border p-3 cursor-pointer text-[15px] ${an ? 'border-[#2f6e45] bg-[#e8f5ea]' : 'border-[var(--line)] bg-white'}`}>
                        <input type="checkbox" checked={an} onChange={() => setHaken(haken.map((h, k) => (k === i ? h.map((x, m) => (m === n ? !x : x)) : h)))} className="mt-0.5 w-5 h-5 shrink-0 accent-[#2f6e45]" />
                        <span className="min-w-0"><Tex text={p} /></span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>
              <button onClick={weiter} className="okto-dark mt-4 w-full h-14 rounded-xl text-lg font-semibold">
                {hat[i]} von {punkteVon(teil).length} Punkten, {i + 1 < u.teile.length ? `weiter mit ${ABC[i + 1]})` : 'zur Auswertung'}
              </button>
            </>
          ) : (
            <div className="mt-5 flex flex-wrap gap-2">
              {auf < teil.schritte.length && <button onClick={() => setAuf(auf + 1)} className="h-12 px-4 rounded-xl border border-[var(--line)] font-medium">{auf ? 'Nächster Schritt' : 'Tipp zeigen'}</button>}
              <button onClick={() => setAuf(teil.schritte.length + 1)} className="okto-dark h-12 px-5 rounded-xl font-semibold">Lösung zeigen</button>
            </div>
          )}
        </section>
        <Hilfsmittel fach={pfadDef(u.pfad)?.fach ?? 'mathe'} mit={u.hilfsmittel === 'mit'} />
      </div>
    </div>
  );
}
