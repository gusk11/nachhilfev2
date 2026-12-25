'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { joinRealtime, realtimeConfigured, type Rt } from './realtime';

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
  /** Echtzeit-Kanal steht (Änderungen kommen sofort, nicht erst mit der nächsten Abfrage). */
  realtime: boolean;
  /** Eigene Tafel-Elemente sofort an die anderen schicken (zusätzlich zum Speichern). */
  castScene: (els: SceneEl[]) => void;
  /** Laserpunkt senden; x < 0 = Zeiger weg. */
  sendLaser: (who: string, x: number, y: number, btn: string, force?: boolean) => void;
};

const Ctx = createContext<Store | null>(null);

// Eine einzige Abfrage holt Eingaben, Tafel und Laser. Sie läuft schnell, solange etwas passiert,
// und ruhiger, wenn gerade niemand etwas tut oder das Fenster im Hintergrund ist.
const POLL_HOT = 300;
const POLL_IDLE = 1000;
const POLL_HIDDEN = 4000;
// Steht der Echtzeit-Kanal, ist die Abfrage nur noch das Sicherheitsnetz
const POLL_RT_HOT = 1500;
const POLL_RT_IDLE = 3000;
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
  const dots = useRef<Map<string, { d: LaserDot; at: number; rt: boolean }>>(new Map());
  const rt = useRef<Rt | null>(null);
  const [realtime, setRealtime] = useState(false);
  const live = useRef(false);
  const laserAt = useRef({ rt: 0, post: 0 });
  const early = useRef<Map<string, Json>>(new Map()); // Eingaben, die gleich vorab über Echtzeit gehen
  const earlyTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  /** Eingaben anderer übernehmen (aus Abfrage oder Echtzeit): nur Neueres, nie über ungesendete eigene Eingaben. */
  const applyKv = useCallback((entries: { k: string; v: Json; t: number }[]) => {
    const patch: Record<string, Json> = {};
    for (const e of entries) {
      if (typeof e?.k !== 'string' || typeof e.t !== 'number') continue;
      if (e.t <= (seen.current.get(e.k) ?? 0)) continue; // schon bekannt (oder älter als die eigene Eingabe)
      if (dirty.current.has(e.k)) continue; // lokale, noch nicht gesendete Eingabe hat Vorrang
      seen.current.set(e.k, e.t);
      patch[e.k] = e.v;
    }
    if (!Object.keys(patch).length) return false;
    dataRef.current = { ...dataRef.current, ...patch };
    setData((d) => ({ ...d, ...patch }));
    return true;
  }, []);

  const applyScene = useCallback((els: SceneEl[]) => {
    const fresh = els.filter((e) => {
      if (typeof e?.id !== 'string' || typeof e.version !== 'number') return false;
      const o = scene.current.get(e.id);
      return !o || (sigOf(o) !== sigOf(e) && o.version <= e.version);
    });
    if (!fresh.length) return false;
    for (const e of fresh) scene.current.set(e.id, e);
    for (const cb of sceneSubs.current) cb(fresh);
    return true;
  }, []);

  const emitLasers = useCallback(() => {
    const now = Date.now();
    for (const [w, e] of dots.current) if (now - e.at > 2500 || e.d.x < 0) dots.current.delete(w);
    const list = [...dots.current.values()].map((e) => e.d);
    for (const cb of laserSubs.current) cb(list);
    return list.length;
  }, []);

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
      // sofort an die anderen, mit der Zeitmarke des Servers (so bleibt die Reihenfolge eindeutig)
      const cast = [...batch].filter(([k]) => j.t?.[k]).map(([k, v]) => ({ k, v, t: j.t![k] }));
      if (cast.length && !rt.current?.send('kv', { e: cast })) for (const c of cast) rt.current?.send('kv', { e: [c] });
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
      if (live.current) {
        // vorab direkt an die anderen (ohne Zeitmarke); die gespeicherte Fassung folgt nach dem Speichern und entscheidet
        early.current.set(key, value);
        if (!earlyTimer.current)
          earlyTimer.current = setTimeout(() => {
            earlyTimer.current = null;
            const e = [...early.current].map(([k, v]) => ({ k, v }));
            early.current.clear();
            if (!rt.current?.send('kvp', { e })) for (const x of e) rt.current?.send('kvp', { e: [x] });
          }, 40);
      }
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
        const own: { k: string; v: Json; t: number }[] = [];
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
          own.push(e);
        }
        let news = applyKv(own);
        if (applyScene(j.scene ?? [])) news = true;
        // Laser: Punkte aus der Abfrage; was gerade über Echtzeit kommt, ist frischer und bleibt
        const now = Date.now();
        const polled = new Set((j.lasers ?? []).map((l) => l.who));
        for (const [w, e] of dots.current) if (!e.rt && !polled.has(w)) dots.current.delete(w);
        for (const l of j.lasers ?? []) {
          const o = dots.current.get(l.who);
          if (o?.rt && now - o.at < 1500) continue;
          dots.current.set(l.who, { d: l, at: now, rt: false });
        }
        if (emitLasers() || news) hotUntil.current = Date.now() + HOT_FOR;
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
          const hot = Date.now() < hotUntil.current;
          const ms = document.hidden ? POLL_HIDDEN : live.current ? (hot ? POLL_RT_HOT : POLL_RT_IDLE) : hot ? POLL_HOT : POLL_IDLE;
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
  }, [room, local, applyKv, applyScene, emitLasers]);

  // Echtzeit-Kanal (nur wenn eingerichtet)
  useEffect(() => {
    if (local || !realtimeConfigured) return;
    let stop = false;
    void joinRealtime(
      room,
      (event, payload) => {
        const p = payload as { e?: { k: string; v: Json; t: number }[]; els?: SceneEl[]; d?: LaserDot };
        if (event === 'kv' && Array.isArray(p?.e)) {
          if (applyKv(p.e.filter((x) => x?.k !== '__reset'))) hotUntil.current = Date.now() + HOT_FOR;
        } else if (event === 'kvp' && Array.isArray(p?.e)) {
          const patch: Record<string, Json> = {};
          for (const x of p.e) if (typeof x?.k === 'string' && x.k !== '__reset' && x.k.length <= 120 && !dirty.current.has(x.k)) patch[x.k] = x.v;
          if (Object.keys(patch).length) {
            dataRef.current = { ...dataRef.current, ...patch };
            setData((d) => ({ ...d, ...patch }));
            hotUntil.current = Date.now() + HOT_FOR;
          }
        } else if (event === 'scene' && Array.isArray(p?.els)) {
          if (applyScene(p.els)) hotUntil.current = Date.now() + HOT_FOR;
        } else if (event === 'laser' && p?.d && typeof p.d.who === 'string' && Number.isFinite(p.d.x) && Number.isFinite(p.d.y)) {
          dots.current.set(p.d.who, { d: { who: p.d.who, name: '', x: p.d.x, y: p.d.y, btn: p.d.btn === 'down' ? 'down' : 'up' }, at: Date.now(), rt: true });
          emitLasers();
        }
      },
      (ok) => {
        if (stop) return;
        live.current = ok;
        setRealtime(ok);
        wake.current(); // nach (Wieder-)Verbinden gleich einmal abgleichen
      },
    ).then((c) => {
      if (stop) c?.close();
      else rt.current = c;
    });
    return () => {
      stop = true;
      live.current = false;
      rt.current?.close();
      rt.current = null;
    };
  }, [room, local, applyKv, applyScene, emitLasers]);

  const castScene = useCallback((els: SceneEl[]) => {
    if (!rt.current || !els.length) return;
    // in Portionen, damit eine einzelne Nachricht nicht zu groß wird
    for (let i = 0; i < els.length; i += 20) {
      const part = els.slice(i, i + 20);
      if (!rt.current.send('scene', { els: part }) && part.length > 1) for (const e of part) rt.current.send('scene', { els: [e] });
    }
  }, []);

  const sendLaser = useCallback(
    (who: string, x: number, y: number, btn: string, force = false) => {
      if (local) return;
      const now = Date.now();
      poke();
      if (live.current && (force || now - laserAt.current.rt >= 33)) {
        laserAt.current.rt = now;
        rt.current?.send('laser', { d: { who, x, y, btn } });
      }
      // Speichern für alle ohne Echtzeit; mit Echtzeit reicht das seltener
      if (!force && now - laserAt.current.post < (live.current ? 500 : 60)) return;
      laserAt.current.post = now;
      fetch('/api/lernreise/laser', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ room, who, x, y, btn }),
        keepalive: true,
      }).catch(() => {});
    },
    [room, local, poke],
  );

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
    () => ({ data, get, set, online, loaded, room, onScene, onLasers, poke, realtime, castScene, sendLaser }),
    [data, get, set, online, loaded, room, onScene, onLasers, poke, realtime, castScene, sendLaser],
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
