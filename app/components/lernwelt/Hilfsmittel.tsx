'use client';

import { useState } from 'react';
import { SchreibTafel } from '@/app/components/lernpfad/SchreibTafel';

const strich = { fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;
const RechnerBild = ({ s = 20 }: { s?: number }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" {...strich} aria-hidden><rect x="5" y="3" width="14" height="18" rx="2.5" /><path d="M8.5 7h7M8.5 12h.01M12 12h.01M15.5 12h.01M8.5 16.5h.01M12 16.5h.01M15.5 16.5h.01" /></svg>
);
const StiftBild = () => (
  <svg width={20} height={20} viewBox="0 0 24 24" {...strich} aria-hidden><path d="M4 20l1-4L16 5l3 3L8 19l-4 1ZM14 7l3 3" /></svg>
);

/** Kleines Zeichen in Listen: Prüfungsteil mit oder ohne Hilfsmittel */
export function HilfsmittelZeichen({ mit }: { mit: boolean }) {
  const text = mit ? 'mit Hilfsmitteln' : 'ohne Hilfsmittel';
  return (
    <span className={`relative inline-grid place-items-center w-7 h-7 rounded-lg ${mit ? 'bg-[#e3f1f6] text-[#2f6f84]' : 'bg-[#f0efeb] text-[#85857f]'}`} title={text} role="img" aria-label={text}>
      <RechnerBild s={17} />
      {!mit && <svg className="absolute inset-0" viewBox="0 0 28 28" aria-hidden><path d="M6 22L22 6" stroke="#fff" strokeWidth="5" /><path d="M6 22L22 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>}
    </span>
  );
}

/** Schreibtafel zu einer Aufgabe (ab Tablet). Taschenrechner und Tafelwerk gibt es in der App nicht (Gustav, 23.12.). */
export function AufgabenTafel() {
  const [offen, setOffen] = useState(false);
  const [da, setDa] = useState(false);
  return (
    <div className="hidden md:block">
      <button
        type="button"
        onClick={() => {
          setOffen(!offen);
          setDa(true);
        }}
        aria-expanded={offen}
        className={`flex items-center gap-2 h-11 px-3.5 rounded-xl border text-sm font-medium ${offen ? 'border-[#2f6f84] bg-[#e3f1f6] text-[#2f6f84]' : 'border-[var(--line)] bg-white'}`}
      >
        <StiftBild />
        Tafel
      </button>
      {da && <div className={offen ? 'mt-3 h-[380px]' : 'hidden'}><SchreibTafel voll /></div>}
    </div>
  );
}
