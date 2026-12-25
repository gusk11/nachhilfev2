'use client';

import { useEffect, useState } from 'react';

/* Lernpfade-Konten (nur Lehrer): je Schüler Name und PIN des Kontos in der eingebundenen Lernpfade-App,
   dazu ein Beispielkonto für den Lehrer. Damit ist jeder dort automatisch angemeldet (Schülerseite, Live-Stunde).
   Die Konten selbst legt Gustav in der Lernpfade-App an; hier stehen nur die Zugangsdaten. Die PIN wird
   verschlüsselt gespeichert und nie wieder angezeigt.
   Eigenständig: braucht keine Props. Wer die Schülerliste schon hat, kann sie als `students` mitgeben. */

type Student = { id: number; name: string };
type Konto = { studentId: number; name: string; fehler: string | null; updated: number };
type Zeile = { name: string; pin: string; busy?: boolean; meldung?: { ok: boolean; text: string } };

const field = 'h-10 px-3 rounded-xl border border-[var(--line)] bg-white text-sm text-[var(--ink)] focus:outline-none focus:border-[var(--steel)]';
const oeffnen = (weiter: string) => window.open(`/api/lernpfade/anmelden?weiter=${encodeURIComponent(weiter)}`, '_blank', 'noopener');

export default function LernpfadeKonten({ students }: { students?: Student[] }) {
  const [eigene, setEigene] = useState<Student[] | null>(null);
  const [konten, setKonten] = useState<Record<number, Konto> | null>(null);
  const [zeilen, setZeilen] = useState<Record<number, Zeile>>({});
  const [error, setError] = useState('');
  const liste = students ?? eigene;

  useEffect(() => {
    fetch('/api/lernpfade/konto', { cache: 'no-store' })
      .then((r) => (r.ok ? (r.json() as Promise<{ konten: Konto[] }>) : Promise.reject()))
      .then((j) => setKonten(Object.fromEntries(j.konten.map((k) => [k.studentId, k]))))
      .catch(() => setError('Die Konten konnten nicht geladen werden.'));
  }, []);
  useEffect(() => {
    if (students) return;
    fetch('/api/students')
      .then((r) => (r.ok ? r.json() : []))
      .then((j: Student[]) => setEigene(Array.isArray(j) ? j.map((s) => ({ id: s.id, name: s.name })) : []))
      .catch(() => setEigene([]));
  }, [students]);

  const z = (id: number): Zeile => zeilen[id] ?? { name: konten?.[id]?.name ?? '', pin: '' };
  const setZ = (id: number, patch: Partial<Zeile>) => setZeilen((o) => ({ ...o, [id]: { ...(o[id] ?? { name: konten?.[id]?.name ?? '', pin: '' }), ...patch } }));

  const speichern = async (id: number) => {
    const cur = z(id);
    if (!/^\d{4}$/.test(cur.pin)) return setZ(id, { meldung: { ok: false, text: 'Die PIN hat genau 4 Ziffern.' } });
    setZ(id, { busy: true, meldung: undefined });
    try {
      const r = await fetch('/api/lernpfade/konto', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ studentId: id, name: cur.name, pin: cur.pin }) });
      const j: { ok?: boolean; error?: string; geprueft?: boolean; hinweis?: string | null; konto?: Konto } = await r.json().catch(() => ({}));
      if (!r.ok || !j.ok) return setZ(id, { busy: false, meldung: { ok: false, text: j.error || 'Speichern hat nicht geklappt.' } });
      if (j.konto) setKonten((o) => ({ ...(o ?? {}), [id]: j.konto! }));
      setZ(id, { busy: false, pin: '', meldung: j.geprueft ? { ok: true, text: 'Gespeichert, Anmeldung klappt.' } : { ok: false, text: j.hinweis || 'Gespeichert, aber nicht geprüft.' } });
    } catch {
      setZ(id, { busy: false, meldung: { ok: false, text: 'Speichern hat nicht geklappt.' } });
    }
  };
  const loeschen = async (id: number) => {
    setZ(id, { busy: true, meldung: undefined });
    try {
      const r = await fetch(`/api/lernpfade/konto?studentId=${id}`, { method: 'DELETE' });
      if (!r.ok) throw new Error();
      setKonten((o) => {
        const n = { ...(o ?? {}) };
        delete n[id];
        return n;
      });
      setZeilen((o) => ({ ...o, [id]: { name: '', pin: '', meldung: { ok: true, text: 'Entfernt. Das Konto in den Lernpfaden bleibt bestehen.' } } }));
    } catch {
      setZ(id, { busy: false, meldung: { ok: false, text: 'Entfernen hat nicht geklappt.' } });
    }
  };

  const zeile = (id: number, titel: string, hinweis?: string) => {
    const k = konten?.[id];
    const cur = z(id);
    return (
      <li key={id} className="py-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3" data-lp-konto={id}>
        <div className="sm:w-44 shrink-0 min-w-0">
          <div className="font-medium text-[var(--ink)] truncate">{titel}</div>
          <div className="text-xs text-[var(--muted)]">{k ? (k.fehler ? 'hinterlegt, Anmeldung scheitert' : 'hinterlegt') : hinweis ?? 'kein Konto'}</div>
        </div>
        <div className="flex flex-wrap items-center gap-2 flex-1 min-w-0">
          <input className={`${field} flex-1 min-w-[9rem]`} placeholder="Name in den Lernpfaden" aria-label={`Name in den Lernpfaden für ${titel}`} value={cur.name} maxLength={24} autoComplete="off" onChange={(e) => setZ(id, { name: e.target.value })} />
          <input
            className={`${field} w-24 tabular-nums`}
            placeholder={k ? '••••' : 'PIN'}
            aria-label={`PIN für ${titel}`}
            value={cur.pin}
            inputMode="numeric"
            maxLength={4}
            autoComplete="off"
            onChange={(e) => setZ(id, { pin: e.target.value.replace(/\D/g, '').slice(0, 4) })}
            onKeyDown={(e) => e.key === 'Enter' && void speichern(id)}
          />
          <button disabled={cur.busy || !cur.name.trim() || cur.pin.length !== 4} onClick={() => void speichern(id)} className="okto-dark h-10 px-4 rounded-xl text-sm font-medium disabled:opacity-40">
            Speichern
          </button>
          {k && (
            <button disabled={cur.busy} onClick={() => void loeschen(id)} className="h-10 px-3 rounded-xl border border-[var(--line)] bg-white text-sm text-[var(--ink)] disabled:opacity-40">
              Entfernen
            </button>
          )}
        </div>
        {(cur.meldung || k?.fehler) && (
          <div className={`text-xs sm:w-56 shrink-0 ${cur.meldung?.ok ? 'text-[var(--steel)]' : 'text-[#b3261e]'}`} role="status">
            {cur.meldung?.text ?? k?.fehler}
          </div>
        )}
      </li>
    );
  };

  return (
    <section className="rounded-2xl border border-[var(--line)] bg-white p-4 sm:p-5 flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-lg text-[var(--ink)]">Lernpfade-Konten</h3>
          <p className="text-sm text-[var(--muted)]">Name und PIN aus den Lernpfaden eintragen. Danach ist jeder dort automatisch angemeldet.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button onClick={() => oeffnen('/abi')} disabled={!konten?.[0]} title={konten?.[0] ? 'Mit dem Beispielkonto öffnen' : 'Erst das Beispielkonto eintragen'} className="okto-dark h-10 px-4 rounded-xl text-sm font-medium disabled:opacity-40">
            Lernpfade öffnen
          </button>
          <button onClick={() => oeffnen('/labor')} className="h-10 px-4 rounded-xl border border-[var(--line)] bg-white text-sm font-medium text-[var(--ink)]">
            Labor öffnen
          </button>
        </div>
      </div>
      {error && <p className="text-sm text-[#b3261e]">{error}</p>}
      {!konten || !liste ? (
        !error && <p className="text-sm text-[var(--muted)]">Wird geladen …</p>
      ) : (
        <ul className="divide-y divide-[var(--line)]">
          {zeile(0, 'Mein Beispielkonto', 'für dich als Lehrer')}
          {liste.map((s) => zeile(s.id, s.name))}
        </ul>
      )}
      <p className="text-xs text-[var(--muted)]">Die Konten legst du in den Lernpfaden selbst an. Hier wird nichts angelegt und die PIN nicht wieder angezeigt.</p>
    </section>
  );
}
