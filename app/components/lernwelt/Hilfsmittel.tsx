'use client';

import { useState } from 'react';
import { Tex } from '@/app/components/lernpfad/Aufgaben';
import { SchreibTafel } from '@/app/components/lernpfad/SchreibTafel';
import { rechne } from '@/lib/lernwelt/rechner';
import { TAFELWERK } from '@/lib/lernwelt/tafelwerk';
import type { Fach } from '@/lib/lernwelt/themen';

const strich = { fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;
const RechnerBild = ({ s = 20 }: { s?: number }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" {...strich} aria-hidden><rect x="5" y="3" width="14" height="18" rx="2.5" /><path d="M8.5 7h7M8.5 12h.01M12 12h.01M15.5 12h.01M8.5 16.5h.01M12 16.5h.01M15.5 16.5h.01" /></svg>
);
const BuchBild = () => (
  <svg width={20} height={20} viewBox="0 0 24 24" {...strich} aria-hidden><path d="M5 5a2 2 0 0 1 2-2h12v15H7a2 2 0 0 0-2 2V5ZM5 20a1 1 0 0 0 1 1h13v-3M9 8h6M9 12h4" /></svg>
);
const StiftBild = () => (
  <svg width={20} height={20} viewBox="0 0 24 24" {...strich} aria-hidden><path d="M4 20l1-4L16 5l3 3L8 19l-4 1ZM14 7l3 3" /></svg>
);

/** Kleines Zeichen in Listen: Taschenrechner erlaubt oder nicht */
export function HilfsmittelZeichen({ mit }: { mit: boolean }) {
  const text = mit ? 'mit Hilfsmitteln' : 'ohne Hilfsmittel';
  return (
    <span className={`relative inline-grid place-items-center w-7 h-7 rounded-lg ${mit ? 'bg-[#e3f1f6] text-[#2f6f84]' : 'bg-[#f0efeb] text-[#85857f]'}`} title={text} role="img" aria-label={text}>
      <RechnerBild s={17} />
      {!mit && <svg className="absolute inset-0" viewBox="0 0 28 28" aria-hidden><path d="M6 22L22 6" stroke="#fff" strokeWidth="5" /><path d="M6 22L22 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>}
    </span>
  );
}

const TASTEN = ['7', '8', '9', '/', '(', '4', '5', '6', '·', ')', '1', '2', '3', '−', '^', '0', ',', 'π', '+', '√('];
const FUNKTIONEN = ['lg(', 'ln(', 'sin(', 'cos(', 'tan('];

function Rechner() {
  const [text, setText] = useState('');
  const wert = rechne(text);
  const zeigen = wert === null ? '' : Number(wert.toPrecision(10)).toLocaleString('de-DE', { maximumSignificantDigits: 10, useGrouping: false });
  const taste = 'h-11 rounded-lg text-[17px] font-medium border border-[var(--line)] bg-white active:bg-[#e3f1f6]';
  return (
    <div className="max-w-sm">
      <input
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => e.key === 'Enter' && zeigen && setText(zeigen)}
        placeholder="z. B. 3·(4+5)"
        aria-label="Rechnung"
        autoComplete="off"
        className="w-full h-12 px-3 rounded-lg border border-[var(--line)] text-right text-lg"
      />
      <div className="h-9 text-right text-xl font-semibold pr-3 pt-1" aria-live="polite">{zeigen && `= ${zeigen}`}</div>
      <div className="grid grid-cols-5 gap-1.5 mt-1">
        {[...FUNKTIONEN, ...TASTEN].map((x) => (
          <button key={x} type="button" onClick={() => setText(text + x)} className={`${taste} ${/^\d|,/.test(x) ? '' : 'text-[#2f6f84]'}`}>{x.length > 1 ? x.replace('(', '') : x}</button>
        ))}
        <button type="button" onClick={() => setText('')} className={`${taste} col-span-2`}>Löschen</button>
        <button type="button" onClick={() => setText(text.slice(0, -1))} className={taste} aria-label="Letztes Zeichen löschen">⌫</button>
        <button type="button" onClick={() => zeigen && setText(zeigen)} className="okto-dark col-span-2 h-11 rounded-lg text-lg font-semibold">=</button>
      </div>
      <p className="text-xs text-[var(--muted)] mt-2">Winkel in Grad.</p>
    </div>
  );
}

/** Werkzeuge zu einer Aufgabe: Tafel immer (ab Tablet), Taschenrechner und Tafelwerk nur, wenn Hilfsmittel erlaubt sind */
export function Hilfsmittel({ fach, mit }: { fach: Fach; mit: boolean }) {
  const [offen, setOffen] = useState<'tafel' | 'rechner' | 'buch' | null>(null);
  const [tafelDa, setTafelDa] = useState(false);
  const knopf = (id: 'tafel' | 'rechner' | 'buch', name: string, bild: React.ReactNode, klasse = 'flex') => (
    <button
      type="button"
      onClick={() => {
        setOffen(offen === id ? null : id);
        if (id === 'tafel') setTafelDa(true);
      }}
      aria-expanded={offen === id}
      className={`${klasse} items-center gap-2 h-11 px-3.5 rounded-xl border text-sm font-medium ${offen === id ? 'border-[#2f6f84] bg-[#e3f1f6] text-[#2f6f84]' : 'border-[var(--line)] bg-white'}`}
    >
      {bild}
      {name}
    </button>
  );
  return (
    <div>
      <div className="flex flex-wrap gap-2">
        {mit && knopf('rechner', 'Taschenrechner', <RechnerBild />)}
        {mit && knopf('buch', 'Tafelwerk', <BuchBild />)}
        {knopf('tafel', 'Tafel', <StiftBild />, 'hidden md:flex')}
      </div>
      {mit && <div className={offen === 'rechner' ? 'mt-3 rounded-2xl border border-[var(--line)] bg-[#fafaf7] p-4' : 'hidden'}><Rechner /></div>}
      {offen === 'buch' && (
        <div className="mt-3 rounded-2xl border border-[var(--line)] bg-[#fafaf7] p-4 grid grid-cols-1 gap-2">
          {TAFELWERK[fach].map((k, i) => (
            <details key={k.titel} open={i === 0} className="rounded-xl bg-white border border-[var(--line)] px-3 py-2">
              <summary className="font-semibold text-[15px] cursor-pointer py-1">{k.titel}</summary>
              <dl className="py-1">
                {k.zeilen.map(([n, f], z) => (
                  <div key={z} className="flex flex-wrap gap-x-4 gap-y-0.5 py-1.5 border-t border-[var(--line)] text-[15px]">
                    <dt className="w-32 text-[var(--muted)]">{n}</dt>
                    <dd className="flex-1 min-w-[180px] overflow-x-auto overflow-y-hidden py-1"><Tex text={f} /></dd>
                  </div>
                ))}
              </dl>
            </details>
          ))}
        </div>
      )}
      {tafelDa && <div className={offen === 'tafel' ? 'mt-3 hidden md:block h-[380px]' : 'hidden'}><SchreibTafel voll /></div>}
    </div>
  );
}
