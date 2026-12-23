// 3D-Baukasten des Labors (three.js, alles per Code). 1 Einheit = 10 cm, der Tisch liegt bei y = 0.
import * as THREE from 'three';
import { SVGLoader } from 'three/examples/jsm/loaders/SVGLoader.js';
import { stoff, type StoffId } from '@/lib/lernwelt/labor';
import { GHS_PFADE } from '../ghs';

const V2 = (x: number, y: number) => new THREE.Vector2(x, y);
export const std = (farbe: string, rau = 0.5, metall = 0) => new THREE.MeshStandardMaterial({ color: farbe, roughness: rau, metalness: metall });
export const METALLGRAU = () => std('#c3cace', 0.28, 0.9);
/** Glas: durchsichtig mit kräftigen Reflexen. Echte Lichtbrechung wäre am Handy zu teuer. */
const glas = (deck = 0.2) => new THREE.MeshPhysicalMaterial({ color: '#e6f3f6', roughness: 0.04, metalness: 0, transparent: true, opacity: deck, clearcoat: 1, side: THREE.DoubleSide, depthWrite: false, envMapIntensity: 1.7 });
const fluessig = (farbe: string, deck = 0.78) => new THREE.MeshPhysicalMaterial({ color: farbe, roughness: 0.12, transparent: true, opacity: deck, depthWrite: false, clearcoat: 0.6 });

function netz(geo: THREE.BufferGeometry, mat: THREE.Material, x = 0, y = 0, z = 0, schatten = true) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.castShadow = schatten;
  m.receiveShadow = !(mat as THREE.MeshPhysicalMaterial).transparent;
  if ((mat as THREE.MeshPhysicalMaterial).transparent) { m.castShadow = false; m.renderOrder = 2; }
  return m;
}
export const zyl = (r1: number, r2: number, h: number, mat: THREE.Material, x = 0, y = 0, z = 0, n = 32) => netz(new THREE.CylinderGeometry(r1, r2, h, n), mat, x, y, z);
export const quader = (b: number, h: number, t: number, mat: THREE.Material, x = 0, y = 0, z = 0) => netz(new THREE.BoxGeometry(b, h, t), mat, x, y, z);
const dreh = (punkte: [number, number][], mat: THREE.Material, n = 40) => netz(new THREE.LatheGeometry(punkte.map(([x, y]) => V2(x, y)), n), mat);
export const rohr = (punkte: [number, number, number][], r: number, mat: THREE.Material) => netz(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(punkte.map((p) => new THREE.Vector3(...p))), 48, r, 12), mat);

/** Leinwand-Textur zum Beschriften */
export function tafel(b: number, h: number, malen: (c: CanvasRenderingContext2D) => void) {
  const cv = document.createElement('canvas');
  cv.width = b; cv.height = h;
  const c = cv.getContext('2d')!;
  malen(c);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return { t, neu: (f: (c: CanvasRenderingContext2D) => void) => { f(c); t.needsUpdate = true; } };
}
const SCHRIFT = '"DM Sans", Arial, sans-serif';

