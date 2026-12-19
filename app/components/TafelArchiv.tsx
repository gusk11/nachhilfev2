'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { Loading } from './Logo';

/* Archiv der gespeicherten Tafelbilder.
   Lehrer: alle Bilder, filtern nach Schüler, Thema, Zeitraum und Suche, gruppieren nach Datum, Schüler oder Thema.
   Schüler: nur Bilder aus eigenen Stunden. */

type Item = {
  id: number;
  room: string;
  lessonTitle: string;
  path: string;
  station: string | null;
  note: string | null;
  studentIds: number[];
  createdAt: number;
};
type Group = 'datum' | 'schueler' | 'thema';

const fmtDay = (t: number) => new Date(t).toLocaleDateString('de-DE', { weekday: 'short', day: '2-digit', month: '2-digit', year: 'numeric' });
const fmtTime = (t: number) => new Date(t).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' });
const dayStart = (s: string) => (s ? new Date(s + 'T00:00:00').getTime() : -Infinity);
const dayEndOf = (s: string) => (s ? new Date(s + 'T23:59:59').getTime() : Infinity);

const field = 'h-10 px-3 rounded-xl border border-[var(--line)] bg-white text-sm text-[var(--ink)] focus:outline-none focus:border-[var(--steel)]';

export default function TafelArchiv({ teacher = false, room }: { teacher?: boolean; room?: string }) {
  const [items, setItems] = useState<Item[] | null>(null);
  const [students, setStudents] = useState<{ id: number; name: string }[]>([]);
  const [error, setError] = useState('');
  const [student, setStudent] = useState('');
  const [topic, setTopic] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [q, setQ] = useState('');
  const [group, setGroup] = useState<Group>('datum');
  const [open, setOpen] = useState<number | null>(null);
  const [showDates, setShowDates] = useState(false);
  // Auswahlmodus: mehrere Bilder ankreuzen und auf einmal löschen (null = aus)
  const [sel, setSel] = useState<Set<number> | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    fetch('/api/tafelbilder', { signal: AbortSignal.timeout(20000) })
      .then(async (r) => (r.ok ? r.json() : Promise.reject(`${r.status} ${(await r.json().catch(() => ({}))).error ?? ''}`)))
      .then((j: { items: Item[]; students?: { id: number; name: string }[] }) => {
        setItems(j.items);
        setStudents(j.students ?? []);
      })
      .catch((e) => setError(`Tafelbilder konnten nicht geladen werden (${e instanceof Error ? e.name : String(e).slice(0, 160)}).`));
  }, []);

  const nameOf = useCallback((id: number) => students.find((s) => s.id === id)?.name ?? `Schüler ${id}`, [students]);
  const topics = useMemo(() => [...new Set((items ?? []).map((i) => i.lessonTitle))].sort((a, b) => a.localeCompare(b, 'de')), [items]);

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return (items ?? []).filter(
      (i) =>
        (!room || i.room === room) &&
        (!student || i.studentIds.includes(Number(student))) &&
        (!topic || i.lessonTitle === topic) &&
        i.createdAt >= dayStart(from) &&
        i.createdAt <= dayEndOf(to) &&
        (!needle || [i.lessonTitle, i.station, i.note, ...i.studentIds.map(nameOf)].some((x) => x?.toLowerCase().includes(needle))),
    );
  }, [items, room, student, topic, from, to, q, nameOf]);

  // Gruppen in Anzeige-Reihenfolge. Ein Bild mit mehreren Schülern steht bei jedem von ihnen.
  const groups = useMemo(() => {
    const m = new Map<string, Item[]>();
    const add = (k: string, it: Item) => (m.get(k) ?? m.set(k, []).get(k)!).push(it);
    for (const it of filtered) {
      if (group === 'datum') add(fmtDay(it.createdAt), it);
      else if (group === 'thema') add(it.lessonTitle, it);
      else if (it.studentIds.length) it.studentIds.filter((id) => !student || id === Number(student)).forEach((id) => add(nameOf(id), it));
      else add('Ohne Schüler', it);
    }
    const out = [...m.entries()];
    if (group !== 'datum') out.sort((a, b) => a[0].localeCompare(b[0], 'de'));
    return out;
  }, [filtered, group, student, nameOf]);

  const list = filtered; // Reihenfolge fürs Blättern in der Großansicht
  const cur = open !== null ? list.find((i) => i.id === open) : undefined;
  const step = useCallback(
    (d: number) => {
      const k = list.findIndex((i) => i.id === open);
      if (k >= 0 && list[k + d]) setOpen(list[k + d].id);
    },
    [list, open],
  );
  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(null);
      if (e.key === 'ArrowRight') step(1);
      if (e.key === 'ArrowLeft') step(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, step]);

  const remove = async (id: number) => {
    if (!confirm('Dieses Tafelbild endgültig löschen?')) return;
    const r = await fetch(`/api/tafelbilder/${id}`, { method: 'DELETE' });
    if (!r.ok) return alert('Löschen hat nicht geklappt.');
    setItems((xs) => (xs ?? []).filter((x) => x.id !== id));
    setOpen(null);
  };
  const saveNote = async (id: number, note: string) => {
    await fetch(`/api/tafelbilder/${id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ note }) });
    setItems((xs) => (xs ?? []).map((x) => (x.id === id ? { ...x, note: note.trim() || null } : x)));
  };

  const toggle = (id: number) =>
    setSel((s) => {
      const n = new Set(s ?? []);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });
  const removeMany = async () => {
    if (!sel?.size || !confirm(`${sel.size} ${sel.size === 1 ? 'Tafelbild' : 'Tafelbilder'} endgültig löschen?`)) return;
    setBusy(true);
    const r = await fetch('/api/tafelbilder', { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ids: [...sel] }) });
    setBusy(false);
    if (!r.ok) return alert('Löschen hat nicht geklappt.');
    setItems((xs) => (xs ?? []).filter((x) => !sel.has(x.id)));
    setSel(null);
  };

  if (error) return <p className="p-4 text-sm text-[var(--muted)]">{error}</p>;
  if (!items) return <Loading label="Tafelbilder werden geladen …" />;
  if (room && !filtered.length) return <p className="text-sm text-[var(--muted)] py-2">In dieser Stunde wurde kein Tafelbild gespeichert.</p>;
  if (!items.length)
    return (
      <div className="p-6 text-center text-[var(--muted)]">
        <p className="text-lg text-[var(--ink)]" style={{ fontFamily: 'var(--f-head)' }}>Noch keine Tafelbilder</p>
        <p className="text-sm mt-1">
          {teacher ? 'In der Stunde rechts an der Tafel auf das Kamera-Symbol tippen, dann landet das Tafelbild hier.' : 'Sobald in einer Stunde ein Tafelbild gespeichert wird, findest du es hier.'}
        </p>
      </div>
    );

  const groupBtn = (g: Group, label: string) => (
    <button
      key={g}
      onClick={() => setGroup(g)}
      className={`px-3 h-8 rounded-full text-sm ${group === g ? 'okto-dark' : 'text-[var(--muted)]'}`}
    >
      {label}
    </button>
  );
  const anyFilter = student || topic || from || to || q;

  return (
    <div className="p-3 sm:p-4">
      {/* Filter */}
      {!room && (<>
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4 mb-3">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Suchen (Station, Notiz, Thema …)" className={`${field} lg:col-span-2`} />
        {teacher && (
          <select value={student} onChange={(e) => setStudent(e.target.value)} className={field} aria-label="Schüler">
            <option value="">Alle Schüler</option>
            {students.map((s) => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>
        )}
        <select value={topic} onChange={(e) => setTopic(e.target.value)} className={field} aria-label="Thema">
          <option value="">Alle Themen</option>
          {topics.map((t) => (
            <option key={t} value={t}>{t}</option>
          ))}
        </select>
        {(showDates || from || to) && (
          <>
            <label className="flex items-center gap-2 text-sm text-[var(--muted)]">
              von <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className={`${field} flex-1 min-w-0`} />
            </label>
            <label className="flex items-center gap-2 text-sm text-[var(--muted)]">
              bis <input type="date" value={to} onChange={(e) => setTo(e.target.value)} className={`${field} flex-1 min-w-0`} />
            </label>
          </>
        )}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <div className="flex items-center gap-1 border border-[var(--line)] rounded-full p-0.5 bg-white">
          <span className="text-xs text-[var(--muted)] px-2">Ordnen nach</span>
          {groupBtn('datum', 'Datum')}
          {teacher && groupBtn('schueler', 'Schüler')}
          {groupBtn('thema', 'Thema')}
        </div>
        {!(from || to) && (
          <button onClick={() => setShowDates((v) => !v)} className={`h-9 px-3 rounded-full border text-sm ${showDates ? 'border-[var(--ink)] text-[var(--ink)]' : 'border-[var(--line)] text-[var(--muted)]'} bg-white`}>
            Zeitraum
          </button>
        )}
        <span className="text-xs text-[var(--muted)]">
          {teacher && !sel && (
            <button onClick={() => setSel(new Set())} className="mr-3 h-9 px-3 rounded-full border border-[var(--line)] bg-white text-sm text-[var(--ink)]">
              Auswählen
            </button>
          )}
          {filtered.length} von {items.length} Tafelbildern
          {anyFilter && (
            <button onClick={() => { setStudent(''); setTopic(''); setFrom(''); setTo(''); setQ(''); }} className="ml-2 underline underline-offset-2">
              Filter zurücksetzen
            </button>
          )}
        </span>
      </div>

      </>)}
      {teacher && room && !sel && (
        <div className="mb-2 text-right">
          <button onClick={() => setSel(new Set())} className="h-8 px-3 rounded-full border border-[var(--line)] bg-white text-sm text-[var(--ink)]">Auswählen</button>
        </div>
      )}
      {sel && (
        <div className="sticky top-2 z-20 mb-3 flex flex-wrap items-center gap-2 rounded-xl border border-[var(--ink)] bg-white px-3 py-2 shadow-sm">
          <span className="text-sm font-medium text-[var(--ink)] mr-auto">{sel.size} ausgewählt</span>
          <button onClick={() => setSel(new Set(filtered.map((i) => i.id)))} className="h-9 px-3 rounded-lg border border-[var(--line)] text-sm">
            Alle {filtered.length} auswählen
          </button>
          {sel.size > 0 && (
            <button onClick={() => setSel(new Set())} className="h-9 px-3 rounded-lg border border-[var(--line)] text-sm">Keine</button>
          )}
          <button onClick={removeMany} disabled={!sel.size || busy} className="h-9 px-3 rounded-lg text-sm font-medium text-white bg-[#b5483a] disabled:opacity-40">
            {busy ? 'Löscht …' : 'Löschen'}
          </button>
          <button onClick={() => setSel(null)} className="h-9 px-3 rounded-lg text-sm text-[var(--muted)]">Fertig</button>
        </div>
      )}
      {/* Gruppen */}
      {!filtered.length && <p className="text-sm text-[var(--muted)] py-6 text-center">Keine Tafelbilder für diese Filter.</p>}
      <div className="space-y-6">
        {groups.map(([label, its]) => (
          <section key={label}>
            <h3 className="text-sm font-semibold text-[var(--ink)] mb-2">
              {label} <span className="font-normal text-[var(--muted)]">· {its.length}</span>
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
              {its.map((it) => (
                <button
                  key={`${label}-${it.id}`}
                  onClick={() => (sel ? toggle(it.id) : setOpen(it.id))}
                  aria-pressed={sel ? sel.has(it.id) : undefined}
                  className={`relative text-left rounded-xl border bg-white overflow-hidden transition-colors ${sel?.has(it.id) ? 'border-[var(--ink)] ring-2 ring-[var(--ink)]' : 'border-[var(--line)] hover:border-[var(--ink)]'}`}
                >
                  {sel && (
                    <span className={`absolute top-2 left-2 z-10 w-6 h-6 rounded-md border-2 grid place-items-center text-sm ${sel.has(it.id) ? 'bg-[var(--ink)] border-[var(--ink)] !text-white' : 'bg-white/90 border-[var(--muted)]'}`}>
                      {sel.has(it.id) ? '✓' : ''}
                    </span>
                  )}
                  {/* eslint-disable-next-line @next/next/no-img-element -- geschütztes Bild aus der eigenen API */}
                  <img src={`/api/tafelbilder/${it.id}?size=thumb`} alt={it.station ?? it.lessonTitle} loading="lazy" className="w-full aspect-[4/3] object-contain bg-white border-b border-[var(--line)]" />
                  <div className="p-2.5">
                    <div className="text-sm font-medium text-[var(--ink)] truncate">{it.station ?? it.lessonTitle}</div>
                    <div className="text-xs text-[var(--muted)] truncate">
                      {group !== 'datum' ? `${new Date(it.createdAt).toLocaleDateString('de-DE')} · ` : ''}
                      {fmtTime(it.createdAt)}
                      {group !== 'thema' && it.station ? ` · ${it.lessonTitle}` : ''}
                    </div>
                    {teacher && group !== 'schueler' && it.studentIds.length > 0 && (
                      <div className="text-xs text-[var(--muted)] truncate">{it.studentIds.map(nameOf).join(', ')}</div>
                    )}
                    {it.note && <div className="text-xs text-[var(--steel)] truncate mt-0.5">{it.note}</div>}
                  </div>
                </button>
              ))}
            </div>
          </section>
        ))}
      </div>

      {/* Großansicht */}
      {cur && (
        <div className="fixed inset-0 z-[90] bg-black/70 flex items-center justify-center p-2 sm:p-6" onClick={() => setOpen(null)}>
          <div className="bg-white rounded-2xl w-full max-w-5xl max-h-full flex flex-col overflow-hidden" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between gap-3 px-4 py-3 border-b border-[var(--line)]">
              <div className="min-w-0">
                <div className="font-semibold text-[var(--ink)] truncate">{cur.station ?? cur.lessonTitle}</div>
                <div className="text-xs text-[var(--muted)] truncate">
                  {cur.lessonTitle} · {fmtDay(cur.createdAt)}, {fmtTime(cur.createdAt)}
                  {teacher && cur.studentIds.length > 0 ? ` · ${cur.studentIds.map(nameOf).join(', ')}` : ''}
                </div>
              </div>
              <button onClick={() => setOpen(null)} className="w-9 h-9 shrink-0 grid place-items-center rounded-full hover:bg-[var(--soft)] text-xl" aria-label="Schließen">×</button>
            </div>
            <div className="relative flex-1 min-h-0 bg-white">
              {/* eslint-disable-next-line @next/next/no-img-element -- geschütztes Bild aus der eigenen API */}
              <img src={`/api/tafelbilder/${cur.id}`} alt={cur.station ?? cur.lessonTitle} className="w-full h-full max-h-[70dvh] object-contain" />
              <button onClick={() => step(-1)} className="absolute left-2 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 border border-[var(--line)]" aria-label="Vorheriges">←</button>
              <button onClick={() => step(1)} className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 border border-[var(--line)]" aria-label="Nächstes">→</button>
            </div>
            <div className="flex flex-wrap items-center gap-2 px-4 py-3 border-t border-[var(--line)]">
              {teacher ? (
                <input
                  key={cur.id}
                  defaultValue={cur.note ?? ''}
                  placeholder="Notiz hinzufügen (z. B. Hausaufgabe, was noch fehlt) …"
                  onBlur={(e) => e.target.value.trim() !== (cur.note ?? '') && saveNote(cur.id, e.target.value)}
                  className={`${field} flex-1 min-w-[200px]`}
                />
              ) : (
                <span className="flex-1 text-sm text-[var(--muted)]">{cur.note}</span>
              )}
              <a href={`/api/tafelbilder/${cur.id}?download=1`} className="okto-dark h-10 px-4 rounded-xl text-sm font-medium grid place-items-center">Herunterladen</a>
              {teacher && (
                <button onClick={() => remove(cur.id)} className="h-10 px-4 rounded-xl text-sm border border-[var(--line)] text-[#b5483a] hover:border-[#b5483a]">Löschen</button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
