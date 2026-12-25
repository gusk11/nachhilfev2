'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';

type Json = unknown;
export type SceneEl = { id: string; version: number; versionNonce: number } & Record<string, unknown>;
export type LaserDot = { who: string; name: string; x: number; y: number; btn: string };
type Store = {
  data: Record<string, Json>;
  get: (key: string) => Json | undefined;
  set: (key: string, value: Json) => void;
  online: boolean;
  loaded: boolean;
  room: string;
  /** Tafel-Elemente der anderen: sofort alle bisher bekannten, danach jede Änderung. */
  onScene: (cb: (els: SceneEl[]) => void) => () => void;
  /** Laserpunkte aller Teilnehmer, bei jeder Abfrage. */
  onLasers: (cb: (dots: LaserDot[]) => void) => () => void;
  /** Gerade ist etwas passiert (z. B. an der Tafel gezeichnet): eine Weile schneller abfragen. */
  poke: () => void;
};

const Ctx = createContext<Store | null>(null);

// Eine einzige Abfrage holt Eingaben, Tafel und Laser. Sie läuft schnell, solange etwas passiert,
// und ruhiger, wenn gerade niemand etwas tut oder das Fenster im Hintergrund ist.
const POLL_HOT = 300;
const POLL_IDLE = 1000;
const POLL_HIDDEN = 4000;
const HOT_FOR = 8000;
const PUSH_MS = 120;
const sigOf = (e: SceneEl) => `${e.version}:${e.versionNonce}`;