/* ---------- Raum ---------- */
export function raum() {
  const g = new THREE.Group();
  const kachel = tafel(256, 256, (c) => {
    c.fillStyle = '#eef1f1'; c.fillRect(0, 0, 256, 256);
    c.strokeStyle = '#c4cccf'; c.lineWidth = 5; c.strokeRect(0, 0, 256, 256);
    c.strokeStyle = '#ffffff'; c.lineWidth = 3; c.strokeRect(6, 6, 244, 244);
  }).t;
  kachel.wrapS = kachel.wrapT = THREE.RepeatWrapping;
  const wand = (farbe: string, h: number, y: number, rep: number) => {
    const t = kachel.clone();
    t.repeat.set(20, rep);
    return netz(new THREE.PlaneGeometry(32, h), new THREE.MeshStandardMaterial({ map: t, color: farbe, roughness: 0.32 }), 0, y, -3.1, false);
  };
  g.add(wand('#ffffff', 8, 5.6, 5), wand('#bcdbe3', 1.6, 0.8, 1));
  const platte = netz(new THREE.BoxGeometry(32, 0.3, 8.4), new THREE.MeshPhysicalMaterial({ color: '#2b3338', roughness: 0.24, clearcoat: 0.7, clearcoatRoughness: 0.18 }), 0, -0.15, 0.9, false);
  g.add(platte, quader(32, 0.05, 0.03, std('#8a989e', 0.3, 0.6), 0, 0.02, -3.06));
  g.add(quader(32, 5, 0.2, std('#dfe5e6', 0.6), 0, -2.8, 4.9));
  // Regal mit Flaschen
  g.add(quader(32, 0.14, 1.1, std('#f7f8f8', 0.4), 0, 5.35, -2.5));
  const leiste = tafel(1024, 64, (c) => { c.fillStyle = '#16323d'; c.fillRect(0, 0, 1024, 64); c.fillStyle = '#fff'; c.font = `700 34px ${SCHRIFT}`; c.textAlign = 'center'; c.letterSpacing = '10px'; c.fillText('REAGENZIEN', 512, 44); });
  g.add(netz(new THREE.PlaneGeometry(6.4, 0.4), new THREE.MeshBasicMaterial({ map: leiste.t }), 0, 5.17, -1.94, false), quader(32, 0.4, 0.04, std('#16323d', 0.5), 0, 5.17, -1.97));
  const farben = ['#d9a441', '#4aa8dc', '#e9eef0', '#b86a3a', '#7fb069', '#e9eef0', '#d8c15a', '#8a6bb8'];
  for (let i = 0; i < 15; i++) {
    const braun = i % 3 === 1, r = 0.3 + (i % 4) * 0.03, f = new THREE.Group();
    f.add(dreh([[0, 0], [r, 0], [r, 0.75], [r * 0.4, 1], [r * 0.4, 1.18]], braun ? std('#8a4f1d', 0.2) : std(farben[i % 8], 0.25), 20), zyl(r * 0.5, r * 0.5, 0.16, std(i % 2 ? '#2f6f84' : '#d9dfe1', 0.5), 0, 1.24, 0, 16));
    f.position.set(-7.3 + i * 1.05, 5.42, -2.45);
    g.add(f);
  }
  // Periodensystem
  const pse = tafel(720, 420, (c) => {
    c.fillStyle = '#fbfbfa'; c.fillRect(0, 0, 720, 420); c.fillStyle = '#16323d'; c.font = `700 26px ${SCHRIFT}`; c.fillText('Periodensystem', 24, 38);
    const reihe = [[0, 17], [0, 1, 12, 13, 14, 15, 16, 17], [0, 1, 12, 13, 14, 15, 16, 17], ...Array(4).fill([...Array(18).keys()])];
    reihe.forEach((sp: number[], z) => sp.forEach((s) => { c.fillStyle = s < 2 ? '#f0b9ae' : s < 12 ? '#bcdbe3' : s < 17 ? '#f3dca4' : '#d5c8ea'; c.fillRect(24 + s * 37.5, 58 + z * 40, 34, 36); }));
    for (let z = 0; z < 2; z++) for (let s = 0; s < 15; s++) { c.fillStyle = '#d3e6cf'; c.fillRect(136 + s * 37.5, 344 + z * 36, 34, 32); }
  });
  const plakat = netz(new THREE.PlaneGeometry(3.3, 1.92), new THREE.MeshStandardMaterial({ map: pse.t, roughness: 0.8 }), 4.9, 3.25, -3.05, false);
  plakat.rotation.z = -0.02;
  g.add(plakat);
  const schild = tafel(720, 200, (c) => { c.clearRect(0, 0, 720, 200); c.fillStyle = '#2f6f84'; c.font = `700 92px ${SCHRIFT}`; c.fillText('LearnSum', 10, 95); c.fillStyle = '#c98a24'; c.font = `600 50px ${SCHRIFT}`; c.letterSpacing = '14px'; c.fillText('LABOR', 14, 165); });
  g.add(netz(new THREE.PlaneGeometry(2.9, 0.8), new THREE.MeshBasicMaterial({ map: schild.t, transparent: true }), -4.6, 3.5, -3.05, false));
  return g;
}

