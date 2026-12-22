'use client';

import { useCallback, useEffect, useState } from 'react';

// Gehaltene Stunden pro Tag: Grundlage für die automatische Abrechnung durch Claude.
// Entsteht beim Live-Schalten einer Stunde. Hier lassen sich die Minuten korrigieren
// oder ein Eintrag löschen, falls eine Stunde nicht abgerechnet werden soll.
type Day = { room: string; day: string; minutes: number; studentIds: number[]; title: string | null };

const fmtDay = (d: string) =>
  new Date(`${d}T12:00:00`).toLocaleDateString('de-DE', { weekday: 'short', day: '2-digit', month: '2-digit', year: 'numeric' });

type Inv = { id: number; student_id: number; lesson_date: string; status_created: boolean; status_sent: boolean; status_paid: boolean };
type Flag = 'status_created' | 'status_sent' | 'status_paid';
// Je Schüler eine Zeile; die Stunde (room + day) teilen sich Gruppen-Schüler, die Rechnung hat jeder für sich.
type Row = { d: Day; sid: number; inv: Inv | undefined };

const FLAGS: [Flag, string, string][] = [
  ['status_created', 'Erstellt', 'M7 3h7l5 5v13H7zM14 3v5h5M10 13h6M10 17h4'],
  ['status_sent', 'Geschickt', 'M21 3 10 14M21 3l-7 18-4-7-7-4z'],
  ['status_paid', 'Bezahlt', 'M17 7.5A6 6 0 1 0 17 16.5M5 10.5h8M5 13.5h8'],
];
const done = (i?: Inv) => !!i && i.status_created && i.status_sent && i.status_paid;

