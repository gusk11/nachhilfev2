'use client';

import { useEffect, useRef, useState } from 'react';
import { CaptureUpdateAction, Excalidraw, convertToExcalidrawElements, exportToBlob, reconcileElements } from '@excalidraw/excalidraw';
import type { BinaryFileData, ExcalidrawImperativeAPI } from '@excalidraw/excalidraw/types';
import '@excalidraw/excalidraw/index.css';
import { useStore } from './shared';
import { Rechner, type CalcEntry } from './Rechner';

type El = { id: string; version: number; versionNonce: number } & Record<string, unknown>;
const sig = (e: El) => `${e.version}:${e.versionNonce}`;

const POLL_MS = 1500;
const PUSH_MS = 300;

/* Zeichenfläche, deren Inhalt live mit allen Teilnehmern (Lehrer und Schüler) geteilt wird. */
type View = { sx: number; sy: number; z: number; by: string };
const r1 = (n: number) => Math.round(n * 10) / 10;
const r3 = (n: number) => Math.round(n * 1000) / 1000;

const toDataURL = (b: Blob) =>
  new Promise<string>((res, rej) => {
    const r = new FileReader();
    r.onload = () => res(r.result as string);
    r.onerror = rej;
    r.readAsDataURL(b);
  });

/** Nur für den Lehrer: Tafelbild ins Archiv speichern (Stunde und Schüler ergänzt der Server aus dem Raum). */
export type SaveInfo = { station?: string; lessonTitle: string };