/** local: Simulation im Lehrerbereich – alles bleibt im Browser, nichts geht an den Server. */
export function SharedProvider({ room, local = false, children }: { room: string; local?: boolean; children: React.ReactNode }) {
  const [data, setData] = useState<Record<string, Json>>({});
  const [online, setOnline] = useState(true);
  const [loaded, setLoaded] = useState(local);
  const dirty = useRef<Map<string, Json>>(new Map());
  const seen = useRef<Map<string, number>>(new Map()); // Schlüssel → neueste bekannte Zeitmarke (fremd oder eigen)
  const since = useRef(0);
  const resetAt = useRef<number | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const dataRef = useRef<Record<string, Json>>({});
  const flushRef = useRef<() => void>(() => {});
  const hotUntil = useRef(0);
  const wake = useRef<() => void>(() => {});
  const scene = useRef<Map<string, SceneEl>>(new Map());
  const sceneSubs = useRef<Set<(els: SceneEl[]) => void>>(new Set());
  const laserSubs = useRef<Set<(dots: LaserDot[]) => void>>(new Set());

  const poke = useCallback(() => {
    const wasHot = Date.now() < hotUntil.current;
    hotUntil.current = Date.now() + HOT_FOR;
    if (!wasHot) wake.current();
  }, []);

  const flush = useCallback(async () => {
    timer.current = null;
    if (dirty.current.size === 0) return;
    const batch = new Map(dirty.current);
    try {
      const res = await fetch('/api/lernreise', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: AbortSignal.timeout(8000),
        body: JSON.stringify({ room, kv: Object.fromEntries(batch) }),
      });
      if (!res.ok) throw new Error(String(res.status));
      const j: { t?: Record<string, number> } = await res.json().catch(() => ({}));
      // Eigene Zeitmarken merken: ältere Stände, die noch unterwegs sind, überschreiben die Eingabe nicht mehr
      for (const [k, t] of Object.entries(j.t ?? {})) if (t > (seen.current.get(k) ?? 0)) seen.current.set(k, t);
      // nur entfernen, was sich in der Zwischenzeit nicht erneut geändert hat
      for (const [k, v] of batch) if (dirty.current.get(k) === v) dirty.current.delete(k);
      setOnline(true);
      if (dirty.current.size && !timer.current) timer.current = setTimeout(() => flushRef.current(), PUSH_MS);
    } catch {
      setOnline(false);
      timer.current = setTimeout(() => flushRef.current(), 3000);
    }
  }, [room]);

  useEffect(() => {
    flushRef.current = flush;
  }, [flush]);

  const set = useCallback(
    (key: string, value: Json) => {
      dataRef.current = { ...dataRef.current, [key]: value };
      setData((d) => ({ ...d, [key]: value }));
      dirty.current.set(key, value);
      if (local) return;
      poke();
      if (!timer.current) timer.current = setTimeout(flush, PUSH_MS);
    },
    [flush, local, poke],
  );

  // Abfragen
  useEffect(() => {
    if (local) return;
    let stop = false;
    let next: ReturnType<typeof setTimeout> | null = null;
    let running = false;
    const tick = async () => {
      next = null;
      if (running) return;
      running = true;
      try {
        const res = await fetch(`/api/lernreise?room=${encodeURIComponent(room)}&since=${since.current}`, {
          cache: 'no-store',
          signal: AbortSignal.timeout(6000),
        });
        if (!res.ok) throw new Error(String(res.status));
        const j: { kv: { k: string; v: Json; t: number }[]; scene?: SceneEl[]; lasers?: LaserDot[]; now: number } = await res.json();
        if (stop) return;
        since.current = Math.max(since.current, j.now);
        let news = false;
        const patch: Record<string, Json> = {};
        for (const e of j.kv) {
          if (e.k === '__reset') {
            const at = (e.v as { at?: number })?.at ?? e.t;
            if (resetAt.current === null) resetAt.current = at;
            else if (at !== resetAt.current) {
              window.location.reload();
              return;
            }
            continue;
          }
          if (e.t <= (seen.current.get(e.k) ?? 0)) continue; // schon bekannt (oder älter als die eigene Eingabe)
          if (dirty.current.has(e.k)) continue; // lokale, noch nicht gesendete Eingabe hat Vorrang
          seen.current.set(e.k, e.t);
          patch[e.k] = e.v;
        }
        if (Object.keys(patch).length) {
          news = true;
          dataRef.current = { ...dataRef.current, ...patch };
          setData((d) => ({ ...d, ...patch }));
        }
        const fresh = (j.scene ?? []).filter((e) => {
          const o = scene.current.get(e.id);
          return !o || sigOf(o) !== sigOf(e);
        });
        if (fresh.length) {
          news = true;
          for (const e of fresh) scene.current.set(e.id, e);
          for (const cb of sceneSubs.current) cb(fresh);
        }
        const dots = j.lasers ?? [];
        for (const cb of laserSubs.current) cb(dots);
        if (news || dots.length) hotUntil.current = Date.now() + HOT_FOR;
        if (resetAt.current === null) resetAt.current = 0; // Ausgangsstand: noch kein Reset
        setOnline(true);
        setLoaded(true);
      } catch {
        if (!stop) {
          setOnline(false);
          setLoaded(true); // trotzdem lokal weiterarbeiten
        }
      } finally {
        running = false;
        if (!stop && !next) {
          const ms = document.hidden ? POLL_HIDDEN : Date.now() < hotUntil.current ? POLL_HOT : POLL_IDLE;
          next = setTimeout(tick, ms);
        }
      }
    };
    wake.current = () => {
      if (stop || running) return;
      if (next) clearTimeout(next);
      next = setTimeout(tick, POLL_HOT);
    };
    const vis = () => {
      if (!document.hidden) wake.current();
    };
    document.addEventListener('visibilitychange', vis);
    tick();
    return () => {
      stop = true;
      wake.current = () => {};
      if (next) clearTimeout(next);
      document.removeEventListener('visibilitychange', vis);
    };
  }, [room, local]);

  const get = useCallback((key: string) => dataRef.current[key], []);
  const onScene = useCallback((cb: (els: SceneEl[]) => void) => {
    sceneSubs.current.add(cb);
    if (scene.current.size) cb([...scene.current.values()]);
    return () => void sceneSubs.current.delete(cb);
  }, []);
  const onLasers = useCallback((cb: (dots: LaserDot[]) => void) => {
    laserSubs.current.add(cb);
    return () => void laserSubs.current.delete(cb);
  }, []);
  const value = useMemo(
    () => ({ data, get, set, online, loaded, room, onScene, onLasers, poke }),
    [data, get, set, online, loaded, room, onScene, onLasers, poke],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore() {
  const s = useContext(Ctx);
  if (!s) throw new Error('SharedProvider fehlt');
  return s;
}

/* Wie useState, aber der Wert wird mit allen anderen Teilnehmern geteilt. */
export function useShared<T>(key: string, init: T): [T, (v: T | ((p: T) => T)) => void] {
  const { data, get, set } = useStore();
  const val = (key in data ? (data[key] as T) : init) as T;
  const initRef = useRef(init);
  useEffect(() => {
    initRef.current = init;
  });
  const setter = useCallback(
    (v: T | ((p: T) => T)) => {
      const g = get(key);
      const curVal = (g === undefined ? initRef.current : g) as T;
      const next = typeof v === 'function' ? (v as (p: T) => T)(curVal) : v;
      set(key, next as Json);
    },
    [key, get, set],
  );
  return [val, setter];
}

export async function resetRoom(room: string, code: string) {
  const r = await fetch(`/api/lernreise?room=${encodeURIComponent(room)}&code=${encodeURIComponent(code)}`, { method: 'DELETE' });
  return r.ok;
}
