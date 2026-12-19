'use client';

import { useCallback, useEffect, useState } from 'react';
import { FloatWin } from './FloatWin';

// Notizen des Lehrers während der Stunde: kurze Punkte „Was muss ich vertiefen?“ mit Häkchen.
// Gespeichert pro Stunde (nur für den Lehrer). In der nächsten Stunde mit denselben Schülern
// erscheinen die noch offenen Punkte oben unter „Aus früheren Stunden“.
// Kopieren / Exportieren gibt eine Checkliste als Text (Markdown) aus.

type Note = { id: number; room: string; lessonTitle: string | null; station: string | null; text: string; done: boolean; createdAt: number };
type Data = { here: Note[]; earlier: Note[] };

const day = (t: number) => new Date(t).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' });

function asText(title: string, d: Data) {
  const line = (n: Note) => `- [${n.done ? 'x' : ' '}] ${n.text}${n.station ? `  (${n.station})` : ''}`;
  const out = [`# Notizen – ${title} (${day(Date.now())})`, '', '## Vertiefen', ...(d.here.length ? d.here.map(line) : ['(keine)'])];
  const open = d.earlier.filter((n) => !n.done);
  if (open.length) out.push('', '## Noch offen aus früheren Stunden', ...open.map((n) => `${line(n)} – ${n.lessonTitle ?? ''}, ${day(n.createdAt)}`));
  return out.join('\n');
}

/** Anzahl offener Punkte aus früheren Stunden (für das Abzeichen am Knopf). */
export function useOpenEarlier(room: string, enabled: boolean) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!enabled) return;
    const load = () =>
      fetch(`/api/lernreise/notes?room=${room}`)
        .then((r) => (r.ok ? r.json() : null))
        .then((j: Data | null) => j && setN(j.earlier.filter((x) => !x.done).length))
        .catch(() => {});
    load();
    window.addEventListener('notes-changed', load);
    return () => window.removeEventListener('notes-changed', load);
  }, [room, enabled]);
  return n;
}

export function Notizen({ room, title, station, onClose }: { room: string; title: string; station: string | null; onClose: () => void }) {
  const [d, setD] = useState<Data | null>(null);
  const [err, setErr] = useState('');
  const [text, setText] = useState('');
  const [copied, setCopied] = useState(false);

  const load = useCallback(() => {
    fetch(`/api/lernreise/notes?room=${room}`)
      .then(async (r) => {
        const j = await r.json();
        if (!r.ok) throw new Error(j.error || r.statusText);
        setD(j);
        setErr('');
      })
      .catch((e) => setErr(String(e.message || e)));
  }, [room]);
  useEffect(() => {
    load();
  }, [load]);

  const changed = () => window.dispatchEvent(new Event('notes-changed'));
  const call = async (method: string, body?: unknown, q = '') => {
    const r = await fetch(`/api/lernreise/notes${q}`, { method, headers: { 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
    if (!r.ok) setErr('Konnte nicht speichern.');
    return r;
  };

  const add = async () => {
    const t = text.trim();
    if (!t) return;
    setText('');
    const r = await call('POST', { room, text: t, station });
    if (r.ok) {
      const { note } = await r.json();
      setD((o) => (o ? { ...o, here: [...o.here, note] } : o));
    }
  };
  const toggle = (n: Note) => {
    const flip = (l: Note[]) => l.map((x) => (x.id === n.id ? { ...x, done: !x.done } : x));
    setD((o) => (o ? { here: flip(o.here), earlier: flip(o.earlier) } : o));
    void call('PATCH', { id: n.id, done: !n.done }).then(changed);
  };
  const remove = (n: Note) => {
    setD((o) => (o ? { here: o.here.filter((x) => x.id !== n.id), earlier: o.earlier.filter((x) => x.id !== n.id) } : o));
    void call('DELETE', undefined, `?id=${n.id}`).then(changed);
  };

  const copy = async () => {
    if (!d) return;
    await navigator.clipboard.writeText(asText(title, d));
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };
  const download = () => {
    if (!d) return;
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([asText(title, d)], { type: 'text/markdown;charset=utf-8' }));
    a.download = `Notizen ${title.replace(/[\\/:*?"<>|]/g, '')} ${day(Date.now())}.md`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };

  const item = (n: Note, earlier = false) => (
    <li key={n.id} className="group flex items-start gap-2.5 py-1.5">
      <input type="checkbox" checked={n.done} onChange={() => toggle(n)} className="mt-1 w-[1.05em] h-[1.05em] accent-[var(--ink)] shrink-0 cursor-pointer" />
      <div className="flex-1 min-w-0">
        <div className={n.done ? 'line-through text-[var(--muted)]' : ''}>{n.text}</div>
        <div className="text-[0.75em] text-[var(--muted)]">
          {[n.station, earlier ? `${n.lessonTitle ?? 'Stunde'} · ${day(n.createdAt)}` : null].filter(Boolean).join(' · ')}
        </div>
      </div>
      <button onClick={() => remove(n)} className="opacity-40 group-hover:opacity-100 w-7 h-7 grid place-items-center rounded-full hover:bg-[var(--soft)] shrink-0" aria-label="Löschen" title="Löschen">
        <span className="oi oi-schliessen" style={{ transform: 'scale(.75)' }} />
      </button>
    </li>
  );

  const head = 'text-[0.75em] uppercase tracking-wide text-[var(--muted)] font-semibold mt-1 mb-1';
  const small = 'h-8 px-3 rounded-lg border border-[var(--line)] bg-white hover:bg-[var(--soft)] text-sm font-medium text-[var(--ink)]';
  return (
    <FloatWin
      storageKey="ls:win:notes"
      kicker="nur für dich sichtbar"
      title="Notizen"
      onClose={onClose}
      defaults={() => {
        const w = Math.min(420, window.innerWidth - 16);
        const h = Math.min(480, window.innerHeight - 32);
        return { x: window.innerWidth - w - 80, y: 70, w, h };
      }}
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void add();
        }}
        className="flex gap-2 mb-3"
      >
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Was muss ich vertiefen?"
          className="flex-1 min-w-0 h-10 px-3 rounded-xl border border-[var(--line)] bg-white outline-none focus:border-[var(--ink)]"
          autoFocus
        />
        <button type="submit" className="okto-dark h-10 px-4 rounded-xl font-medium shrink-0" disabled={!text.trim()}>
          +
        </button>
      </form>
      {station && <div className="text-[0.75em] text-[var(--muted)] -mt-2 mb-2">wird der Station „{station}“ zugeordnet</div>}
      {err && <div className="text-sm text-[var(--teil)] mb-2">{err}</div>}
      {!d && !err && <div className="text-sm text-[var(--muted)]">Wird geladen …</div>}
      {d && (
        <>
          <div className={head}>Diese Stunde</div>
          {d.here.length ? <ul>{d.here.map((n) => item(n))}</ul> : <div className="text-sm text-[var(--muted)] py-1">Noch nichts notiert.</div>}
          {d.earlier.length > 0 && (
            <>
              <div className={`${head} mt-4`}>Aus früheren Stunden</div>
              <ul>{d.earlier.map((n) => item(n, true))}</ul>
            </>
          )}
          <div className="flex gap-2 mt-4 pt-3 border-t border-[var(--line)]">
            <button className={small} onClick={copy} title="Als Checkliste in die Zwischenablage">
              {copied ? 'Kopiert ✓' : 'Kopieren'}
            </button>
            <button className={small} onClick={download} title="Als Textdatei (Markdown) speichern">
              Exportieren
            </button>
          </div>
        </>
      )}
    </FloatWin>
  );
}
