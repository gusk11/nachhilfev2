'use client';

import { useEffect, useRef, useState } from 'react';
import { FloatWin } from './FloatWin';
import { useStore } from './shared';
import { LernpfadSeite, lokalerPfad } from './LernpfadFenster';
import { LP_ANIMATIONEN, LP_PFADE } from '@/lib/lernpfade-liste';

/* Einblendung: Der Lehrer zeigt allen im Raum spontan etwas in einem schwebenden Fenster –
   - Code (HTML oder SVG, z. B. eine nebenbei mit Claude gebaute Animation oder Abbildung),
   - ein Bild,
   - eine Seite aus den LearnSum-Lernpfaden (Labor, Pfad, Animation) oder einen anderen Link.
   Geteilt wird, WAS gezeigt wird (kv „show“). Bedienen kann es jeder bei sich; Lage und Größe des Fensters sind je Gerät.
   Code läuft abgeschottet (iframe sandbox ohne same-origin): kein Zugriff auf die Seite oder die Anmeldung.
   Seiten der Lernpfade-App sind unter unserer Adresse eingebunden (rewrites in next.config.ts) und stehen deshalb als
   relativer Pfad in „show“; Anmeldung, Mitnavigieren und Zeiger dafür stecken in LernpfadFenster.tsx. */

export type Show = { id: string; kind: 'html' | 'img' | 'url'; title: string; url?: string; at: number };

const SCHNELL: { title: string; path: string }[] = [
  { title: 'Labor', path: '/labor' },
  { title: 'Lernpfade', path: '/abi/pfade' },
  { title: 'Animationen', path: '/lernwelt-vorschau/animationen?alle' },
];
const MAX = 3_000_000;

const newId = () => 'e' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

function toBase64(text: string) {
  const bytes = new TextEncoder().encode(text);
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(bin);
}
function fromBase64(b64: string) {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new TextDecoder().decode(bytes);
}

/** Eingefügten Code zu einer vollständigen Seite machen (Markdown-Zäune weg, SVG/Fragment einbetten). */
export function toPage(raw: string) {
  let code = raw.trim();
  const fence = code.match(/^```[a-zA-Z]*\n([\s\S]*?)\n?```$/);
  if (fence) code = fence[1].trim();
  if (/<html[\s>]/i.test(code) || /^<!doctype/i.test(code)) return code;
  return `<!doctype html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<style>html,body{margin:0;height:100%}body{display:grid;place-items:center;padding:12px;box-sizing:border-box;font-family:system-ui,sans-serif;color:#1f2d33;background:#fff}
body>svg,body>img,body>canvas,body>video{max-width:100%;max-height:calc(100vh - 24px);height:auto}</style></head><body>
${code}
</body></html>`;
}