/* ---------- Flaschen ---------- */
function etikett(id: StoffId) {
  const s = stoff(id);
  return tafel(512, 400, (c) => {
    c.fillStyle = '#fff'; c.fillRect(0, 0, 512, 400);
    c.fillStyle = '#2f6f84'; c.fillRect(0, 0, 512, 26);
    c.fillStyle = '#16191b'; c.textAlign = 'center';
    let g = 88;
    do { c.font = `700 ${g}px ${SCHRIFT}`; g -= 4; } while (c.measureText(s.formel).width > 470);
    c.fillText(s.formel, 256, 122);
    g = 44;
    do { c.font = `500 ${g}px ${SCHRIFT}`; g -= 2; } while (c.measureText(s.name).width > 470);
    c.fillText(s.name, 256, 176);
    c.fillText(s.gehalt ?? '', 256, 222);
    s.ghs.forEach((k, i) => {
      c.save(); c.translate(256 + (i - (s.ghs.length - 1) / 2) * 150 - 70, 246); c.scale(1.4, 1.4);
      const raute = new Path2D('M50 4 96 50 50 96 4 50Z');
      c.fillStyle = '#fff'; c.fill(raute); c.strokeStyle = '#d3202a'; c.lineWidth = 8; c.stroke(raute); c.fillStyle = '#111';
      GHS_PFADE[k].forEach((d) => c.fill(new Path2D(d)));
      c.restore();
    });
  }).t;
}
/** Reagenzflasche. klein: Tropfflasche mit Pipettenkappe */
export function flasche(id: StoffId, { farbe = '#e9f2f4', braun = false, klein = false } = {}) {
  const g = new THREE.Group(), k = klein ? 0.68 : 1, r = 0.46 * k;
  const form: [number, number][] = [[0, 0.02], [r * 0.94, 0.02], [r, 0.08], [r, 0.92 * k], [r * 0.86, 1.08 * k], [r * 0.4, 1.2 * k], [r * 0.4, 1.42 * k]];
  g.add(dreh([[0, 0.05], [r * 0.93, 0.05], [r * 0.93, 0.86 * k], [0, 0.86 * k]], fluessig(farbe, 0.8)), dreh(form, braun ? Object.assign(glas(0.72), { color: new THREE.Color('#8a4a16') }) : glas(0.28)));
  if (klein) g.add(zyl(0.13, 0.15, 0.2, std('#20272b', 0.6), 0, 1.03), dreh([[0, 1.1], [0.09, 1.1], [0.11, 1.28], [0.06, 1.42], [0, 1.45]], std('#b7372c', 0.55), 20));
  else g.add(zyl(0.25, 0.25, 0.2, std('#2c4f8f', 0.45), 0, 1.48));
  const schild = netz(new THREE.CylinderGeometry(r * 1.015, r * 1.015, 0.62 * k, 28, 1, true, -0.95, 1.9), new THREE.MeshStandardMaterial({ map: etikett(id), roughness: 0.7 }), 0, 0.46 * k, 0, false);
  schild.renderOrder = 3;
  g.add(schild);
  return g;
}
export function spritzflasche() {
  const g = new THREE.Group(), weiss = std('#f1f3f3', 0.45);
  g.add(dreh([[0, 0], [0.42, 0], [0.45, 0.06], [0.45, 0.95], [0.3, 1.2], [0.2, 1.25]], weiss), zyl(0.21, 0.21, 0.2, std('#d9533b', 0.45), 0, 1.33));
  g.add(rohr([[0, 1.4, 0], [0.02, 1.7, 0], [0.2, 1.86, 0], [0.5, 1.72, 0]], 0.035, weiss));
  const t = tafel(256, 160, (c) => { c.fillStyle = '#fff'; c.fillRect(0, 0, 256, 160); c.fillStyle = '#c98a24'; c.fillRect(0, 0, 256, 12); c.fillStyle = '#16191b'; c.textAlign = 'center'; c.font = `700 58px ${SCHRIFT}`; c.fillText('H₂O', 128, 80); c.font = `500 28px ${SCHRIFT}`; c.fillText('destilliert', 128, 124); }).t;
  g.add(netz(new THREE.CylinderGeometry(0.457, 0.457, 0.5, 28, 1, true, -0.8, 1.6), new THREE.MeshStandardMaterial({ map: t, roughness: 0.7 }), 0, 0.5, 0, false));
  return g;
}