export default function Board({ room, save }: { room: string; save?: SaveInfo }) {
  const { data, set, get } = useStore();
  const grid = data['board:grid'] === true; // Karo-Hintergrund, für alle gleich
  const calc = data['calc:open'] === true; // Taschenrechner offen, für alle gleich
  const calcLog = (Array.isArray(data['calc:log']) ? data['calc:log'] : []) as CalcEntry[];
  const [me] = useState(() => Math.random().toString(36).slice(2, 10));
  const lastView = useRef('');
  const viewTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [api, setApi] = useState<ExcalidrawImperativeAPI | null>(null);
  const sent = useRef(new Map<string, string>()); // id -> Signatur, die der Server schon kennt
  const pending = useRef(new Map<string, El>());
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const since = useRef(0);

  // Bilder anderer Teilnehmer (Dokumente auf der Tafel) nachladen
  const loading = useRef(new Set<string>());
  const loadMissingFiles = async (a: ExcalidrawImperativeAPI) => {
    const have = a.getFiles();
    const missing = (a.getSceneElementsIncludingDeleted() as unknown as { type: string; fileId?: string; isDeleted?: boolean }[])
      .filter((e) => e.type === 'image' && e.fileId && !e.isDeleted && !have[e.fileId] && !loading.current.has(e.fileId))
      .map((e) => e.fileId as string);
    for (const id of new Set(missing)) {
      loading.current.add(id);
      try {
        const r = await fetch(`/api/lernreise/file?room=${encodeURIComponent(room)}&id=${encodeURIComponent(id)}`);
        if (r.ok) {
          const j: { data: string } = await r.json();
          a.addFiles([{ id, dataURL: j.data, mimeType: j.data.slice(5, j.data.indexOf(';')), created: Date.now() } as unknown as BinaryFileData]);
        } else loading.current.delete(id);
      } catch {
        loading.current.delete(id);
      }
    }
  };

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
          void loadMissingFiles(api);
        }
      } catch {
        /* offline: später erneut versuchen */
      }
    };
    tick();
    const id = setInterval(() => {
      tick();
      void loadMissingFiles(api);
    }, POLL_MS);
    // eslint-disable-next-line react-hooks/exhaustive-deps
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



  // ---- Dokumente (Bild/PDF) auf die Tafel legen ----
  const fileInput = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState('');
  const newId = () => Array.from({ length: 24 }, () => 'abcdefghijklmnopqrstuvwxyz0123456789'[Math.floor(Math.random() * 36)]).join('');

  const toDataUrl = (src: CanvasImageSource, w: number, h: number, maxW = 1600) => {
    const k = Math.min(1, maxW / w);
    const c = document.createElement('canvas');
    c.width = Math.round(w * k);
    c.height = Math.round(h * k);
    const x = c.getContext('2d')!;
    x.fillStyle = '#fff';
    x.fillRect(0, 0, c.width, c.height);
    x.drawImage(src, 0, 0, c.width, c.height);
    return { url: c.toDataURL('image/jpeg', 0.72), w: c.width, h: c.height };
  };

  const placeImages = async (imgs: { url: string; w: number; h: number }[]) => {
    if (!api) return;
    const st = api.getAppState();
    // Spalte bei der Bildmitte der aktuellen Ansicht beginnen
    const left = -st.scrollX + 40 / st.zoom.value;
    let top = -st.scrollY + 40 / st.zoom.value;
    const W = Math.min(900, (st.width / st.zoom.value) * 0.8);
    const skeletons: Record<string, unknown>[] = [];
    const files: BinaryFileData[] = [];
    for (const im of imgs) {
      const id = newId();
      const res = await fetch('/api/lernreise/file', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ room, id, data: im.url }),
      });
      if (!res.ok) throw new Error('upload');
      files.push({ id, dataURL: im.url, mimeType: 'image/jpeg', created: Date.now() } as unknown as BinaryFileData);
      const h = (W * im.h) / im.w;
      skeletons.push({ type: 'image', fileId: id, x: left, y: top, width: W, height: h, status: 'saved' });
      top += h + 30;
    }
    api.addFiles(files);
    const els = convertToExcalidrawElements(skeletons as never);
    api.updateScene({ elements: [...api.getSceneElementsIncludingDeleted(), ...els] });
  };

  const onPick = async (fl: FileList | null) => {
    if (!fl || !fl.length || !api) return;
    try {
      const all: { url: string; w: number; h: number }[] = [];
      for (const f of Array.from(fl)) {
        if (f.type === 'application/pdf') {
          setBusy('PDF wird geladen …');
          const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
          pdfjs.GlobalWorkerOptions.workerSrc = new URL('pdfjs-dist/legacy/build/pdf.worker.min.mjs', import.meta.url).toString();
          const doc = await pdfjs.getDocument({ data: await f.arrayBuffer() }).promise;
          const pages: { url: string; w: number; h: number }[] = [];
          for (let i = 1; i <= Math.min(doc.numPages, 20); i++) {
            setBusy(`Seite ${i} von ${Math.min(doc.numPages, 20)} …`);
            const pg = await doc.getPage(i);
            const vp = pg.getViewport({ scale: 1.6 });
            const c = document.createElement('canvas');
            c.width = Math.round(vp.width);
            c.height = Math.round(vp.height);
            await pg.render({ canvasContext: c.getContext('2d')!, viewport: vp, canvas: c } as never).promise;
            pages.push(toDataUrl(c, c.width, c.height));
          }
          all.push(...pages);
        } else if (f.type.startsWith('image/')) {
          setBusy('Bild wird geladen …');
          const bmp = await createImageBitmap(f);
          all.push(toDataUrl(bmp, bmp.width, bmp.height));
        }
      }
      if (all.length) await placeImages(all);
    } catch (e) {
      console.error(e);
      alert('Das Dokument konnte nicht geladen werden.');
    } finally {
      setBusy('');
      if (fileInput.current) fileInput.current.value = '';
    }
  };

  // ---- Laserpointer: für alle sichtbar ----
  const [laserOn, setLaserOn] = useState(false);
  const lastSend = useRef(0);
  const sendLaser = (x: number, y: number, btn: string, force = false) => {
    const now = Date.now();
    if (!force && now - lastSend.current < 60) return;
    lastSend.current = now;
    fetch('/api/lernreise/laser', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ room, who: me, x, y, btn }),
      keepalive: true,
    }).catch(() => {});
  };
  const lastBtn = useRef('up');
  const onPointer = (p: { pointer: { x: number; y: number; tool: string }; button: string }) => {
    if (!api || api.getAppState().activeTool.type !== 'laser') return;
    const btn = p.button === 'down' ? 'down' : 'up';
    const changed = btn !== lastBtn.current;
    lastBtn.current = btn;
    sendLaser(p.pointer.x, p.pointer.y, btn, changed);
  };
  const toggleLaser = () => {
    if (!api) return;
    if (laserOn) api.setActiveTool({ type: 'selection' });
    else api.setActiveTool({ type: 'laser' });
    setLaserOn(!laserOn);
  };
  // Lernpfad daneben erfährt, ob der Laser an ist (Laser über die ganze Seite)
  useEffect(() => {
    window.dispatchEvent(new CustomEvent('laser-mode', { detail: laserOn }));
  }, [laserOn]);
  useEffect(() => {
    if (!api) return;
    let stop = false;
    const id = setInterval(async () => {
      try {
        const r = await fetch(`/api/lernreise/laser?room=${encodeURIComponent(room)}`, { cache: 'no-store' });
        if (!r.ok || stop) return;
        const j: { lasers: { who: string; name: string; x: number; y: number; btn: string }[] } = await r.json();
        // Laser über dem Lernpfad (who endet auf _p) zeichnet der Lernpfad selbst
        window.dispatchEvent(new CustomEvent('laser-data', { detail: j.lasers.filter((l) => l.who.endsWith('_p')) }));
        const m = new Map();
        for (const l of j.lasers) {
          if (l.who === me || l.who.endsWith('_p')) continue;
          m.set(l.who, { pointer: { x: l.x, y: l.y, tool: 'laser' }, button: l.btn, username: l.name || undefined });
        }
        api.updateScene({ collaborators: m as never });
      } catch {
        /* egal */
      }
    }, 350);
    return () => {
      stop = true;
      clearInterval(id);
    };
  }, [api, room, me]);

  // ---- Tafelbild speichern ----
  const [snap, setSnap] = useState<'' | 'busy' | 'ok' | 'err' | 'empty'>('');
  const saveSnapshot = async () => {
    if (!api || !save || snap === 'busy') return;
    const elements = api.getSceneElements();
    if (!elements.length) {
      setSnap('empty');
      setTimeout(() => setSnap(''), 1800);
      return;
    }
    setSnap('busy');
    try {
      const appState = { ...api.getAppState(), exportBackground: true, viewBackgroundColor: '#ffffff', exportWithDarkMode: false };
      const files = api.getFiles();
      let w = 0, h = 0;
      const shot = (max: number, mimeType: 'image/png' | 'image/jpeg') =>
        exportToBlob({
          elements, appState, files, mimeType, quality: 0.82, exportPadding: 24,
          getDimensions: (width: number, height: number) => {
            const scale = Math.min(2, max / Math.max(width, height));
            w = width; h = height;
            return { width: Math.round(width * scale), height: Math.round(height * scale), scale };
          },
        });
      let image = await toDataURL(await shot(2400, 'image/png'));
      if (image.length > 3_500_000) image = await toDataURL(await shot(2000, 'image/jpeg')); // sehr volle Tafel
      const thumb = await toDataURL(await shot(520, 'image/jpeg'));
      const r = await fetch('/api/tafelbilder', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ room, image, thumb, width: w, height: h, station: save.station, lessonTitle: save.lessonTitle }),
      });
      setSnap(r.ok ? 'ok' : 'err');
    } catch {
      setSnap('err');
    }
    setTimeout(() => setSnap(''), 2200);
  };

  // „Unterbrechen“ in der Lernreise speichert das Tafelbild automatisch mit
  const saveRef = useRef(saveSnapshot);
  useEffect(() => {
    saveRef.current = saveSnapshot;
  });
  useEffect(() => {
    const on = () => void saveRef.current();
    window.addEventListener('tafel-save', on);
    return () => window.removeEventListener('tafel-save', on);
  }, []);

  return (
    <div style={{ height: '100%', width: '100%', touchAction: 'none', position: 'relative' }}>
      {snap && snap !== 'busy' && (
        <div className="okto-busy">
          {snap === 'ok' ? 'Tafelbild gespeichert ✓' : snap === 'empty' ? 'Die Tafel ist noch leer' : 'Speichern hat nicht geklappt'}
        </div>
      )}
      {busy && <div className="okto-busy">{busy}</div>}
      <input ref={fileInput} type="file" accept="image/*,application/pdf" multiple hidden onChange={(e) => onPick(e.target.files)} />
      {calc && (
        <Rechner
          log={calcLog}
          onClose={() => set('calc:open', false)}
          onRun={(raw) => {
            const id = `${me}-${Date.now().toString(36)}`;
            const cur = (Array.isArray(get('calc:log')) ? get('calc:log') : []) as CalcEntry[];
            set('calc:log', [...cur, { id, raw: raw.slice(0, 500), by: me }].slice(-60));
            return id;
          }}
        />
      )}
      <div className="okto-zoom">
        {save && (
          <button aria-label="Tafelbild speichern" title="Tafelbild im Archiv speichern" onClick={saveSnapshot} disabled={snap === 'busy'}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M3.5 8.5h3.5l2-3h6l2 3h3.5v10h-17z" />
              <circle cx="12" cy="13" r="3.25" />
            </svg>
          </button>
        )}
        <button aria-label="PDF oder Bild auf die Tafel legen" title="PDF oder Bild hinzufügen" onClick={() => fileInput.current?.click()}>
          ⤒
        </button>
        <button className="karo" aria-pressed={laserOn} aria-label="Laserpointer" title="Laserpointer (für alle sichtbar)" onClick={toggleLaser}>
          ◎
        </button>
        <button
          className="karo"
          aria-pressed={grid}
          aria-label="Karierten Hintergrund umschalten"
          title="Karierter Hintergrund"
          onClick={() => set('board:grid', !grid)}
        >
          ▦
        </button>
        <button className="karo" aria-pressed={calc} aria-label="Taschenrechner" title="Taschenrechner" onClick={() => set('calc:open', !calc)}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <rect x="5" y="3" width="14" height="18" rx="2" />
            <path d="M8 7h8M8 12h.01M12 12h.01M16 12h.01M8 16h.01M12 16h.01M16 16h.01" />
          </svg>
        </button>
        <button className="z" aria-label="Ansicht zurücksetzen" onClick={() => api?.updateScene({ appState: { zoom: { value: 1 as never }, scrollX: 0, scrollY: 0 } })}>
          1:1
        </button>
      </div>
      <Excalidraw
        initialData={{ appState: { viewBackgroundColor: '#ffffff' } }}
        excalidrawAPI={(a) => setApi(a)}
        onChange={(els, st) => {
          onChange(els, st as never);
          const lt = (st as { activeTool?: { type: string } }).activeTool?.type === 'laser';
          setLaserOn((v) => (v === lt ? v : lt));
        }}
        onPointerUpdate={onPointer as never}
        langCode="de-DE"
        gridModeEnabled={grid}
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
