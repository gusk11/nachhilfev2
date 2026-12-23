import type { Linie } from '@/app/components/lernpfad/Graph';
import { GOLD } from '@/app/components/lernpfad/Graph';

/** numerische Ableitung (zum Zeichnen, nicht zum Prüfen) */
export const abl = (f: (x: number) => number, h = 1e-4) => (x: number) => (f(x + h) - f(x - h)) / (2 * h);

/** Tangente an f bei x0 als Linie über den Bereich [a, b] */
export function tangente(f: (x: number) => number, x0: number, a: number, b: number, farbe = GOLD): Linie {
  const m = abl(f)(x0);
  const y0 = f(x0);
  return { x1: a, y1: y0 + m * (a - x0), x2: b, y2: y0 + m * (b - x0), farbe };
}

/** Zahl für Formeln: deutsches Komma, höchstens n Nachkommastellen */
export const z = (v: number, n = 2) => {
  const r = +v.toFixed(n);
  return (Object.is(r, -0) ? 0 : r).toString().replace('.', '{,}');
};
/** Vorzeichen-sicher: „+ 3“ bzw. „- 3“ */
export const pm = (v: number, n = 2) => (v < 0 ? `- ${z(-v, n)}` : `+ ${z(v, n)}`);
/** nah genug */
export const nah = (a: number, b: number, t = 0.051) => Math.abs(a - b) <= t;

/** Teil eines Graphen nur dort zeichnen, wo bed(x) gilt (sonst NaN) */
export const nurWo = (f: (x: number) => number, bed: (x: number) => boolean) => (x: number) => (bed(x) ? f(x) : NaN);