/* ---------- Gefäße mit Füllung ---------- */
export type Gefaess = THREE.Group & { stelle: (fuell: number, farbe: string, deck?: number) => void };
/** Gefäß aus einem Innenprofil: Die Flüssigkeit füllt es genau bis zur Höhe */
function gefaess(innen: [number, number][], aussen: [number, number][], hoehe: number) {
  const g = new THREE.Group() as Gefaess, mat = fluessig('#ffffff');
  const inhalt = netz(new THREE.BufferGeometry(), mat);
  const radius = (y: number) => { const i = innen.findIndex((p) => p[1] >= y); if (i <= 0) return innen[Math.max(0, i)][0]; const [a, b] = [innen[i - 1], innen[i]]; return a[0] + ((b[0] - a[0]) * (y - a[1])) / Math.max(1e-6, b[1] - a[1]); };
  let alt = -1;
  g.stelle = (fuell, farbe, deck = 0.72) => {
    mat.color.set(farbe); mat.opacity = deck;
    inhalt.visible = fuell > 0.004;
    if (Math.abs(fuell - alt) < 0.0015 || !inhalt.visible) return;
    alt = fuell;
    const y = Math.min(1, fuell) * hoehe;
    inhalt.geometry.dispose();
    inhalt.geometry = new THREE.LatheGeometry([V2(0, innen[0][1]), ...innen.filter((p) => p[1] < y).map((p) => V2(p[0], p[1])), V2(radius(y), y), V2(0, y)], 36);
  };
  g.stelle(0, '#ffffff');
  const huelle = dreh(aussen, glas());
  huelle.renderOrder = 4;
  g.add(inhalt, huelle);
  const [ro, yo] = aussen.at(-1)!;
  const rand = netz(new THREE.TorusGeometry(ro, 0.022, 10, 40), glas(0.6), 0, yo);
  rand.rotation.x = Math.PI / 2;
  g.add(rand);
  return g;
}
const skala = (g: THREE.Group, r: number, texte: [number, string][]) => {
  const t = tafel(256, 512, (c) => { c.clearRect(0, 0, 256, 512); c.fillStyle = '#fff'; c.strokeStyle = '#fff'; c.lineWidth = 6; c.font = `600 38px ${SCHRIFT}`; texte.forEach(([y, s]) => { const p = 512 - y * 512; c.beginPath(); c.moveTo(0, p); c.lineTo(50, p); c.stroke(); c.fillText(s, 62, p + 13); }); }).t;
  const m = netz(new THREE.CylinderGeometry(r, r, 1, 20, 1, true, 0.05, 1), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false }), 0, 0.5, 0, false);
  m.renderOrder = 5;
  g.add(m);
  return m;
};
export function kolben() {
  return gefaess([[0.66, 0.05], [0.7, 0.12], [0.2, 1.2], [0.2, 1.6]], [[0, 0.02], [0.68, 0.02], [0.74, 0.1], [0.72, 0.18], [0.23, 1.22], [0.23, 1.62], [0.27, 1.66]], 1.55);
}
export function becher(r = 0.62, h = 1.45) {
  const g = gefaess([[r - 0.05, 0.05], [r - 0.03, 0.12], [r - 0.03, h]], [[0, 0.02], [r - 0.06, 0.02], [r, 0.1], [r, h - 0.06], [r + 0.05, h]], h);
  skala(g, r + 0.005, [[0.3, '50'], [0.55, '100'], [0.8, '150']]).scale.y = h * 0.9;
  return g;
}
export function reagenzglas() {
  const kugel = (r: number, y: number): [number, number][] => Array.from({ length: 7 }, (_, i) => [Math.max(0.001, r * Math.sin((i / 6) * Math.PI / 2)), y - r * Math.cos((i / 6) * Math.PI / 2)]);
  return gefaess([...kugel(0.135, 0.17), [0.135, 1.6]], [...kugel(0.165, 0.17), [0.165, 1.62], [0.19, 1.66]], 1.6);
}

