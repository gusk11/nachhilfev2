// Koordinatensysteme (2D und 3D) als Excalidraw-Skelette für die Tafel.
// Ein Kästchen des Karo-Hintergrunds ist 20 px groß, eine Längeneinheit sind 2 Kästchen (40 px).
// 3D in Kavaliersperspektive wie in der Schule: x₁ schräg nach vorn (eine Einheit = Diagonale eines Kästchens).

type Sk = Record<string, unknown>;
const U = 40;
const INK = '#1e1e1e';
const base = { strokeColor: INK, roughness: 0, strokeStyle: 'solid', opacity: 100 };

const line = (x1: number, y1: number, x2: number, y2: number, w = 1): Sk => ({
  ...base, type: 'line', x: x1, y: y1, strokeWidth: w, points: [[0, 0], [x2 - x1, y2 - y1]],
});
const arrow = (x1: number, y1: number, x2: number, y2: number): Sk => ({
  ...base, type: 'arrow', x: x1, y: y1, strokeWidth: 2, startArrowhead: null, endArrowhead: 'triangle',
  points: [[0, 0], [x2 - x1, y2 - y1]],
});
// Text mittig um (x|y) setzen (Breite grob geschätzt)
const label = (t: string, x: number, y: number, size = 16): Sk => ({
  ...base, type: 'text', text: t, fontSize: size, fontFamily: 6,
  x: x - (t.length * size * 0.55) / 2, y: y - size * 0.62,
});
const nr = (n: number) => (n < 0 ? `−${-n}` : String(n));

/** 2D: x von −6 bis 6, y von −5 bis 5; (ox|oy) ist der Ursprung in Tafel-Koordinaten. */
export function axes2d(ox: number, oy: number): Sk[] {
  const out: Sk[] = [];
  const [x0, x1, y0, y1] = [-6, 6, -5, 5];
  out.push(arrow(ox + (x0 - 0.5) * U, oy, ox + (x1 + 0.7) * U, oy));
  out.push(arrow(ox, oy - (y0 - 0.5) * U, ox, oy - (y1 + 0.7) * U));
  for (let i = x0; i <= x1; i++) {
    if (!i) continue;
    out.push(line(ox + i * U, oy - 5, ox + i * U, oy + 5));
    out.push(label(nr(i), ox + i * U, oy + 18, 14));
  }
  for (let j = y0; j <= y1; j++) {
    if (!j) continue;
    out.push(line(ox - 5, oy - j * U, ox + 5, oy - j * U));
    out.push(label(nr(j), ox - 18, oy - j * U, 14));
  }
  out.push(label('0', ox - 12, oy + 16, 14));
  out.push(label('x', ox + (x1 + 0.7) * U - 4, oy + 20, 20));
  out.push(label('y', ox + 18, oy - (y1 + 0.7) * U + 6, 20));
  return out;
}

/** 3D: x₁ schräg nach vorn links, x₂ nach rechts, x₃ nach oben. */
export function axes3d(ox: number, oy: number): Sk[] {
  const out: Sk[] = [];
  const P = (a: number, b: number, c: number): [number, number] => [ox + b * U - a * (U / 2), oy - c * U + a * (U / 2)];
  const ax = (from: [number, number, number], to: [number, number, number]) => {
    const [ax1, ay1] = P(...from);
    const [ax2, ay2] = P(...to);
    return arrow(ax1, ay1, ax2, ay2);
  };
  out.push(ax([-2, 0, 0], [6.6, 0, 0]));
  out.push(ax([0, -2, 0], [0, 6.7, 0]));
  out.push(ax([0, 0, -1.5], [0, 0, 5.7]));
  // Striche und Zahlen
  for (let i = 1; i <= 6; i++) {
    const [x, y] = P(i, 0, 0);
    out.push(line(x - 5, y, x + 5, y));
    out.push(label(String(i), x - 16, y + 4, 14));
  }
  for (let i = 1; i <= 6; i++) {
    const [x, y] = P(0, i, 0);
    out.push(line(x, y - 5, x, y + 5));
    out.push(label(String(i), x, y + 18, 14));
  }
  for (let i = 1; i <= 5; i++) {
    const [x, y] = P(0, 0, i);
    out.push(line(x - 5, y, x + 5, y));
    out.push(label(String(i), x - 18, y, 14));
  }
  out.push(label('0', ox - 12, oy - 12, 14));
  const [l1x, l1y] = P(6.6, 0, 0);
  out.push(label('x₁', l1x - 18, l1y - 4, 20));
  const [l2x, l2y] = P(0, 6.7, 0);
  out.push(label('x₂', l2x + 2, l2y + 22, 20));
  const [l3x, l3y] = P(0, 0, 5.7);
  out.push(label('x₃', l3x + 22, l3y + 6, 20));
  return out;
}