export default function GehalteneStunden({ students, onOpenStudent }: { students: { id: number; name: string }[]; onOpenStudent?: (id: number) => void }) {
  const [days, setDays] = useState<Day[] | null>(null);
  const [invs, setInvs] = useState<Inv[]>([]);
  const [err, setErr] = useState('');

  const load = useCallback(async () => {
    const [r, ri] = await Promise.all([
      fetch('/api/lernreise/tage?tage=90', { credentials: 'include' }).catch(() => null),
      fetch('/api/invoices', { credentials: 'include' }).catch(() => null),
    ]);
    if (r?.ok) setDays((await r.json()).days);
    else setErr('Stunden konnten nicht geladen werden.');
    if (ri?.ok) setInvs(((await ri.json()) as Inv[]).map((x) => ({ ...x, lesson_date: String(x.lesson_date).slice(0, 10) })));
  }, []);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- Liste beim Öffnen laden
    void load();
  }, [load]);

  const invFor = (sid: number, day: string) => invs.find((i) => i.student_id === sid && i.lesson_date === day);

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
      return;
    }
    // Stunden in den Rechnungen dieser Schüler mitziehen
    for (const sid of d.studentIds) {
      const inv = invFor(sid, d.day);
      if (inv) await fetch(`/api/invoices/${inv.id}`, { method: 'PATCH', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ hours: Math.round((minutes / 60) * 100) / 100 }) }).catch(() => null);
    }
  };
  const remove = async (row: Row) => {
    const name = students.find((s) => s.id === row.sid)?.name ?? 'Schüler';
    if (!confirm(`${name} am ${fmtDay(row.d.day)} nicht abrechnen?`)) return;
    const r = await fetch(`/api/lernreise/tage?room=${encodeURIComponent(row.d.room)}&day=${row.d.day}&student=${row.sid}`, { method: 'DELETE', credentials: 'include' }).catch(() => null);
    if (!r?.ok) setErr('Eintrag konnte nicht gelöscht werden.');
    void load();
  };
  // Status umschalten; gibt es noch keine Rechnung für Schüler + Tag, wird sie angelegt (Betrag rechnet Claude extern)
  const toggle = async (row: Row, f: Flag) => {
    setErr('');
    const inv = row.inv;
    const val = !(inv?.[f] ?? false);
    if (inv) {
      setInvs((a) => a.map((x) => (x.id === inv.id ? { ...x, [f]: val } : x)));
      const r = await fetch(`/api/invoices/${inv.id}`, { method: 'PATCH', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ [f]: val }) }).catch(() => null);
      if (!r?.ok) {
        setErr('Status konnte nicht gespeichert werden.');
        void load();
      }
      return;
    }
    const r = await fetch('/api/invoices', {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ student_id: row.sid, lesson_date: row.d.day, hours: Math.round((row.d.minutes / 60) * 100) / 100, [f]: true }),
    }).catch(() => null);
    if (r?.ok) {
      const n = (await r.json()) as Inv;
      setInvs((a) => [...a, { ...n, lesson_date: String(n.lesson_date).slice(0, 10) }]);
    } else setErr('Rechnung konnte nicht angelegt werden.');
  };

  const rows: Row[] = (days ?? []).flatMap((d) => (d.studentIds.length ? d.studentIds : [0]).map((sid) => ({ d, sid, inv: sid ? invFor(sid, d.day) : undefined })));
  const nameOf = (sid: number) => (sid ? students.find((s) => s.id === sid)?.name ?? `#${sid}` : 'niemand zugeordnet');

  return (
    <div className="p-4 sm:p-5">
      <div className="mb-3">
        <h2 className="text-xl text-[var(--ink)]">Gehaltene Stunden</h2>
        <p className="text-sm text-[var(--muted)]">
          Daraus erstellt Claude die Rechnungen. Jeder Schüler steht einzeln da. Klick auf die Symbole: erstellt, geschickt, bezahlt. Sind alle drei an, wird die Zeile grün.
        </p>
      </div>
      {err && <p className="text-sm text-red-700 bg-red-50 rounded-lg px-3 py-2 mb-3">{err}</p>}
      {days === null ? (
        <p className="text-sm text-[var(--muted)]">Lädt …</p>
      ) : rows.length === 0 ? (
        <p className="text-sm text-[var(--muted)]">In den letzten 90 Tagen wurde noch keine Stunde live geschaltet.</p>
      ) : (
        <ul className="divide-y divide-[var(--line)] border border-[var(--line)] rounded-xl overflow-hidden">
          {rows.map((row) => {
            const { d, sid, inv } = row;
            const ok = done(inv);
            return (
              <li key={`${d.room}-${d.day}-${sid}`} className={`flex flex-wrap items-center gap-x-4 gap-y-2 px-3 py-2.5 text-sm ${ok ? 'bg-[#e8f5ea]' : ''}`}>
                <span className="w-32 shrink-0 tabular-nums">{fmtDay(d.day)}</span>
                {sid && onOpenStudent ? (
                  <button onClick={() => onOpenStudent(sid)} className="font-medium w-28 shrink-0 truncate text-left hover:underline" title="Profil öffnen">
                    {nameOf(sid)}
                  </button>
                ) : (
                  <span className="font-medium w-28 shrink-0 truncate">{nameOf(sid)}</span>
                )}
                <span className="flex-1 min-w-[8rem] truncate text-[var(--muted)]">{d.title}</span>
                {sid > 0 && (
                  <span className="flex items-center gap-1">
                    {FLAGS.map(([f, label, path]) => {
                      const on = !!inv?.[f];
                      return (
                        <button
                          key={f}
                          onClick={() => void toggle(row, f)}
                          title={`${label}${on ? ' ✓' : ''}`}
                          aria-label={label}
                          aria-pressed={on}
                          className={`w-8 h-8 grid place-items-center rounded-lg border ${on ? 'bg-[#2f7a4c] border-[#2f7a4c] text-white' : 'bg-white border-[var(--line)] text-[var(--muted)] hover:text-[var(--ink)]'}`}
                        >
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={path} /></svg>
                        </button>
                      );
                    })}
                  </span>
                )}
                <label className="flex items-center gap-1.5">
                  <select value={d.minutes} onChange={(e) => void save(d, Number(e.target.value))} className="px-2 py-1 rounded-lg border border-[var(--line)] bg-white" aria-label="Dauer">
                    {[...new Set([30, 45, 60, 75, 90, 105, 120, 150, 180, d.minutes])].sort((a, b) => a - b).map((m) => (
                      <option key={m} value={m}>{m % 60 === 0 ? `${m / 60} Std.` : m > 60 ? `${String(m / 60).replace('.', ',')} Std.` : `${m} Min.`}</option>
                    ))}
                  </select>
                </label>
                <button onClick={() => void remove(row)} title="Nicht abrechnen" aria-label="Nicht abrechnen" className="p-1.5 rounded-lg text-[var(--muted)] hover:text-red-700 hover:bg-red-50">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13M10 11v6M14 11v6" /></svg>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