/* ---------- Geräte ---------- */
export function stativ(h = 4.9) {
  const g = new THREE.Group();
  g.add(quader(1.5, 0.1, 1.05, std('#4b555a', 0.45, 0.4), 0, 0.05, 0), zyl(0.05, 0.05, h, METALLGRAU(), 0, h / 2, -0.32));
  return g;
}
const SKALA_L = 2.9; // Länge der 25-ml-Skala
export type Buerette = THREE.Group & { stelle: (ml: number, hahn: number, blase: boolean, trichter: boolean, farbe?: string) => void; spitze: number };
/** Bürette, Ursprung an der Spitze unten. ml = abgelesener Stand (0 oben, 25 unten), negativ = über der Nullmarke, >25 leer */
export function buerette() {
  const g = new THREE.Group() as Buerette, R = 0.105, U = 0.62;
  const inhalt = zyl(R * 0.8, R * 0.8, 1, fluessig('#a9d8ea', 0.75), 0, 0, 0, 20);
  const huelle = netz(new THREE.CylinderGeometry(R, R, SKALA_L + 0.55, 24, 1, true), glas(0.26), 0, U + (SKALA_L + 0.55) / 2);
  huelle.renderOrder = 4;
  const t = tafel(128, 2048, (c) => {
    c.clearRect(0, 0, 128, 2048); c.strokeStyle = '#1c3a46'; c.fillStyle = '#1c3a46'; c.font = `700 44px ${SCHRIFT}`;
    for (let i = 0; i <= 50; i++) { const y = 24 + i * 40; c.lineWidth = i % 10 ? 4 : 7; c.beginPath(); c.moveTo(0, y); c.lineTo(i % 2 ? 26 : 44, y); c.stroke(); if (i % 10 === 0) c.fillText(String(i / 2), 54, y + 16); }
  }).t;
  const strich = netz(new THREE.CylinderGeometry(R * 1.02, R * 1.02, SKALA_L * (2048 / 2000), 20, 1, true, -0.7, 1.5), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false }), 0, U + 0.12 + SKALA_L / 2, 0, false);
  strich.renderOrder = 6;
  const block = quader(0.24, 0.24, 0.24, std('#e9eef0', 0.4), 0, 0.5);
  const hahn = new THREE.Group();
  hahn.add(quader(0.09, 0.42, 0.08, std('#2f6f84', 0.4), 0, 0, 0.2), zyl(0.07, 0.07, 0.3, std('#2f6f84', 0.4), 0, 0, 0.1).rotateX(Math.PI / 2));
  hahn.position.y = 0.5;
  const spitze = netz(new THREE.CylinderGeometry(0.07, 0.022, 0.4, 16), glas(0.5), 0, 0.2);
  const luft = netz(new THREE.SphereGeometry(0.05, 14, 10), std('#ffffff', 0.1), 0, 0.27);
  const trichter = new THREE.Group();
  trichter.add(dreh([[0.05, -0.3], [0.05, 0], [0.42, 0.42]], glas(0.45)));
  trichter.position.y = U + SKALA_L + 0.6;
  g.add(inhalt, huelle, strich, block, hahn, spitze, luft, trichter);
  g.spitze = 0;
  g.stelle = (ml, auf, blase, tr, farbe = '#a9d8ea') => {
    const h = Math.max(0.001, (ml > 25 ? 0 : 0.12 + SKALA_L * (1 - ml / 25)));
    inhalt.scale.y = h; inhalt.position.y = U + h / 2; inhalt.visible = h > 0.01;
    (inhalt.material as THREE.MeshPhysicalMaterial).color.set(farbe);
    hahn.rotation.z = auf ? Math.PI / 2 : 0;
    luft.visible = blase; trichter.visible = tr;
  };
  return g;
}
export function klemme(l = 0.32) {
  const g = new THREE.Group();
  g.add(quader(0.16, 0.2, 0.2, std('#5a666c', 0.4, 0.6), 0, 0, -l), zyl(0.035, 0.035, l, METALLGRAU(), 0, 0, -l / 2).rotateX(Math.PI / 2));
  const ring = netz(new THREE.TorusGeometry(0.125, 0.03, 10, 24), std('#5a666c', 0.4, 0.6));
  ring.rotation.x = Math.PI / 2;
  g.add(ring);
  return g;
}
/** Gerät mit Digitalanzeige */
export type Messgeraet = THREE.Group & { zeige: (gross: string, klein: string) => void };
export function messgeraet(farbe = '#2f6f84') {
  const g = new THREE.Group() as Messgeraet;
  const anzeige = tafel(512, 256, () => {});
  let alt = '';
  g.zeige = (gross, klein) => {
    if (alt === gross + klein) return;
    alt = gross + klein;
    anzeige.neu((c) => { c.fillStyle = '#cfe0c8'; c.fillRect(0, 0, 512, 256); c.fillStyle = '#1a241c'; c.textAlign = 'center'; c.font = `700 118px ui-monospace, Menlo, monospace`; c.fillText(gross, 256, 140); c.font = `600 44px ${SCHRIFT}`; c.fillText(klein, 256, 214); });
  };
  g.zeige('– –', '');
  const kasten = new THREE.Group();
  kasten.add(quader(1.45, 1.2, 0.3, std(farbe, 0.5)), quader(1.25, 0.72, 0.02, std('#12181b', 0.4), 0, 0.14, 0.15), netz(new THREE.PlaneGeometry(1.14, 0.6), new THREE.MeshBasicMaterial({ map: anzeige.t }), 0, 0.14, 0.17, false), zyl(0.1, 0.1, 0.08, std('#e9eef0', 0.4), 0, -0.4, 0.17).rotateX(Math.PI / 2));
  kasten.rotation.x = -0.2; kasten.position.y = 0.64;
  g.add(kasten);
  return g;
}
export function ruehrer() {
  const g = new THREE.Group();
  g.add(quader(1.7, 0.36, 1.4, std('#eef1f2', 0.45), 0, 0.18), zyl(0.72, 0.72, 0.03, std('#ffffff', 0.35), 0, 0.375), zyl(0.1, 0.1, 0.09, std('#2f6f84', 0.4), 0.5, 0.18, 0.72).rotateX(Math.PI / 2));
  const lampe = netz(new THREE.SphereGeometry(0.045, 12, 10), new THREE.MeshStandardMaterial({ color: '#3b4348', emissive: '#4cc46a', emissiveIntensity: 0 }), -0.5, 0.18, 0.72, false);
  g.add(lampe);
  return Object.assign(g, { lampe: lampe.material as THREE.MeshStandardMaterial });
}
export const fisch = () => { const m = netz(new THREE.CapsuleGeometry(0.05, 0.32, 6, 12), std('#ffffff', 0.35), 0, 0.12); m.rotation.z = Math.PI / 2; const g = new THREE.Group(); g.add(m); return g; };
export function pipette() {
  const g = new THREE.Group();
  g.add(dreh([[0.012, 0], [0.03, 0.4], [0.03, 1.1], [0.12, 1.25], [0.12, 1.75], [0.03, 1.9], [0.03, 2.7]], glas(0.45), 20), netz(new THREE.SphereGeometry(0.2, 20, 16), std('#c0392b', 0.5), 0, 2.86));
  return g;
}
export function messzylinder() { const g = gefaess([[0.17, 0.12], [0.17, 1.5]], [[0.36, 0], [0.36, 0.06], [0.2, 0.1], [0.2, 1.5], [0.24, 1.55]], 1.5); g.stelle(0, '#fff'); return g; }
export function glasstaender(n: number, abstand: number) {
  const g = new THREE.Group(), holz = std('#c89b62', 0.7), b = n * abstand + 0.3;
  g.add(quader(b, 0.1, 0.7, holz, 0, 0.05), quader(b, 0.08, 0.14, holz, 0, 0.98, 0.24), quader(b, 0.08, 0.14, holz, 0, 0.98, -0.24), quader(0.1, 1, 0.62, holz, -b / 2, 0.5), quader(0.1, 1, 0.62, holz, b / 2, 0.5));
  return g;
}
export function blech(farbe: string) { const m = std(farbe, 0.32, 0.85); return Object.assign(quader(0.34, 1.75, 0.05, m), { metall: m }); }
export function saltbruecke() {
  const g = new THREE.Group();
  const bogen: [number, number, number][] = [[-1, -0.95, 0], [-1, 0, 0], [-0.86, 0.36, 0], [-0.5, 0.5, 0], [0.5, 0.5, 0], [0.86, 0.36, 0], [1, 0, 0], [1, -0.95, 0]];
  const r = rohr(bogen, 0.11, glas(0.35)); r.renderOrder = 5;
  g.add(rohr(bogen, 0.08, fluessig('#f4f6f2', 0.75)), r, zyl(0.1, 0.1, 0.1, std('#fff', 0.8), -1, -0.95), zyl(0.1, 0.1, 0.1, std('#fff', 0.8), 1, -0.95));
  return g;
}
export function motor() {
  const g = new THREE.Group(), rad = new THREE.Group();
  g.add(quader(0.7, 0.12, 0.5, std('#e9eef0', 0.5), 0, 0.06), zyl(0.05, 0.05, 0.6, METALLGRAU(), 0, 0.4), zyl(0.2, 0.2, 0.42, METALLGRAU(), 0, 0.8).rotateX(Math.PI / 2));
  [0, 1, 2].forEach((i) => { const f = quader(0.16, 0.5, 0.02, std('#d69a35', 0.5), 0, 0.3); const a = new THREE.Group(); a.add(f); a.rotation.z = (i * 2 * Math.PI) / 3; rad.add(a); });
  rad.position.set(0, 0.8, 0.26);
  g.add(rad);
  return Object.assign(g, { rad });
}
export function kalorimeter() {
  const g = new THREE.Group(), schaum = std('#f7f7f4', 0.85);
  // vorne aufgeschnitten, damit man hineinsieht
  g.add(netz(new THREE.LatheGeometry([V2(0, 0), V2(0.95, 0), V2(1.05, 1.9), V2(0.86, 1.9), V2(0.8, 0.18), V2(0, 0.18)], 48, 0.95, Math.PI * 2 - 1.9), Object.assign(schaum, { side: THREE.DoubleSide })));
  const innen = gefaess([[0.74, 0.22], [0.8, 1.8]], [[0, 0.2], [0.76, 0.2], [0.82, 1.82]], 1.8);
  const deckel = new THREE.Group();
  deckel.add(zyl(1.08, 1.08, 0.16, std('#f7f7f4', 0.85), 0, 0, 0, 48));
  g.add(innen, deckel);
  return Object.assign(g, { innen, deckel });
}
export function thermometer() {
  const g = new THREE.Group(), faden = zyl(0.02, 0.02, 1, std('#d3202a', 0.4), 0, 0, 0, 12);
  const h = netz(new THREE.CapsuleGeometry(0.055, 2.5, 6, 16), glas(0.4), 0, 1.35); h.renderOrder = 5;
  g.add(h, netz(new THREE.SphereGeometry(0.06, 14, 12), std('#d3202a', 0.4), 0, 0.1), faden);
  return Object.assign(g, { stelle: (grad: number) => { const l = 0.35 + ((grad - 10) / 30) * 1.9; faden.scale.y = l; faden.position.y = 0.1 + l / 2; } });
}
export const tropfen = (farbe = '#cfeaf4') => { const m = netz(new THREE.SphereGeometry(0.05, 14, 12), fluessig(farbe, 0.95)); m.scale.y = 1.35; m.renderOrder = 6; return m; };
export function strahl() { const m = zyl(0.022, 0.022, 1, fluessig('#bfe4f1', 0.85), 0, 0, 0, 10); return Object.assign(m, { von: (o: number, u: number) => { m.scale.y = Math.max(0.01, o - u); m.position.y = (o + u) / 2; } }); }
/** Viele kleine Punkte: Bläschen oder Niederschlag */
export function punkte(n: number, r: number, mat: THREE.Material) { const m = new THREE.InstancedMesh(new THREE.SphereGeometry(r, 8, 6), mat, n); m.frustumCulled = false; m.renderOrder = 3; return m; }

