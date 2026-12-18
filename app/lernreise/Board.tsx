'use client';

import { useEffect, useRef, useState } from 'react';
import { CaptureUpdateAction, Excalidraw, reconcileElements } from '@excalidraw/excalidraw';
import type { ExcalidrawImperativeAPI } from '@excalidraw/excalidraw/types';
import '@excalidraw/excalidraw/index.css';

type El = { id: string; version: number; versionNonce: number } & Record<string, unknown>;
const sig = (e: El) => `${e.version}:${e.versionNonce}`;

const POLL_MS = 1500;
const PUSH_MS = 300;

/* Zeichenfläche, deren Inhalt live mit allen Teilnehmern (Lehrer und Schüler) geteilt wird. */
export default function Board({ room }: { room: string }) {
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

  const onChange = (elements: readonly unknown[]) => {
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

  return (
    <div style={{ height: '100%', width: '100%', touchAction: 'none', position: 'relative' }}>
      <div style={{ position: 'absolute', right: 8, bottom: 70, zIndex: 5, display: 'flex', flexDirection: 'column', gap: 6 }}>
        {[['+', 1.25], ['−', 0.8]].map(([l, f]) => (
          <button
            key={l as string}
            aria-label={l === '+' ? 'Vergrößern' : 'Verkleinern'}
            onClick={() => {
              if (!api) return;
              const st = api.getAppState();
              const z = Math.min(8, Math.max(0.2, st.zoom.value * (f as number)));
              api.updateScene({ appState: { zoom: { value: z as never } } });
            }}
            style={{ width: 40, height: 40, borderRadius: 10, border: '1px solid #ccc', background: '#fff', color: '#111', fontSize: 22, fontWeight: 700 }}
          >
            {l}
          </button>
        ))}
      </div>
      <Excalidraw
        initialData={{ appState: { viewBackgroundColor: '#ffffff' } }}
        excalidrawAPI={(a) => setApi(a)}
        onChange={onChange}
        langCode="de-DE"
        theme="light"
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
