'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { FloatWin } from './FloatWin';
import { useStore } from './shared';
import { LP_PFADE } from '@/lib/lernpfade-liste';

/* Eingeblendete Seite der Lernpfade-App (Labor, Pfad, Animation). Die App ist unter unserer Adresse eingebunden
   (rewrites in next.config.ts), das Fenster ist also gleich-originig. Daraus folgt:
   - Anmeldung: Jeder Teilnehmer wird vor dem Laden mit SEINEM hinterlegten Konto angemeldet (POST /api/lernpfade/anmelden).
     Wer kein Konto hat, bekommt statt eines Pfads im Konto (/abi/pfade/<id>) die offene Vorschau desselben Pfads.
   - „Alle folgen mir“ (kv show:follow): Adresse und Scrollstand im Fenster des Lehrers werden beobachtet und verteilt
     (show:nav, show:scroll), die Fenster der Schüler gehen mit.
   - Zeiger (kv show:zeiger): Der Lehrer zeigt mit der Maus auf eine Stelle der Seite, die anderen sehen einen Punkt dort.
   Nicht geteilt wird der innere Zustand der Lernpfade-App (gewählte Antworten, offene Station, 3D-Labor):
   Den kennt nur die App selbst, hineinklicken von außen wäre nicht verlässlich. */

const PREFIX = /^\/(labor|abi|lernwelt-vorschau)(\/|$)/;
const FREMD = (process.env.NEXT_PUBLIC_LERNPFADE_URL || '').replace(/\/+$/, '');

/** Gehört die Adresse zur eingebundenen Lernpfade-App? Dann als relativer Pfad (mit Query), sonst null. */
export function lokalerPfad(raw: string): string | null {
  const s = raw.trim();
  if (!s || typeof window === 'undefined') return null;
  try {
    const u = new URL(s, window.location.origin);
    const hier = u.origin === window.location.origin;
    const dort = /^learnsum-lernpfade[a-z0-9-]*\.vercel\.app$/.test(u.hostname) || (!!FREMD && u.origin === new URL(FREMD).origin);
    if ((!hier && !dort) || !PREFIX.test(u.pathname)) return null;
    return u.pathname + u.search + u.hash;
  } catch {
    return null;
  }
}

type Ich = { ok: boolean; konto: boolean; name?: string; faecher?: Record<string, string>; eingerichtet?: boolean; fehler?: string };
let ichCache: Promise<Ich> | null = null;
/** Einmal je Seitenaufruf: in der Lernpfade-App als der hier angemeldete Nutzer anmelden. */
function anmelden(): Promise<Ich> {
  ichCache ??= fetch('/api/lernpfade/anmelden', { method: 'POST' })
    .then((r) => r.json() as Promise<Ich>)
    .catch(() => {
      ichCache = null;
      return { ok: false, konto: false };
    });
  return ichCache;
}

