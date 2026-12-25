'use client';

import { useEffect, useRef, useState } from 'react';
import { CaptureUpdateAction, Excalidraw, convertToExcalidrawElements, exportToBlob, reconcileElements } from '@excalidraw/excalidraw';
import type { BinaryFileData, ExcalidrawImperativeAPI } from '@excalidraw/excalidraw/types';
import '@excalidraw/excalidraw/index.css';
import { useStore } from './shared';
import { Einblendung } from './Einblendung';
import { Rechner, type CalcEntry, type CalcUi } from './Rechner';
import { axes2d, axes3d } from './koordinaten';

type El = { id: string; version: number; versionNonce: number } & Record<string, unknown>;
const sig = (e: El) => `${e.version}:${e.versionNonce}`;

const FILES_MS = 1500;
const PUSH_MS = 150;

/* Zeichenfläche, deren Inhalt live mit allen Teilnehmern (Lehrer und Schüler) geteilt wird.
   Zoom und Ausschnitt sind lokal; nur der Lehrer kann mit „Alle zu mir“ alle auf seinen Ausschnitt holen. */
type Focus = { cx: number; cy: number; vw: number; vh: number; at: number };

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
  const { data, set, onScene, onLasers, poke } = useStore();
  const grid = data['board:grid'] === true; // Karo-Hintergrund, für alle gleich
  const calc = data['calc:open'] === true; // Taschenrechner offen, für alle gleich
  // Rechnungen liegen je einzeln unter calc:e:<id> (gleichzeitige Eingaben überschreiben sich nicht)
  const calcClear = data['calc:clear'] as { at: number; by: string } | undefined;
  const calcLog = Object.entries(data)
    .filter(([k, v]) => k.startsWith('calc:e:') && v && typeof v === 'object')
    .map(([, v]) => v as CalcEntry)
    .filter((e) => !calcClear || e.at > calcClear.at)
    .sort((a, b) => a.at - b.at || (a.id < b.id ? -1 : 1));
  const calcUi = data['calc:ui'] as CalcUi | undefined;
  const teacher = !!save;
  const [me] = useState(() => Math.random().toString(36).slice(2, 10));
  const [api, setApi] = useState<ExcalidrawImperativeAPI | null>(null);
  const sent = useRef(new Map<string, string>()); // id -> Signatur, die der Server schon kennt
  const pending = useRef(new Map<string, El>());
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Bilder anderer Teilnehmer (Dokumente auf der Tafel) nachladen
  const loading = useRef(new Set<string>());
  const uploaded = useRef(new Set<string>()); // Bilder, die der Server schon hat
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
          uploaded.current.add(id);
          a.addFiles([{ id, dataURL: j.data, mimeType: j.data.slice(5, j.data.indexOf(';')), created: Date.now() } as unknown as BinaryFileData]);
        } else loading.current.delete(id);
      } catch {
        loading.current.delete(id);
      }
    }
  };

  // Bilder, die direkt auf die Tafel kopiert oder gezogen wurden (Strg+V, Drag & Drop), kennt der Server noch nicht:
  // vor dem Senden hochladen, sonst sehen die anderen nur einen leeren Rahmen.
  const shrink = async (url: string) => {
    if (url.length < 3_000_000 || url.startsWith('data:image/svg')) return url;
    const img = new Image();
    await new Promise((res, rej) => { img.onload = res; img.onerror = rej; img.src = url; });
    return toDataUrl(img, img.naturalWidth, img.naturalHeight, 2000).url;
  };
  const uploadOwnFiles = async (batch: El[]) => {
    if (!api) return;
    const files = api.getFiles();
    for (const e of batch) {
      const id = e.type === 'image' && !e.isDeleted ? (e.fileId as string | undefined) : undefined;
      if (!id || uploaded.current.has(id) || loading.current.has(id) || !files[id]?.dataURL) continue;
      uploaded.current.add(id);
      try {
        const r = await fetch('/api/lernreise/file', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ room, id, data: await shrink(files[id].dataURL) }),
        });
        if (!r.ok) throw new Error(String(r.status));
      } catch {
        uploaded.current.delete(id);
      }
    }
  };

  const flush = async () => {
    timer.current = null;
    if (pending.current.size === 0) return;
    const batch = [...pending.current.values()];
    pending.current.clear();
    try {
      await uploadOwnFiles(batch);
      const res = await fetch('/api/lernreise', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ room, scene: batch }),
      });
      if (!res.ok) throw new Error(String(res.status));
      for (const e of batch) sent.current.set(e.id, sig(e));
      if (pending.current.size && !timer.current) timer.current = setTimeout(flush, PUSH_MS);
    } catch {
      for (const e of batch) if (!pending.current.has(e.id)) pending.current.set(e.id, e);
      if (!timer.current) timer.current = setTimeout(flush, 3000);
    }
  };

  const onChange = (elements: readonly unknown[]) => {
    for (const raw of elements) {
      const e = raw as El;
      if (sent.current.get(e.id) !== sig(e)) pending.current.set(e.id, e);
    }
    if (pending.current.size) {
      poke();
      if (!timer.current) timer.current = setTimeout(flush, PUSH_MS);
    }
  };

  // Änderungen der anderen kommen über die gemeinsame Abfrage (shared.tsx)
  useEffect(() => {
    if (!api) return;
    const off = onScene((els) => {
      const remote = (els as El[]).filter((e) => sent.current.get(e.id) !== sig(e));
      if (!remote.length) return;
      for (const e of remote) sent.current.set(e.id, sig(e));
      const merged = reconcileElements(api.getSceneElementsIncludingDeleted() as never, remote as never, api.getAppState());
      api.updateScene({ elements: merged, captureUpdate: CaptureUpdateAction.NEVER });
      void loadMissingFiles(api);
    });
    const id = setInterval(() => void loadMissingFiles(api), FILES_MS);
    return () => {
      off();
      clearInterval(id);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [api, room, onScene]);

  // „Alle zu mir“: Der Lehrer teilt seinen Ausschnitt; jeder passt ihn an seine Bildschirmgröße an.
  // Solange der Knopf an ist, folgen alle jeder Bewegung des Lehrers (Verschieben und Zoomen).
  const focus = data['board:focus'] as Focus | undefined;
  const follow = data['board:follow'] === true;
  const focusSeen = useRef(0);
  const [focusMsg, setFocusMsg] = useState('');
  const sendFocus = () => {
    if (!api) return;
    const st = api.getAppState();
    const z = st.zoom.value;
    const vw = st.width / z;
    const vh = st.height / z;
    const f: Focus = { cx: -st.scrollX + vw / 2, cy: -st.scrollY + vh / 2, vw, vh, at: Date.now() };
    focusSeen.current = f.at;
    set('board:focus', f);
  };
  const toggleFollow = () => {
    set('board:follow', !follow);
    if (!follow) sendFocus();
    setFocusMsg(follow ? 'Jeder schaut wieder selbst' : 'Alle folgen jetzt deiner Ansicht');
    setTimeout(() => setFocusMsg(''), 1800);
  };
  const followT = useRef<ReturnType<typeof setTimeout> | null>(null);
  const sendFocusRef = useRef(sendFocus);
  useEffect(() => {
    sendFocusRef.current = sendFocus;
  });
  const onScroll = () => {
    if (!teacher || !follow || followT.current) return;
    followT.current = setTimeout(() => {
      followT.current = null;
      sendFocusRef.current();
    }, 200);
  };
  useEffect(() => {
    if (!api || !focus || teacher || focus.at === focusSeen.current) return;
    focusSeen.current = focus.at;
    const st = api.getAppState();
    const z = Math.max(0.1, Math.min(30, Math.min(st.width / focus.vw, st.height / focus.vh)));
    api.updateScene({
      appState: { zoom: { value: z as never }, scrollX: -(focus.cx - st.width / z / 2), scrollY: -(focus.cy - st.height / z / 2) },
      captureUpdate: CaptureUpdateAction.NEVER,
    });
  }, [api, focus, teacher]);

  // ---- Koordinatensystem (2D/3D) in die Mitte der eigenen Ansicht legen ----
  const [koOpen, setKoOpen] = useState(false);
  const [showOpen, setShowOpen] = useState(false);
  const addAxes = (kind: '2d' | '3d') => {
    setKoOpen(false);
    if (!api) return;
    const st = api.getAppState();
    const z = st.zoom.value;
    // Ursprung auf das Karo legen (20 px), damit die Einheiten auf den Kästchen liegen
    const snap = (n: number) => Math.round(n / 20) * 20;
    const ox = snap(-st.scrollX + st.width / z / 2 - (kind === '3d' ? 40 : 0));
    const oy = snap(-st.scrollY + st.height / z / 2 + (kind === '3d' ? 60 : 0));
    const els = convertToExcalidrawElements((kind === '2d' ? axes2d(ox, oy) : axes3d(ox, oy)) as never);
    const gid = newId();
    const grouped = els.map((e) => ({ ...e, groupIds: [gid] }));
    api.updateScene({ elements: [...api.getSceneElementsIncludingDeleted(), ...grouped] as never });
  };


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
      uploaded.current.add(id);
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
    poke();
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
    let had = false;
    return onLasers((lasers) => {
      if (!lasers.length && !had) return; // nichts zu zeigen und nichts wegzuräumen
      had = lasers.length > 0;
      // Laser über dem Lernpfad (who endet auf _p) zeichnet der Lernpfad selbst
      window.dispatchEvent(new CustomEvent('laser-data', { detail: lasers.filter((l) => l.who.endsWith('_p')) }));
      const m = new Map();
      for (const l of lasers) {
        if (l.who === me || l.who.endsWith('_p')) continue;
        m.set(l.who, { pointer: { x: l.x, y: l.y, tool: 'laser' }, button: l.btn, username: l.name || undefined });
      }
      api.updateScene({ collaborators: m as never });
    });
  }, [api, me, onLasers]);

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
      {focusMsg && <div className="okto-busy">{focusMsg}</div>}
      {follow && !teacher && !focusMsg && <div className="okto-busy" style={{ opacity: 0.85, top: 'auto', bottom: 84 }}>Ansicht folgt dem Lehrer</div>}
      <Einblendung room={room} teacher={teacher} open={showOpen} onClose={() => setShowOpen(false)} />
      <input ref={fileInput} type="file" accept="image/*,application/pdf" multiple hidden onChange={(e) => onPick(e.target.files)} />
      {calc && (
        <Rechner
          log={calcLog}
          ui={calcUi}
          clear={calcClear}
          me={me}
          onClose={() => set('calc:open', false)}
          onRun={(raw) => {
            const at = Date.now();
            const id = `${me}-${at.toString(36)}`;
            set(`calc:e:${id}`, { id, raw: raw.slice(0, 500), by: me, at });
            return id;
          }}
          onUi={(u) => set('calc:ui', u)}
          onClear={() => set('calc:clear', { at: Date.now(), by: me })}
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
        {teacher && (
          <button className="karo" aria-pressed={showOpen || !!data['show']} aria-label="Einblenden" title="Einblenden: Animation, Abbildung, Labor oder Lernpfad für alle zeigen" onClick={() => setShowOpen((v) => !v)}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <rect x="3" y="4.5" width="18" height="12" rx="2" />
              <path d="M10 8.2v4.6l4-2.3zM8 20h8M12 16.5V20" />
            </svg>
          </button>
        )}
        <button aria-label="PDF oder Bild auf die Tafel legen" title="PDF oder Bild hinzufügen" onClick={() => fileInput.current?.click()}>
          ⤒
        </button>
        <div style={{ position: 'relative' }}>
          <button className="karo" aria-pressed={koOpen} aria-label="Koordinatensystem einfügen" title="Koordinatensystem einfügen" onClick={() => setKoOpen((v) => !v)}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M5 21V3M5 3l-2 2.5M5 3l2 2.5M3 19h18M21 19l-2.5-2M21 19l-2.5 2" />
              <path d="M8 15c2-6 5-8 9-9" />
            </svg>
          </button>
          {koOpen && (
            <div className="okto-pop">
              <span>Koordinatensystem</span>
              <button onClick={() => addAxes('2d')}>2D <small>x, y</small></button>
              <button onClick={() => addAxes('3d')}>3D <small>x₁, x₂, x₃</small></button>
            </div>
          )}
        </div>
        {teacher && (
          <button className="karo" aria-pressed={follow} aria-label="Alle zu mir" title={follow ? 'Alle folgen deiner Ansicht – antippen zum Beenden' : 'Alle zu mir: alle folgen deiner Ansicht'} onClick={toggleFollow}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M2.5 12s3.5-6.5 9.5-6.5S21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z" />
              <circle cx="12" cy="12" r="2.8" />
            </svg>
          </button>
        )}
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
          onChange(els);
          const lt = (st as { activeTool?: { type: string } }).activeTool?.type === 'laser';
          setLaserOn((v) => (v === lt ? v : lt));
        }}
        onPointerUpdate={onPointer as never}
        onScrollChange={onScroll}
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
