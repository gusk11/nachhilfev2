'use client';

import { useCallback, useEffect, useState } from 'react';

// Gehaltene Stunden pro Tag: Grundlage für die automatische Abrechnung durch Claude.
// Entsteht beim Live-Schalten einer Stunde. Hier lassen sich die Minuten korrigieren
// oder ein Eintrag löschen, falls eine Stunde nicht abgerechnet werden soll.
type Day = { room: string; day: string; minutes: number; studentIds: number[]; title: string | null };

const fmtDay = (d: string) =>
  new Date(`${d}T12:00:00`).toLocaleDateString('de-DE', { weekday: 'short', day: '2-digit', month: '2-digit', year: 'numeric' });

export default function GehalteneStunden({ students }: { students: { id: number; name: string }[] }) {
  const [days, setDays] = useState<Day[] | null>(null);
  const [err, setErr] = useState('');

  const load = useCallback(async () => {
    const r = await fetch('/api/lernreise/tage?tage=90', { credentials: 'include' }).catch(() => null);
    if (r?.ok) setDays((await r.json()).days);
    else setErr('Stunden konnten nicht geladen werden.');
  }, []);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- Liste beim Öffnen laden
    void load();
  }, [load]);

  const save = async (d: Day, minutes: number) => {
    setErr('');
    setDays((a) => a?.map((x) => (x.room === d.room && x.day === d.day ? { ...x, minutes } : x)) ?? a);
    const r = await fetch('/api/lernreise/tage', {
      method: 'PATCH',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ room: d.room, day: d.day, minutes }),
    }).catch(() => null);
    if (!r?.ok) {
      setErr('Dauer konnte nicht gespeichert werden.');
      void load();
    }
  };
  const remove = async (d: Day) => {
    if (!confirm(`Stunde vom ${fmtDay(d.day)} aus der Abrechnung entfernen?`)) return;
    const r = await fetch(`/api/lernreise/tage?room=${encodeURIComponent(d.room)}&day=${d.day}`, { method: 'DELETE', credentials: 'include' }).catch(() => null);
    if (!r?.ok) setErr('Eintrag konnte nicht gelöscht werden.');
    void load();
  };
  const names = (ids: number[]) => ids.map((i) => students.find((s) => s.id === i)?.name ?? `#${i}`).join(', ') || 'niemand zugeordnet';

  return (
    <div className="p-4 sm:p-5">
      <div className="mb-3">
        <h2 className="text-xl text-[var(--ink)]">Gehaltene Stunden</h2>
        <p className="text-sm text-[var(--muted)]">
          Daraus erstellt Claude die Rechnungen. Jede Stunde wird beim Live-Schalten mit der angegebenen Dauer eingetragen. Hier kannst du die Dauer korrigieren.
        </p>
      </div>
      {err && <p className="text-sm text-red-700 bg-red-50 rounded-lg px-3 py-2 mb-3">{err}</p>}
      {days === null ? (
        <p className="text-sm text-[var(--muted)]">Lädt …</p>
      ) : days.length === 0 ? (
        <p className="text-sm text-[var(--muted)]">In den letzten 90 Tagen wurde noch keine Stunde live geschaltet.</p>
      ) : (
        <ul className="divide-y divide-[var(--line)] border border-[var(--line)] rounded-xl">
          {days.map((d) => (
            <li key={`${d.room}-${d.day}`} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-3 py-2.5 text-sm">
              <span className="w-32 shrink-0 tabular-nums">{fmtDay(d.day)}</span>
              <span className="font-medium w-24 shrink-0 truncate" title={names(d.studentIds)}>{names(d.studentIds)}</span>
              <span className="flex-1 min-w-[8rem] truncate text-[var(--muted)]">{d.title}</span>
              <label className="flex items-center gap-1.5">
                <select value={d.minutes} onChange={(e) => void save(d, Number(e.target.value))} className="px-2 py-1 rounded-lg border border-[var(--line)] bg-white" aria-label="Dauer">
                  {[...new Set([30, 45, 60, 75, 90, 105, 120, 150, 180, d.minutes])].sort((a, b) => a - b).map((m) => (
                    <option key={m} value={m}>{m % 60 === 0 ? `${m / 60} Std.` : m > 60 ? `${String(m / 60).replace('.', ',')} Std.` : `${m} Min.`}</option>
                  ))}
                </select>
              </label>
              <button onClick={() => void remove(d)} title="Nicht abrechnen" aria-label="Nicht abrechnen" className="p-1.5 rounded-lg text-[var(--muted)] hover:text-red-700 hover:bg-red-50">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13M10 11v6M14 11v6" /></svg>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
