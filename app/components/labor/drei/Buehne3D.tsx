'use client';

// 3D-Bühne: Raum, Licht, Kamera, Antippen. Der Versuch liefert `aufbau` (einmal) und den aktuellen Stand, den die Szene jedes Bild liest.
import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { raum, sumi } from './bau';

export type Welt = {
  /** Gegenstand auf den Tisch stellen. `hoehe`: wo das Namensschild schwebt */
  stelle: <T extends THREE.Object3D>(o: T, x: number, y: number, z: number, wahl?: { id: string; hoehe: number }) => T;
};
export type Aufbau<S> = (w: Welt) => (stand: S, zeit: number, dt: number) => void;
export type Schild = { id: string; name: string; onTipp?: () => void; leuchtet?: boolean; gewaehlt?: boolean };

export function Buehne3D<S>({ aufbau, stand, schilder, jubel = 0, breite = 8, naehe }: { aufbau: Aufbau<S>; stand: S; schilder: Schild[]; /** erhöhen: Sumi hüpft */ jubel?: number; /** so viel vom Tisch soll zu sehen sein */ breite?: number; naehe?: { zoom: number; n: number } }) {
  const box = useRef<HTMLDivElement>(null);
  const lebt = useRef({ stand, schilder, jubel, breite });
  const knoepfe = useRef(new Map<string, HTMLElement>());
  const steuer = useRef<{ zoom: (f: number) => void } | null>(null);
  const [geht, setGeht] = useState(true);
  useEffect(() => { lebt.current = { stand, schilder, jubel, breite }; });

  useEffect(() => {
    const el = box.current!;
    let gl: THREE.WebGLRenderer;
    try { gl = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }); } catch { queueMicrotask(() => setGeht(false)); return; }
    const klein = matchMedia('(max-width: 700px)').matches;
    gl.setPixelRatio(Math.min(devicePixelRatio, klein ? 1.75 : 2));
    gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFShadowMap;
    gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 0.98;
    el.prepend(gl.domElement);
    gl.domElement.style.cssText = 'display:block;width:100%;height:100%;touch-action:none;outline:none';
    gl.domElement.setAttribute('aria-hidden', 'true');
    const szene = new THREE.Scene(), pm = new THREE.PMREMGenerator(gl);
    szene.background = new THREE.Color('#dfe6e8');
    szene.environment = pm.fromScene(new RoomEnvironment(), 0.03).texture; szene.environmentIntensity = 0.55;
    const sonne = new THREE.DirectionalLight('#fff6e8', 2.1);
    sonne.position.set(-4, 9, 6.5); sonne.castShadow = true;
    sonne.shadow.mapSize.set(klein ? 1024 : 2048, klein ? 1024 : 2048); sonne.shadow.radius = 5; sonne.shadow.bias = -0.0006;
    Object.assign(sonne.shadow.camera, { left: -8, right: 8, top: 7, bottom: -3, near: 1, far: 24 });
    szene.add(sonne, new THREE.HemisphereLight('#ffffff', '#8fa0a6', 0.7), raum());

    const kam = new THREE.PerspectiveCamera(32, 1, 0.1, 80), ctrl = new OrbitControls(kam, gl.domElement);
    Object.assign(ctrl, { enablePan: false, enableDamping: true, dampingFactor: 0.09, minPolarAngle: 0.9, maxPolarAngle: 1.52, minAzimuthAngle: -0.75, maxAzimuthAngle: 0.75, rotateSpeed: 0.55 });
    const heim = () => {
      const b = el.clientWidth, h = el.clientHeight;
      if (!b || !h) return;
      gl.setSize(b, h, false); kam.aspect = b / h;
      const tan = Math.tan((kam.fov / 2) * (Math.PI / 180));
      const d = Math.max(lebt.current.breite / 2 / (tan * kam.aspect), 5.9 / 2 / tan);
      // hohes Fenster: Tisch in die Mitte, darunter bleibt Platz für die Knöpfe
      ctrl.target.set(0, kam.aspect < 1 ? 1.5 : 2.05, 0);
      kam.position.set(0, ctrl.target.y + d * 0.2, d * 0.98 + 0.6);
      ctrl.minDistance = d * 0.45; ctrl.maxDistance = Math.min(d * 1.12, 24); kam.updateProjectionMatrix(); ctrl.update();
    };
    steuer.current = { zoom: (f) => { if (f === 0) return heim(); kam.position.sub(ctrl.target).multiplyScalar(f).clampLength(ctrl.minDistance, ctrl.maxDistance).add(ctrl.target); } };

    const dinge = new Map<string, { o: THREE.Object3D; hoehe: number; y: number }>();
    const w: Welt = { stelle: (o, x, y, z, wahl) => { o.position.set(x, y, z); szene.add(o); if (wahl) { o.userData.id = wahl.id; dinge.set(wahl.id, { o, hoehe: wahl.hoehe, y }); } return o; } };
    const maskottchen = w.stelle(sumi(), 0, 0, 0);
    const bild = aufbau(w);
    const setzSumi = () => { const hoch = kam.aspect < 1, b = lebt.current.breite; maskottchen.position.set(-b / 2 + (hoch ? 0.75 : 0.1), 0, hoch ? 1.9 : 1.5); maskottchen.rotation.y = 0.4; maskottchen.scale.setScalar(hoch ? 0.62 : 0.8); };
    heim(); setzSumi();
    const ro = new ResizeObserver(() => { heim(); setzSumi(); });
    ro.observe(el);

    // Antippen: kurzer Druck ohne Ziehen
    const strahlen = new THREE.Raycaster(), maus = new THREE.Vector2();
    let start: [number, number] | null = null;
    const treffer = (e: PointerEvent) => {
      const r = gl.domElement.getBoundingClientRect();
      maus.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      strahlen.setFromCamera(maus, kam);
      for (const t of strahlen.intersectObjects([...dinge.values()].filter((d) => d.o.visible).map((d) => d.o), true)) {
        let o: THREE.Object3D | null = t.object;
        while (o && !o.userData.id) o = o.parent;
        const s = lebt.current.schilder.find((x) => x.id === o?.userData.id);
        if (s?.onTipp) return s;
      }
      return null;
    };
    const runter = (e: PointerEvent) => { start = [e.clientX, e.clientY]; };
    const hoch = (e: PointerEvent) => { if (start && Math.hypot(e.clientX - start[0], e.clientY - start[1]) < 8) treffer(e)?.onTipp?.(); start = null; };
    const ueber = (e: PointerEvent) => { if (e.pointerType === 'mouse' && !e.buttons) gl.domElement.style.cursor = treffer(e) ? 'pointer' : 'grab'; };
    gl.domElement.addEventListener('pointerdown', runter); gl.domElement.addEventListener('pointerup', hoch); gl.domElement.addEventListener('pointermove', ueber);

    let id = 0, vorher = performance.now(), freude = 0, jubelAlt = lebt.current.jubel;
    const ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches, p = new THREE.Vector3(), blick = new THREE.Vector3();
    const schleife = (jetzt: number) => {
      id = requestAnimationFrame(schleife);
      const dt = Math.min(0.1, (jetzt - vorher) / 1000), t = jetzt / 1000, l = lebt.current;
      vorher = jetzt;
      if (l.jubel !== jubelAlt) { jubelAlt = l.jubel; freude = ruhig ? 0 : 1.05; }
      freude = Math.max(0, freude - dt);
      bild(l.stand, t, dt);
      let ziel: THREE.Vector3 | null = null;
      for (const [nr, d] of dinge) {
        const s = l.schilder.find((x) => x.id === nr), k = knoepfe.current.get(nr);
        // in der Hand: Gegenstand schwebt
        const soll = d.y + (s?.gewaehlt ? 0.32 : 0);
        if (Math.abs(d.o.position.y - soll) > 0.001 && !d.o.userData.fest) d.o.position.y += (soll - d.o.position.y) * Math.min(1, dt * 12);
        if (s?.gewaehlt || (!ziel && s?.leuchtet)) ziel = d.o.getWorldPosition(blick).setY(1);
        if (!k) continue;
        d.o.getWorldPosition(p); p.y += d.hoehe; p.project(kam);
        k.style.transform = `translate(-50%, -100%) translate(${((p.x + 1) / 2) * el.clientWidth}px, ${((1 - p.y) / 2) * el.clientHeight}px)`;
        k.style.visibility = d.o.visible && p.z < 1 ? 'visible' : 'hidden';
      }
      maskottchen.leben(ruhig ? 1 : t, ziel ?? kam.position, freude);
      ctrl.update();
      gl.render(szene, kam);
    };
    id = requestAnimationFrame(schleife);
    return () => {
      cancelAnimationFrame(id); ro.disconnect(); ctrl.dispose(); pm.dispose();
      szene.traverse((o) => { const m = o as THREE.Mesh; m.geometry?.dispose(); [m.material].flat().forEach((x) => { if (!x) return; (x as THREE.MeshBasicMaterial).map?.dispose(); x.dispose(); }); });
      gl.dispose(); gl.forceContextLoss(); gl.domElement.remove(); steuer.current = null;
    };
  }, [aufbau]);
  useEffect(() => { if (naehe) steuer.current?.zoom(naehe.zoom); }, [naehe]);

  return (
    <div ref={box} className="absolute inset-0 overflow-hidden bg-[#dfe6e8]">
      {!geht && <p className="absolute inset-x-4 top-1/3 mx-auto max-w-md rounded-2xl bg-white p-5 text-center">Dein Browser kann hier kein 3D anzeigen. Die Schilder und Knöpfe funktionieren trotzdem, oder du probierst einen anderen Browser.</p>}
      {schilder.map((s) => (
        <button
          key={s.id}
          ref={(e) => { if (e) knoepfe.current.set(s.id, e); else knoepfe.current.delete(s.id); }}
          onClick={s.onTipp}
          disabled={!s.onTipp}
          aria-pressed={s.gewaehlt}
          className={`labor-schild absolute left-0 top-0 whitespace-nowrap rounded-full px-2.5 py-1 text-[12px] sm:text-[13px] font-semibold shadow-[0_2px_8px_rgba(20,40,50,.2)] ${s.gewaehlt ? 'bg-[#d69a35] text-[#1b1d21]' : s.leuchtet ? 'labor-licht bg-[#2f6f84] text-[#fff]' : 'bg-white/95 text-[#1b1d21]'}`}
        >
          {s.name}
        </button>
      ))}
    </div>
  );
}
