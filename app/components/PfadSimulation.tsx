'use client';

import { PATHS } from '@/app/lernreise/paths';

/** Lehrerbereich: jede Stunde (Lernpfad) einmal als Simulation durchklicken, mit Lösungen, ohne Raum und ohne Speichern. */
export function PfadSimulation() {
  const pfade = Object.entries(PATHS).filter(([k]) => k !== 'tafel');
  return (
    <div className="p-4 sm:p-5">
      <h2 className="text-xl text-[var(--ink)] mb-1" style={{ fontFamily: 'var(--f-head)' }}>
        Stunden durchklicken
      </h2>
      <p className="text-sm text-[var(--muted)] mb-4">
        Jede Stunde als Simulation: alle Stationen, Lösungsfenster offen, Weiter ohne Sperre. Nichts wird gespeichert, Schüler sehen nichts.
      </p>
      <div className="grid gap-2">
        {pfade.map(([k, v]) => (
          <div key={k} className="flex items-center justify-between gap-3 rounded-xl border border-[var(--line)] bg-white px-4 py-3">
            <span className="text-[var(--ink)] leading-snug">{v.title}</span>
            <a
              href={`/lernreise?sim=${encodeURIComponent(k)}`}
              target="_blank"
              rel="noopener"
              className="okto-dark shrink-0 h-10 px-4 rounded-xl flex items-center text-sm font-medium"
              style={{ color: '#fff' }}
            >
              Durchklicken
            </a>
          </div>
        ))}
      </div>
    </div>
  );
}
