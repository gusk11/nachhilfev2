'use client';

import { useEffect, useRef, useState } from 'react';
import { CaptureUpdateAction, Excalidraw, reconcileElements } from '@excalidraw/excalidraw';
import type { ExcalidrawImperativeAPI } from '@excalidraw/excalidraw/types';
import '@excalidraw/excalidraw/index.css';
import { useStore } from './shared';

type El = { id: string; version: number; versionNonce: number } & Record<string, unknown>;
const sig = (e: El) => `${e.version}:${e.versionNonce}`;

const POLL_MS = 1500;
const PUSH_MS = 300;

/* Zeichenfläche, deren Inhalt live mit allen Teilnehmern (Lehrer und Schüler) geteilt wird. */
type View = { sx: number; sy: number; z: number; by: string };
const r1 = (n: number) => Math.round(n * 10) / 10;
const r3 = (n: number) => Math.round(n * 1000) / 1000;

export default function Board({ room, dark = false }: { room: string; dark?: boolean }) {
  const { data, set } = useStore();
  const grid = data['board:grid'] === true; // Karo-Hintergrund, für alle gleich
  const [me] = useState(() => Math.random().toString(36).slice(2, 10));
  const lastView = useRef('');
  const viewTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [api, setApi] = useState<ExcalidrawImperativeAPI | null>(null);
  const sent = useRef(new Map<string, string>()); // id -> Signatur, die der Server schon kennt
  const pending = useRef(new Map<string, El>());
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const since = useRef(0);

  const flush = async () => {
    timer.current = null;
    if (pending.current.size === 0) return;
    const batch = [...pending.current.values()];
    pending.current.clear();
    try {
      const res = await fetch('/api/lernreise', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ room, scene: batch }),
      });
      if (!res.ok) throw new Error(String(res.status));
      for (const e of batch) sent.current.set(e.id, sig(e));
    } catch {
      for (const e of batch) if (!pending.current.has(e.id)) pending.current.set(e.id, e);
      timer.current = setTimeout(flush, 3000);
    }
  };

  const onChange = (elements: readonly unknown[], appState?: { scrollX: number; scrollY: number; zoom: { value: number } }) => {
    if (appState) {
      const v = { sx: r1(appState.scrollX), sy: r1(appState.scrollY), z: r3(appState.zoom.value) };
      const key = `${v.sx}|${v.sy}|${v.z}`;
      if (key !== lastView.current) {
        lastView.current = key;
        if (viewTimer.current) clearTimeout(viewTimer.current);
        viewTimer.current = setTimeout(() => set('board:view', { ...v, by: me }), 120);
      }
    }
    for (const raw of elements) {
      const e = raw as El;
      if (sent.current.get(e.id) !== sig(e)) pending.current.set(e.id, e);
    }
    if (pending.current.size && !timer.current) timer.current = setTimeout(flush, PUSH_MS);
  };

  useEffect(() => {
    if (!api) return;
    let stop = false;
    const tick = async () => {
      try {
        const res = await fetch(`/api/lernreise?room=${encodeURIComponent(room)}&since=${since.current}`, {
          cache: 'no-store',
        });
        if (!res.ok) return;
        const j: { scene: El[]; now: number } = await res.json();
        if (stop) return;
        since.current = Math.max(since.current, j.now);
        const remote = j.scene.filter((e) => sent.current.get(e.id) !== sig(e));
        if (remote.length) {
          for (const e of remote) sent.current.set(e.id, sig(e));
          const merged = reconcileElements(
            api.getSceneElementsIncludingDeleted() as never,
            remote as never,
            api.getAppState(),
          );
          api.updateScene({ elements: merged, captureUpdate: CaptureUpdateAction.NEVER });
        }
      } catch {
        /* offline: später erneut versuchen */
      }
    };
    tick();
    const id = setInterval(tick, POLL_MS);
    return () => {
      stop = true;
      clearInterval(id);
    };
  }, [api, room]);

  // Zoom und Ausschnitt der anderen übernehmen (gemeinsame Ansicht)
  const view = data['board:view'] as View | undefined;
  useEffect(() => {
    if (!api || !view || view.by === me) return;
    lastView.current = `${view.sx}|${view.sy}|${view.z}`;
    api.updateScene({
      appState: { scrollX: view.sx, scrollY: view.sy, zoom: { value: view.z as never } },
      captureUpdate: CaptureUpdateAction.NEVER,
    });
  }, [api, view, me]);

  const zoomBy = (f: number) => {
    if (!api) return;
    const st = api.getAppState();
    const z1 = st.zoom.value;
    const z2 = Math.min(8, Math.max(0.2, z1 * f));
    // Mittelpunkt der Ansicht bleibt stehen
    const sx = st.width / 2 / z2 - (st.width / 2 / z1 - st.scrollX);
    const sy = st.height / 2 / z2 - (st.height / 2 / z1 - st.scrollY);
    api.updateScene({ appState: { zoom: { value: z2 as never }, scrollX: sx, scrollY: sy } });
  };

  return (
    <div style={{ height: '100%', width: '100%', touchAction: 'none', position: 'relative' }}>
      <div className="okto-zoom">
        <button
          className="karo"
          aria-pressed={grid}
          aria-label="Karierten Hintergrund umschalten"
          title="Karierter Hintergrund"
          onClick={() => set('board:grid', !grid)}
        >
          ▦
        </button>
        <button aria-label="Vergrößern" onClick={() => zoomBy(1.25)}>
          +
        </button>
        <button aria-label="Verkleinern" onClick={() => zoomBy(0.8)}>
          −
        </button>
        <button className="z" aria-label="Ansicht zurücksetzen" onClick={() => api?.updateScene({ appState: { zoom: { value: 1 as never }, scrollX: 0, scrollY: 0 } })}>
          1:1
        </button>
      </div>
      <Excalidraw
        initialData={{ appState: { viewBackgroundColor: dark ? '#000000' : '#ffffff' } }}
        excalidrawAPI={(a) => setApi(a)}
        onChange={onChange}
        langCode="de-DE"
        gridModeEnabled={grid}
        theme={dark ? 'dark' : 'light'}
        UIOptions={{
          canvasActions: {
            loadScene: false,
            saveToActiveFile: false,
            export: false,
            saveAsImage: true,
          },
        }}
      />
    </div>
  );
}