/** Link prüfen: Seiten der Lernpfade-App werden zum relativen Pfad, sonst nur https. */
export function toUrl(raw: string): string | null {
  const s = raw.trim();
  if (!s) return null;
  const lokal = lokalerPfad(s);
  if (lokal) return lokal;
  if (s.startsWith('/')) return null;
  try {
    const u = new URL(/^https?:\/\//i.test(s) ? s : `https://${s}`);
    return u.protocol === 'https:' || u.hostname === 'localhost' ? u.toString() : null;
  } catch {
    return null;
  }
}

export function Einblendung({ room, teacher, open, onClose }: { room: string; teacher: boolean; open: boolean; onClose: () => void }) {
  const { data, set } = useStore();
  const show = (data['show'] as Show | null | undefined) || null;
  const list = (Array.isArray(data['show:list']) ? data['show:list'] : []) as Show[];
  const [hidden, setHidden] = useState(0); // Schüler hat diese Einblendung bei sich geschlossen
  const [content, setContent] = useState<{ id: string; data: string } | null>(null);
  const [failed, setFailed] = useState('');
  const cache = useRef(new Map<string, string>());

  // Inhalt (Code oder Bild) nachladen
  const need = show && show.kind !== 'url' ? show.id : null;
  useEffect(() => {
    if (!need) return;
    const have = cache.current.get(need);
    if (have) return void setContent({ id: need, data: have });
    let stop = false;
    let tries = 0;
    const load = async () => {
      try {
        const r = await fetch(`/api/lernreise/file?room=${encodeURIComponent(room)}&id=${encodeURIComponent(need)}`);
        if (!r.ok) throw new Error(String(r.status));
        const j: { data: string } = await r.json();
        if (stop) return;
        const d = j.data.startsWith('data:text/html;base64,') ? fromBase64(j.data.slice(22)) : j.data;
        cache.current.set(need, d);
        setContent({ id: need, data: d });
      } catch {
        if (stop) return;
        if (++tries < 4) setTimeout(load, 1200);
        else setFailed(need);
      }
    };
    void load();
    return () => {
      stop = true;
    };
  }, [need, room]);

  const present = async (s: Show, payload?: string) => {
    if (payload !== undefined) {
      const dataUrl = s.kind === 'html' ? 'data:text/html;base64,' + toBase64(payload) : payload;
      if (dataUrl.length > MAX) throw new Error('zu groß');
      const r = await fetch('/api/lernreise/file', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ room, id: s.id, data: dataUrl }),
      });
      if (!r.ok) throw new Error('upload');
      cache.current.set(s.id, payload);
    }
    set('show:list', [s, ...list.filter((x) => x.id !== s.id)].slice(0, 12));
    set('show', { ...s, at: Date.now() });
  };

  const visible = show && (teacher || hidden !== show.at);
  const close = () => (show && !teacher ? setHidden(show.at) : set('show', null));
  const defaults = () => {
    const w = Math.min(720, window.innerWidth - 16);
    const h = Math.min(Math.round(window.innerHeight * 0.7), window.innerHeight - 32);
    return { x: Math.round((window.innerWidth - w) / 2), y: 24, w, h };
  };
  const lokal = show?.kind === 'url' ? lokalerPfad(show.url ?? '') : null;
  const body = !show ? null : show.kind === 'url' ? (
    <iframe key={show.id + show.at} src={show.url} title={show.title} className="w-full h-full border-0 rounded-b-2xl bg-white" allow="fullscreen; autoplay" referrerPolicy="no-referrer" />
  ) : content?.id !== show.id ? (
    <div className="h-full grid place-items-center text-sm text-[var(--muted)]">{failed === show.id ? 'Konnte nicht geladen werden.' : 'Wird geladen …'}</div>
  ) : show.kind === 'img' ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={content.data} alt={show.title} className="w-full h-full object-contain bg-white rounded-b-2xl" />
  ) : (
    <iframe key={show.id + show.at} srcDoc={content.data} title={show.title} sandbox="allow-scripts" className="w-full h-full border-0 rounded-b-2xl bg-white" referrerPolicy="no-referrer" />
  );

  return (
    <>
      {visible && show && lokal && <LernpfadSeite key={show.id + show.at} show={{ id: show.id, at: show.at, title: show.title, path: lokal }} teacher={teacher} onClose={close} defaults={defaults} />}
      {visible && show && !lokal && (
        <FloatWin
          bare
          storageKey="ls:win:einblendung"
          kicker={teacher ? 'Eingeblendet · für alle sichtbar' : 'Eingeblendet'}
          title={show.title}
          onClose={close}
          defaults={defaults}
          actions={
            show.kind === 'url' ? (
              <a href={show.url} target="_blank" rel="noreferrer" className="h-8 px-2 grid place-items-center rounded-full hover:bg-[var(--soft)] text-xs text-[var(--muted)]" title="In neuem Tab öffnen">
                ↗
              </a>
            ) : undefined
          }
        >
          {body}
        </FloatWin>
      )}
      {teacher && open && <Dialog list={list} active={show} onPresent={present} onStop={() => set('show', null)} onClose={onClose} />}
    </>
  );
}

