'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';

type Json = unknown;
type Store = {
  data: Record<string, Json>;
  get: (key: string) => Json | undefined;
  set: (key: string, value: Json) => void;
  online: boolean;
  loaded: boolean;
  room: string;
};

const Ctx = createContext<Store | null>(null);

const POLL_MS = 1500;
const PUSH_MS = 250;

/** local: Simulation im Lehrerbereich – alles bleibt im Browser, nichts geht an den Server. */
export function SharedProvider({ room, local = false, children }: { room: string; local?: boolean; children: React.ReactNode }) {
  const [data, setData] = useState<Record<string, Json>>({});
  const [online, setOnline] = useState(true);
  const [loaded, setLoaded] = useState(local);
  const dirty = useRef<Map<string, Json>>(new Map());
  const since = useRef(0);
  const resetAt = useRef<number | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const dataRef = useRef<Record<string, Json>>({});
  const flushRef = useRef<() => void>(() => {});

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
      // nur entfernen, was sich in der Zwischenzeit nicht erneut geändert hat
      for (const [k, v] of batch) if (dirty.current.get(k) === v) dirty.current.delete(k);
      setOnline(true);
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
      if (!timer.current) timer.current = setTimeout(flush, PUSH_MS);
    },
    [flush, local],
  );

  // Abfragen
  useEffect(() => {
    if (local) return;
    let stop = false;
    const tick = async () => {
      try {
        const res = await fetch(`/api/lernreise?room=${encodeURIComponent(room)}&since=${since.current}`, {
          cache: 'no-store',
          signal: AbortSignal.timeout(6000),
        });
        if (!res.ok) throw new Error(String(res.status));
        const j: { kv: { k: string; v: Json; t: number }[]; now: number } = await res.json();
        if (stop) return;
        since.current = Math.max(since.current, j.now);
        if (j.kv.length) {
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
            if (dirty.current.has(e.k)) continue; // lokale, noch nicht gesendete Eingabe hat Vorrang
            patch[e.k] = e.v;
          }
          if (Object.keys(patch).length) {
            dataRef.current = { ...dataRef.current, ...patch };
            setData((d) => ({ ...d, ...patch }));
          }
        }
        if (resetAt.current === null) resetAt.current = 0; // Ausgangsstand: noch kein Reset
        setOnline(true);
        setLoaded(true);
      } catch {
        if (!stop) {
          setOnline(false);
          setLoaded(true); // trotzdem lokal weiterarbeiten
        }
      }
    };
    tick();
    const id = setInterval(tick, POLL_MS);
    return () => {
      stop = true;
      clearInterval(id);
    };
  }, [room, local]);

  const get = useCallback((key: string) => dataRef.current[key], []);
  const value = useMemo(() => ({ data, get, set, online, loaded, room }), [data, get, set, online, loaded, room]);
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
