'use client';

import { useEffect, useRef, useState } from 'react';

export type ThemaOption = { wert: string; name: string; gruppe: string; offen: number; vorschlag: boolean };

/** Auswahlmenü im Stil der Seite, nach Pfaden gruppiert. Tasten: Pfeile, Pos1/Ende, Enter, Escape. */
export function ThemaWahl({ themen, wert, onWahl }: { themen: ThemaOption[]; wert: string; onWahl: (w: string) => void }) {
  const [offen, setOffen] = useState(false);
  const kasten = useRef<HTMLDivElement>(null);
  const knopf = useRef<HTMLButtonElement>(null);
  const eintraege = () => [...(kasten.current?.querySelectorAll<HTMLButtonElement>('[role=option]') ?? [])];

  useEffect(() => {
    if (!offen) return;
    const l = eintraege();
    (l.find((e) => e.getAttribute('aria-selected') === 'true') ?? l[0])?.focus();
    const draussen = (e: PointerEvent) => !kasten.current?.contains(e.target as Node) && setOffen(false);
    document.addEventListener('pointerdown', draussen);
    return () => document.removeEventListener('pointerdown', draussen);
  }, [offen]);

  const zu = () => {
    setOffen(false);
    knopf.current?.focus();
  };
  const taste = (e: React.KeyboardEvent) => {
    if (!offen) return;
    if (e.key === 'Escape') return zu();
    if (e.key === 'Tab') return setOffen(false);
    const l = eintraege();
    const i = l.indexOf(document.activeElement as HTMLButtonElement);
    const ziel = { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: l.length - 1 }[e.key];
    if (ziel === undefined) return;
    e.preventDefault();
    l[Math.max(0, Math.min(l.length - 1, ziel))]?.focus();
  };
  const eintrag = (w: string, inhalt: React.ReactNode) => (
    <button
      key={w}
      role="option"
      aria-selected={w === wert}
      tabIndex={-1}
      onClick={() => {
        onWahl(w);
        zu();
      }}
      className={`w-full min-h-11 px-3 py-2 rounded-xl flex items-center gap-2 text-left text-[15px] outline-none hover:bg-[#f3f8fa] focus-visible:bg-[#e9f3f6] ${w === wert ? 'bg-[#e9f3f6] font-semibold text-[#2f6f84]' : ''}`}
    >
      {inhalt}
    </button>
  );

  return (
    <div ref={kasten} className="relative" onKeyDown={taste}>
      <button ref={knopf} onClick={() => setOffen(!offen)} aria-haspopup="listbox" aria-expanded={offen} aria-label="Thema wählen" className={`w-full h-12 px-4 rounded-xl border bg-white flex items-center gap-2 text-left text-[15px] ${offen ? 'border-[#2f6f84]' : 'border-[var(--line)]'}`}>
        <span className="flex-1 truncate">{themen.find((t) => t.wert === wert)?.name ?? 'Alle Themen'}</span>
        <svg className={`transition-transform ${offen ? 'rotate-180' : ''}`} width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M6 9l6 6 6-6" /></svg>
      </button>
      {offen && (
        <div role="listbox" aria-label="Thema" className="ls-pop absolute z-30 left-0 right-0 top-full mt-2 max-h-[min(420px,60dvh)] overflow-y-auto rounded-2xl border border-[var(--line)] bg-white p-2 shadow-[0_24px_48px_-20px_rgba(20,40,60,.4)]">
          {eintrag('', 'Alle Themen')}
          {[...new Set(themen.map((t) => t.gruppe))].map((g) => (
            <div key={g} role="group" aria-label={g}>
              <div className="px-3 pt-3 pb-1 text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">{g}</div>
              {themen.filter((t) => t.gruppe === g).map((t) =>
                eintrag(
                  t.wert,
                  <>
                    <span className="flex-1">{t.name}</span>
                    {t.vorschlag && <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-[#fdf3dc] text-[#8a5a12]">Vorschlag</span>}
                    <span className="text-xs font-normal text-[var(--muted)] whitespace-nowrap">{t.offen ? `${t.offen} offen` : '✓'}</span>
                  </>,
                ),
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
