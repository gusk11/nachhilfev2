'use client';

import { useCallback, useEffect, useState } from 'react';
import { PATHS } from '@/app/lernreise/paths';

type Lesson = { room: string; title: string; path: string; studentIds: number[]; status: string; createdAt?: number; liveSince?: number | null; durationMin?: number | null; pausedAt?: { step: number; station: string | null; t: number } | null };

export function LessonStarter({ students, onClose }: { students: { id: number; name: string }[]; onClose: () => void }) {
  const [title, setTitle] = useState('');
  const [path, setPath] = useState('tafel');
  const [sel, setSel] = useState<number[]>([]);
  const [minuten, setMinuten] = useState(60); // Dauer für die Abrechnung
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [autoEnd, setAutoEnd] = useState<number | null>(null); // Nachlauf in Minuten, 0 = aus

  const load = useCallback(async () => {
    const r = await fetch('/api/lernreise/lessons?list=1');
    if (r.ok) {
      const j = await r.json();
      setLessons(j.lessons);
      if (typeof j.autoEndMin === 'number') setAutoEnd(j.autoEndMin);
    }
  }, []);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- Liste beim Öffnen laden
    void load();
  }, [load]);

  const create = async (status: 'prep' | 'live') => {
    setBusy(true);
    setErr('');
    // Tab sofort beim Klick öffnen (sonst blockt der Browser ihn als Popup, wenn der Server länger braucht)
    const win = window.open('', '_blank');
    if (win) win.document.write('<p style="font-family:sans-serif;padding:2rem;color:#555">Stunde wird angelegt …</p>');
    try {
      const r = await fetch('/api/lernreise/lessons', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, path, studentIds: sel, status, durationMin: minuten }),
        signal: AbortSignal.timeout(25000),
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok || !j.room) throw new Error(`${r.status} ${j.error ?? ''}`.trim());
      const url = `/lernreise?raum=${j.room}`;
      if (win) win.location.href = url;
      else window.location.href = url;
      await load();
    } catch (e) {
      win?.close();
      setErr(`Stunde konnte nicht angelegt werden (${e instanceof Error ? (e.name === 'TimeoutError' ? 'Server antwortet nicht' : e.message) : String(e)}).`);
    } finally {
      setBusy(false);
    }
  };
  const setStatus = async (room: string, status: string) => {
    setErr('');
    const r = await fetch('/api/lernreise/lessons', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ room, status }),
    }).catch(() => null);
    if (!r?.ok) setErr(`Status konnte nicht geändert werden (${r?.status ?? 'keine Verbindung'}).`);
    await load();
  };
  const saveAutoEnd = async (n: number) => {
    setAutoEnd(n);
    const r = await fetch('/api/lernreise/lessons', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ autoEndMin: n }),
    }).catch(() => null);
    if (!r?.ok) setErr('Einstellung konnte nicht gespeichert werden.');
  };
  const endsAt = (l: Lesson) => {
    if (l.status !== 'live' || !autoEnd) return null;
    const start = l.liveSince ?? l.createdAt;
    if (!start) return null;
    return new Date(start + ((l.durationMin ?? 60) + autoEnd) * 60000).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' });
  };
  const names = (ids: number[]) => ids.map((i) => students.find((s) => s.id === i)?.name).filter(Boolean).join(', ') || 'niemand zugeordnet';
  const btn = 'px-3 py-1.5 rounded-lg text-sm border border-[var(--line)] hover:border-[var(--ink)] bg-white';

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div className="bg-white rounded-2xl w-full max-w-xl max-h-[90vh] overflow-y-auto p-6" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl">Stunde starten</h2>
          <button onClick={onClose} className="text-xl px-2" aria-label="Schließen">✕</button>
        </div>

        <div className="space-y-3 mb-5">
          <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Titel (optional)" className="w-full px-3 py-2" />
          <select value={path} onChange={(e) => setPath(e.target.value)} className="w-full px-3 py-2">
            {Object.entries(PATHS).map(([k, v]) => (
              <option key={k} value={k}>
                Lernpfad: {v.title}
              </option>
            ))}
          </select>
          <div className="flex flex-wrap gap-2">
            {students.map((s) => (
              <label key={s.id} className={`${btn} cursor-pointer ${sel.includes(s.id) ? '!border-[var(--ink)] !bg-[var(--soft)]' : ''}`}>
                <input
                  type="checkbox"
                  className="mr-2"
                  checked={sel.includes(s.id)}
                  onChange={() => setSel((a) => (a.includes(s.id) ? a.filter((x) => x !== s.id) : [...a, s.id]))}
                />
                {s.name}
              </label>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm text-[var(--muted)] mr-1">Dauer</span>
            {[45, 60, 90, 120].map((m) => (
              <button key={m} type="button" onClick={() => setMinuten(m)} className={`${btn} ${minuten === m ? '!border-[var(--ink)] !bg-[var(--soft)] font-medium' : ''}`}>
                {m === 60 ? '1 Std.' : m === 90 ? '1,5 Std.' : m === 120 ? '2 Std.' : `${m} Min.`}
              </button>
            ))}
            <label className="flex items-center gap-1 text-sm">
              <input
                type="number"
                min={5}
                max={600}
                step={5}
                value={minuten}
                onChange={(e) => setMinuten(Math.max(5, Math.min(600, Number(e.target.value) || 60)))}
                className="w-20 px-2 py-1.5"
                aria-label="Dauer in Minuten"
              />
              Min.
            </label>
          </div>
          <div className="flex gap-2">
            <button disabled={busy} onClick={() => create('live')} className="okto-dark px-4 py-2 rounded-lg font-medium text-sm disabled:opacity-60">
              {busy ? 'Wird angelegt …' : 'Jetzt starten (Schüler sehen sie)'}
            </button>
            <button disabled={busy} onClick={() => create('prep')} className={btn}>
              Nur vorbereiten
            </button>
          </div>
          {err && <p className="text-sm text-red-700 bg-red-50 rounded-lg px-3 py-2">{err}</p>}
          {autoEnd !== null && (
            <div className="flex flex-wrap items-center gap-2 text-sm">
              <span className="text-[var(--muted)]">Automatisch beenden</span>
              <select value={autoEnd} onChange={(e) => void saveAutoEnd(Number(e.target.value))} className="px-2 py-1.5" aria-label="Automatisch beenden">
                {[0, 15, 30, 45, 60, 90, 120].map((m) => (
                  <option key={m} value={m}>
                    {m ? `${m} Min. nach Stundenende` : 'nie (nur von Hand)'}
                  </option>
                ))}
              </select>
            </div>
          )}
          <p className="text-xs text-[var(--muted)]">
            Stundenende = Start + Dauer. Danach verschwindet „Beitreten“ bei den Schülern von selbst.{' '}
            „Vorbereiten“ legt den Raum an: Tafel zeichnen und PDFs/Bilder hochladen, ohne dass Schüler ihn sehen. Später auf „Live schalten“.
          </p>
        </div>

        {lessons.length > 0 && (
          <div className="border-t border-[var(--line)] pt-4 space-y-2">
            {lessons.map((l) => (
              <div key={l.room} className="flex items-center justify-between gap-2 text-sm border border-[var(--line)] rounded-xl p-3">
                <div className="min-w-0">
                  <div className="font-medium truncate">{l.title}</div>
                  <div className="text-xs text-[var(--muted)]">
                    {l.status === 'live' ? '● live' : l.status === 'paused' ? '❚❚ unterbrochen' : '○ vorbereitet'} · {names(l.studentIds)}
                    {endsAt(l) && <> · endet {endsAt(l)} Uhr</>}
                  </div>
                  {l.status === 'paused' && l.pausedAt && (
                    <div className="text-xs text-[var(--steel)] truncate">
                      weiter bei Station {l.pausedAt.step + 1}{l.pausedAt.station ? ` „${l.pausedAt.station}“` : ''} · {new Date(l.pausedAt.t).toLocaleDateString('de-DE')}
                    </div>
                  )}
                </div>
                <div className="flex gap-1.5 shrink-0">
                  <a href={`/lernreise?raum=${l.room}`} target="_blank" className={btn}>Öffnen</a>
                  {l.status === 'live' ? (
                    <button onClick={() => setStatus(l.room, 'paused')} className={btn} title="Unterbrechen und später genau hier weitermachen">Unterbrechen</button>
                  ) : l.status === 'paused' ? (
                    <button
                      onClick={() => {
                        // Fenster sofort öffnen (sonst blockt der Browser das Popup), Status danach
                        window.open(`/lernreise?raum=${l.room}`, '_blank');
                        void setStatus(l.room, 'live');
                      }}
                      className="okto-dark px-3 py-1.5 rounded-lg text-sm font-medium"
                    >
                      Fortsetzen
                    </button>
                  ) : (
                    <button onClick={() => setStatus(l.room, 'live')} className={btn}>Live schalten</button>
                  )}
                  <button onClick={() => setStatus(l.room, 'ended')} className={btn}>Beenden</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