function Dialog({
  list,
  active,
  onPresent,
  onStop,
  onClose,
}: {
  list: Show[];
  active: Show | null;
  onPresent: (s: Show, payload?: string) => Promise<void>;
  onStop: () => void;
  onClose: () => void;
}) {
  const [tab, setTab] = useState<'code' | 'link'>('code');
  const [title, setTitle] = useState('');
  const [code, setCode] = useState('');
  const [link, setLink] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const file = useRef<HTMLInputElement>(null);

  const run = async (s: Show, payload?: string) => {
    setErr('');
    setBusy(true);
    try {
      await onPresent(s, payload);
      onClose();
    } catch (e) {
      setErr((e as Error).message === 'zu groß' ? 'Das ist zu groß (höchstens etwa 2 MB).' : 'Einblenden hat nicht geklappt.');
    } finally {
      setBusy(false);
    }
  };

  const showCode = () => {
    if (!code.trim()) return setErr('Bitte erst Code einfügen oder eine Datei wählen.');
    void run({ id: newId(), kind: 'html', title: title.trim() || 'Einblendung', at: 0 }, toPage(code));
  };
  const showLink = (raw: string, t?: string) => {
    const url = toUrl(raw);
    if (!url) return setErr('Das ist kein gültiger Link (https://…).');
    void run({ id: newId(), kind: 'url', title: t || title.trim() || (url.startsWith('/') ? 'Lernpfade' : new URL(url).hostname), url, at: 0 });
  };
  const pick = async (f: File | undefined) => {
    if (!f) return;
    const name = f.name.replace(/\.[a-z0-9]+$/i, '');
    if (f.type.startsWith('image/') && f.type !== 'image/svg+xml') {
      const url = await new Promise<string>((res, rej) => {
        const r = new FileReader();
        r.onload = () => res(r.result as string);
        r.onerror = rej;
        r.readAsDataURL(f);
      });
      return void run({ id: newId(), kind: 'img', title: title.trim() || name, at: 0 }, url);
    }
    setCode(await f.text());
    if (!title) setTitle(name);
  };

  // Auswahl aus den Lernpfaden (Liste: lib/lernpfade-liste.ts, erzeugt von scripts/lernpfade-liste.mjs)
  const [fach, setFach] = useState<'mathe' | 'chemie'>('mathe');
  const [pfadId, setPfadId] = useState('');
  const [station, setStation] = useState('');
  const [anim, setAnim] = useState('');
  const pfade = LP_PFADE.filter((p) => p.fach === fach && p.fertig);
  const stufen = [...new Set(pfade.map((p) => p.stufe))];
  const pfad = pfade.find((p) => p.id === pfadId) ?? null;
  const stufenName = (st: string) => (st === 'G' ? 'Grundlagen' : st === '11/12' ? 'Abitur' : `Klasse ${st}`);
  const showPfad = (konto: boolean) => {
    if (!pfad) return setErr('Bitte erst einen Pfad wählen.');
    const st = pfad.stationen.find((x) => x.id === station);
    // Vorschau: für alle gleich, Station direkt offen. Konto: jeder in seinem eigenen Konto (ohne Konto: Vorschau).
    const path = konto ? `/abi/pfade/${pfad.id}` : `/lernwelt-vorschau/pfad/${pfad.id}${st ? `?station=${encodeURIComponent(st.id)}` : ''}`;
    showLink(path, title.trim() || (st && !konto ? `${pfad.titel} · ${st.titel}` : pfad.titel));
  };
  const showAnim = () => {
    if (!anim) return setErr('Bitte erst eine Animation wählen.');
    showLink(`/lernwelt-vorschau/animationen?nur=${encodeURIComponent(anim)}`, title.trim() || `Animation ${anim}`);
  };
  const animGruppen = [...new Set(LP_ANIMATIONEN.map((x) => x.pfad ?? ''))];
  const pfadTitel = (id: string) => LP_PFADE.find((p) => p.id === id)?.titel ?? id;

  const tabBtn = (t: 'code' | 'link', label: string) => (
    <button
      onClick={() => {
        setTab(t);
        setErr('');
      }}
      className={`h-9 px-3 rounded-lg text-sm font-medium border ${tab === t ? 'bg-[var(--ink)] !text-white border-[var(--ink)]' : 'bg-white border-[var(--line)] text-[var(--ink)]'}`}
    >
      {label}
    </button>
  );
  const input = 'w-full px-3 py-2 text-sm rounded-lg border border-[var(--line)] bg-white text-[var(--ink)]';

  return (
    <div className="fixed inset-0 z-[90] bg-black/30 flex items-end sm:items-center justify-center p-2" onClick={onClose}>
      <div className="w-full max-w-[560px] max-h-[92dvh] overflow-y-auto rounded-2xl bg-white border border-[var(--line)] shadow-2xl p-4 flex flex-col gap-3" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-lg text-[var(--ink)]">Für alle einblenden</h3>
          <button onClick={onClose} className="w-9 h-9 grid place-items-center rounded-full hover:bg-[var(--soft)]" aria-label="Schließen">
            ✕
          </button>
        </div>
        <div className="flex flex-wrap gap-2">
          {tabBtn('code', 'Animation / Abbildung')}
          {tabBtn('link', 'Labor / Lernpfad / Link')}
        </div>
        <input className={input} placeholder="Titel (optional)" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={60} />
        {tab === 'code' ? (
          <>
            <textarea
              className={`${input} font-mono text-xs h-40`}
              placeholder="HTML oder SVG hier einfügen (z. B. von Claude: „Bau mir eine Animation zu … als eine einzelne HTML-Datei“)"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              spellCheck={false}
            />
            <input ref={file} type="file" accept=".html,.htm,.svg,image/*,text/html" hidden onChange={(e) => void pick(e.target.files?.[0])} />
            <div className="flex flex-wrap items-center gap-2">
              <button disabled={busy} onClick={showCode} className="okto-dark h-10 px-4 rounded-xl text-sm font-medium">
                Für alle einblenden
              </button>
              <button disabled={busy} onClick={() => file.current?.click()} className="h-10 px-3 rounded-xl border border-[var(--line)] bg-white text-sm text-[var(--ink)]">
                Datei wählen (HTML, SVG, Bild)
              </button>
            </div>
            <p className="text-xs text-[var(--muted)]">Jeder kann die Animation bei sich selbst bedienen. Der Code läuft abgeschottet von der Seite.</p>
          </>
        ) : (
          <>
            <div className="flex flex-wrap gap-2">
              {SCHNELL.map((q) => (
                <button key={q.path} disabled={busy} onClick={() => showLink(q.path, q.title)} className="h-10 px-3 rounded-xl border border-[var(--line)] bg-[var(--sky)] text-sm font-medium text-[var(--ink)]">
                  {q.title}
                </button>
              ))}
            </div>
            <div className="rounded-xl border border-[var(--line)] p-3 flex flex-col gap-2" data-lp-auswahl>
              <span className="text-xs text-[var(--muted)]">Lernpfad wählen</span>
              <div className="flex flex-wrap gap-2">
                <select
                  className={`${input} !w-auto`}
                  aria-label="Fach"
                  value={fach}
                  onChange={(e) => {
                    setFach(e.target.value as 'mathe' | 'chemie');
                    setPfadId('');
                    setStation('');
                  }}
                >
                  <option value="mathe">Mathe</option>
                  <option value="chemie">Chemie</option>
                </select>
                <select
                  className={`${input} !w-auto flex-1 min-w-[10rem]`}
                  aria-label="Pfad"
                  value={pfadId}
                  onChange={(e) => {
                    setPfadId(e.target.value);
                    setStation('');
                  }}
                >
                  <option value="">Pfad …</option>
                  {stufen.map((st) => (
                    <optgroup key={st} label={stufenName(st)}>
                      {pfade
                        .filter((p) => p.stufe === st)
                        .map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.titel}
                          </option>
                        ))}
                    </optgroup>
                  ))}
                </select>
              </div>
              <select className={input} aria-label="Station" value={station} onChange={(e) => setStation(e.target.value)} disabled={!pfad}>
                <option value="">Ganzer Pfad (Übersicht)</option>
                {pfad?.stationen
                  .filter((x) => x.da)
                  .map((x, i) => (
                    <option key={x.id} value={x.id}>
                      {i + 1}. {x.titel}
                    </option>
                  ))}
              </select>
              <div className="flex flex-wrap gap-2">
                <button disabled={busy || !pfad} onClick={() => showPfad(false)} className="okto-dark h-10 px-4 rounded-xl text-sm font-medium disabled:opacity-40" title="Für alle dieselbe Seite, die gewählte Station ist gleich offen. Der Fortschritt bleibt im Browser.">
                  {station ? 'Station einblenden' : 'Pfad einblenden'}
                </button>
                <button disabled={busy || !pfad} onClick={() => showPfad(true)} className="h-10 px-3 rounded-xl border border-[var(--line)] bg-white text-sm text-[var(--ink)] disabled:opacity-40" title="Jeder öffnet den Pfad in seinem eigenen Lernpfade-Konto, der Fortschritt zählt. Wer kein Konto hat, sieht die Vorschau.">
                  Im eigenen Konto öffnen
                </button>
              </div>
              <div className="flex flex-wrap gap-2 pt-1 border-t border-[var(--line)]">
                <select className={`${input} !w-auto flex-1 min-w-[10rem]`} aria-label="Animation" value={anim} onChange={(e) => setAnim(e.target.value)}>
                  <option value="">Animation …</option>
                  {animGruppen.map((g) => (
                    <optgroup key={g || '-'} label={g ? pfadTitel(g) : 'Weitere'}>
                      {LP_ANIMATIONEN.filter((x) => (x.pfad ?? '') === g).map((x) => (
                        <option key={x.id} value={x.id}>
                          {x.id}
                        </option>
                      ))}
                    </optgroup>
                  ))}
                </select>
                <button disabled={busy || !anim} onClick={showAnim} className="h-10 px-3 rounded-xl border border-[var(--line)] bg-white text-sm text-[var(--ink)] disabled:opacity-40">
                  Animation einblenden
                </button>
              </div>
            </div>
            <input
              className={input}
              placeholder="Link einfügen, z. B. einen Pfad oder eine Station aus den Lernpfaden"
              value={link}
              onChange={(e) => setLink(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && showLink(link)}
              inputMode="url"
            />
            <div>
              <button disabled={busy} onClick={() => showLink(link)} className="okto-dark h-10 px-4 rounded-xl text-sm font-medium">
                Link für alle einblenden
              </button>
            </div>
            <p className="text-xs text-[var(--muted)]">Labor und Lernpfade öffnet jeder mit seinem eigenen Konto; klicken und rechnen kann jeder bei sich. Im Fenster kannst du „Alle folgen mir“ und den Zeiger einschalten. Manche fremden Seiten lassen sich nicht einbetten.</p>
          </>
        )}
        {err && <p className="text-sm text-[var(--teil)]">{err}</p>}
        {(active || list.length > 0) && (
          <div className="border-t border-[var(--line)] pt-3 flex flex-col gap-2">
            {active && (
              <button onClick={onStop} className="self-start h-9 px-3 rounded-lg border border-[var(--line)] bg-white text-sm text-[var(--ink)]">
                „{active.title}“ für alle schließen
              </button>
            )}
            {list.length > 0 && (
              <>
                <span className="text-xs text-[var(--muted)]">In dieser Stunde schon gezeigt</span>
                <div className="flex flex-wrap gap-2">
                  {list.map((s) => (
                    <button key={s.id} disabled={busy} onClick={() => void run(s)} className="h-9 px-3 rounded-lg border border-[var(--line)] bg-white text-sm text-[var(--ink)] max-w-[220px] truncate" title="Noch einmal einblenden">
                      {s.title}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