/* ---------- Sumi ---------- */
export type Sumi3D = THREE.Group & { leben: (t: number, blick: THREE.Vector3 | null, jubel: number) => void };
export function sumi() {
  const g = new THREE.Group() as Sumi3D, k = new THREE.Group(), S = 0.034;
  const form = new SVGLoader().parse('<svg xmlns="http://www.w3.org/2000/svg"><path d="M5 5Q24 6 44 4L46 17H43Q41 10 34 10H16L30 26 13 43H36Q43 43 46 34H49L46 49H4V46L22 28 5 8Z"/></svg>').paths[0].toShapes()[0];
  const koerper = netz(new THREE.ExtrudeGeometry(form, { depth: 9, bevelEnabled: true, bevelSize: 1.1, bevelThickness: 1.4, bevelSegments: 4, curveSegments: 14 }), std('#4f95aa', 0.38));
  koerper.scale.set(S, -S, S); koerper.position.set(-26 * S, 50.2 * S, -4.5 * S);
  k.add(koerper);
  const pupillen: THREE.Object3D[] = [], y = (50.2 - 16) * S;
  [-6.3, 6.3].forEach((x) => {
    const auge = new THREE.Group();
    auge.position.set((x + 1) * S, y, 5.5 * S);
    auge.add(netz(new THREE.SphereGeometry(6 * S, 24, 18), std('#ffffff', 0.15)));
    const p = new THREE.Group();
    p.add(netz(new THREE.SphereGeometry(3 * S, 18, 14), std('#11354b', 0.1), 0, 0, 4 * S), netz(new THREE.SphereGeometry(0.9 * S, 10, 8), new THREE.MeshBasicMaterial({ color: '#fff' }), -1 * S, 1.3 * S, 6.5 * S));
    auge.add(p); pupillen.push(p);
    // Schutzbrille
    const rand = netz(new THREE.TorusGeometry(7.4 * S, 0.95 * S, 12, 32), std('#d69a35', 0.35), 0, 0, 4.5 * S);
    const scheibe = netz(new THREE.CircleGeometry(7.2 * S, 28), glas(0.16), 0, 0, 7.4 * S); scheibe.renderOrder = 6;
    auge.add(rand, scheibe);
    k.add(auge);
  });
  k.add(quader(5 * S, 2.6 * S, 3 * S, std('#33464e', 0.6), -14.5 * S, y, 6 * S), quader(5 * S, 2.6 * S, 3 * S, std('#33464e', 0.6), 16.5 * S, y, 6 * S));
  g.add(k);
  g.leben = (t, blick, jubel) => {
    k.scale.y = 1 + Math.sin(t * 2.2) * 0.012;
    k.position.y = jubel > 0 ? Math.abs(Math.sin(jubel * 9)) * 0.45 : 0;
    k.rotation.z = Math.sin(t * 1.1) * 0.02;
    const lid = t % 4.3 < 0.13 ? 0.1 : 1;
    pupillen.forEach((p) => {
      p.scale.y = lid;
      if (!blick) return;
      const v = p.parent!.worldToLocal(blick.clone()).normalize();
      p.rotation.y += (THREE.MathUtils.clamp(Math.atan2(v.x, Math.max(0.15, v.z)), -0.6, 0.6) - p.rotation.y) * 0.08;
      p.rotation.x += (THREE.MathUtils.clamp(-v.y, -0.5, 0.5) - p.rotation.x) * 0.08;
    });
  };
  return g;
}