/** Adresse für diesen Teilnehmer: Pfade im Konto nur, wenn er dort ein eingerichtetes Konto mit dem Fach hat, sonst die Vorschau. null: nichts Passendes. */
export function fuerMich(path: string, ich: Ich): string | null {
  const [pfadname] = path.split(/[?#]/);
  if (!pfadname.startsWith('/abi')) return path;
  const mitKonto = ich.ok && ich.konto;
  const m = pfadname.match(/^\/abi\/pfade\/([^/]+)$/);
  if (m) {
    const p = LP_PFADE.find((x) => x.id === decodeURIComponent(m[1]));
    const kurs = p && ich.faecher?.[p.fach];
    if (mitKonto && ich.eingerichtet && kurs && (!p?.lk || kurs === 'LK')) return path;
    return `/lernwelt-vorschau/pfad/${m[1]}`;
  }
  return mitKonto ? path : null;
}

type Nav = { id: string; at: number; href: string };
type Scroll = { id: string; at: number; y: number };
type Zeiger = { id: string; at: number; x: number; y: number; t: number };

const hrefOf = (w: Window) => w.location.pathname + w.location.search;

export function LernpfadSeite({
  show,
  teacher,
  onClose,
  defaults,
}: {
  show: { id: string; at: number; title: string; path: string };
  teacher: boolean;
  onClose: () => void;
  defaults: () => { x: number; y: number; w: number; h: number };
}) {
  const { data, set } = useStore();
  const follow = data['show:follow'] === true;
  const navRaw = data['show:nav'] as Nav | null | undefined;
  const nav = navRaw && navRaw.id === show.id && navRaw.at === show.at ? navRaw : null;
  const scrollRaw = data['show:scroll'] as Scroll | null | undefined;
  const scroll = scrollRaw && scrollRaw.id === show.id && scrollRaw.at === show.at ? scrollRaw : null;
  const zeigerRaw = data['show:zeiger'] as Zeiger | null | undefined;
  const zeiger = zeigerRaw && zeigerRaw.id === show.id && zeigerRaw.at === show.at ? zeigerRaw : null;

  const [ich, setIch] = useState<Ich | null>(null);
  const [src, setSrc] = useState<string | null | undefined>(undefined); // undefined: Anmeldung läuft, null: nichts für diesen Teilnehmer
  const [loads, setLoads] = useState(0);
  const [zeigen, setZeigen] = useState(false); // Lehrer: Zeiger an
  const [punkt, setPunkt] = useState<{ x: number; y: number } | null>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const start = useRef({ follow, nav });

  const win = useCallback(() => {
    try {
      const w = frame.current?.contentWindow;
      return w && w.location.origin === window.location.origin && w.document ? w : null;
    } catch {
      return null; // Fenster hat unsere Adresse verlassen
    }
  }, []);

  // 1) anmelden, dann Startadresse festlegen (wer später dazukommt und folgt, startet dort, wo der Lehrer gerade ist)
  useEffect(() => {
    let stop = false;
    void anmelden().then((i) => {
      if (stop) return;
      const s = start.current;
      setIch(i);
      setSrc(fuerMich(!teacher && s.follow && s.nav ? s.nav.href : show.path, i));
    });
    return () => {
      stop = true;
    };
  }, [show.path, teacher]);

  // 2) Lehrer: Adresse und Scrollstand beobachten und verteilen, solange „Alle folgen mir“ an ist
  const sent = useRef({ href: '', y: -1 });
  useEffect(() => {
    if (!teacher || !follow) return;
    sent.current = { href: '', y: -1 };
    const tick = () => {
      const w = win();
      if (!w || w.document.readyState === 'loading' || w.location.href === 'about:blank') return;
      const href = hrefOf(w);
      if (href !== sent.current.href) {
        sent.current = { href, y: -1 };
        set('show:nav', { id: show.id, at: show.at, href });
      }
      const el = w.document.scrollingElement;
      const max = el ? el.scrollHeight - el.clientHeight : 0;
      const y = max > 4 && el ? Math.round((el.scrollTop / max) * 1000) / 1000 : 0;
      if (Math.abs(y - sent.current.y) >= 0.004) {
        sent.current.y = y;
        set('show:scroll', { id: show.id, at: show.at, y });
      }
    };
    const t = setInterval(tick, 300);
    return () => clearInterval(t);
  }, [teacher, follow, set, show.id, show.at, win]);

  // 3) Schüler: mitgehen, wenn der Lehrer weiterblättert (und beim Einschalten des Folgens)
  const navHref = nav?.href ?? null;
  useEffect(() => {
    if (teacher || !follow || !navHref || !ich || src === undefined) return;
    const ziel = fuerMich(navHref, ich);
    if (!ziel) return;
    const w = win();
    if (!w) return queueMicrotask(() => setSrc(ziel)); // noch kein Fenster (bisher nichts Passendes für diesen Teilnehmer)
    if (hrefOf(w) !== ziel.split('#')[0]) w.location.assign(ziel);
  }, [teacher, follow, navHref, ich, src, win]);

  const scrollY = scroll?.y ?? null;
  useEffect(() => {
    if (teacher || !follow || scrollY === null) return;
    const el = win()?.document.scrollingElement;
    if (!el) return;
    el.scrollTo({ top: scrollY * (el.scrollHeight - el.clientHeight), behavior: 'smooth' });
  }, [teacher, follow, scrollY, loads, win]);

  // 4) Zeiger des Lehrers: Mausbewegung im Fenster, Lage relativ zur ganzen Seite (bleibt beim Scrollen an der Stelle)
  useEffect(() => {
    if (!teacher || !zeigen) return;
    const w = win();
    if (!w) return;
    const doc = w.document;
    let last = 0;
    let pending: ReturnType<typeof setTimeout> | null = null;
    const send = (x: number, y: number) => {
      last = Date.now();
      set('show:zeiger', { id: show.id, at: show.at, x, y, t: last });
    };
    const move = (e: PointerEvent) => {
      const el = doc.documentElement;
      const x = e.pageX / Math.max(1, el.scrollWidth);
      const y = e.pageY / Math.max(1, el.scrollHeight);
      if (pending) clearTimeout(pending);
      const wait = 110 - (Date.now() - last);
      if (wait <= 0) send(x, y);
      else pending = setTimeout(() => send(x, y), wait);
    };
    doc.addEventListener('pointermove', move, { passive: true });
    return () => {
      doc.removeEventListener('pointermove', move);
      if (pending) clearTimeout(pending);
      set('show:zeiger', null);
    };
  }, [teacher, zeigen, loads, set, show.id, show.at, win]);

  // Schüler: Punkt an dieselbe Stelle der eigenen Seite legen, beim eigenen Scrollen mitführen, nach 4 s Ruhe ausblenden
  const zx = zeiger?.x ?? null;
  const zy = zeiger?.y ?? null;
  const zt = zeiger?.t ?? 0;
  useEffect(() => {
    if (teacher || zx === null || zy === null) return;
    const w = win();
    if (!w) return;
    const place = () => {
      const el = w.document.documentElement;
      setPunkt({ x: zx * el.scrollWidth - w.scrollX, y: zy * el.scrollHeight - w.scrollY });
    };
    queueMicrotask(place);
    w.addEventListener('scroll', place, { passive: true });
    w.addEventListener('resize', place);
    const aus = setTimeout(() => setPunkt(null), 4000);
    return () => {
      w.removeEventListener('scroll', place);
      w.removeEventListener('resize', place);
      clearTimeout(aus);
    };
  }, [teacher, zx, zy, zt, loads, win]);

  const knopf = (an: boolean) => `h-8 px-2.5 rounded-full text-xs font-medium border ${an ? 'bg-[var(--ink)] !text-white border-[var(--ink)]' : 'bg-white text-[var(--ink)] border-[var(--line)] hover:bg-[var(--soft)]'}`;
  const hinweis = ich && !ich.ok && ich.fehler ? ich.fehler : null;

  return (
    <FloatWin
      bare
      storageKey="ls:win:einblendung"
      kicker={teacher ? 'Eingeblendet · für alle sichtbar' : follow ? 'Eingeblendet · du folgst dem Lehrer' : 'Eingeblendet'}
      title={show.title}
      onClose={onClose}
      defaults={defaults}
      actions={
        <>
          {teacher && (
            <>
              <button className={knopf(follow)} aria-pressed={follow} onClick={() => set('show:follow', !follow)} title="Alle gehen mit, wenn du im Fenster weiterblätterst oder scrollst">
                Alle folgen mir
              </button>
              <button className={knopf(zeigen)} aria-pressed={zeigen} onClick={() => setZeigen((z) => !z)} title="Deine Maus im Fenster ist für alle als roter Punkt zu sehen">
                Zeiger
              </button>
            </>
          )}
          {src && (
            <a href={src} target="_blank" rel="noreferrer" className="h-8 px-2 grid place-items-center rounded-full hover:bg-[var(--soft)] text-xs text-[var(--muted)]" title="In neuem Tab öffnen">
              ↗
            </a>
          )}
        </>
      }
    >
      <div className="relative w-full h-full flex flex-col">
        {hinweis && (
          <div className="shrink-0 px-3 py-1.5 text-xs bg-[var(--teil-soft,#fbf2e2)] text-[var(--teil,#8c5a10)]" role="status">
            Lernpfade-Konto: {hinweis} Du siehst die offene Vorschau.
          </div>
        )}
        {src === undefined ? (
          <div className="flex-1 grid place-items-center text-sm text-[var(--muted)]">Wird geladen …</div>
        ) : src === null ? (
          <div className="flex-1 grid place-items-center text-center text-sm text-[var(--muted)] p-6">Für dich ist noch kein Lernpfade-Konto hinterlegt. Sobald ein einzelner Pfad eingeblendet wird, siehst du ihn hier.</div>
        ) : (
          <div className="relative flex-1 min-h-0">
            <iframe ref={frame} src={src} title={show.title} onLoad={() => setLoads((n) => n + 1)} className="w-full h-full border-0 rounded-b-2xl bg-white" allow="fullscreen; autoplay" />
            {punkt && zeiger && (
              // kein aria-hidden: okto-skin.css blendet [aria-hidden].pointer-events-none aus
              <div className="absolute inset-0 overflow-hidden pointer-events-none rounded-b-2xl" role="presentation">
                <div className="absolute" style={{ left: punkt.x, top: punkt.y, transition: 'left .15s linear, top .15s linear' }} data-lp-zeiger>
                  <div className="-translate-x-1/2 -translate-y-1/2 rounded-full" style={{ width: 14, height: 14, background: '#ff3b30', boxShadow: '0 0 0 4px rgba(255,59,48,.25), 0 0 18px 6px rgba(255,59,48,.45)' }} />
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </FloatWin>
  );
}
