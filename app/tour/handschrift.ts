// Einstrich-Glyphen für Tafel-Handschrift (Grundlinie y = 0, x-Höhe −10). Wie im LearnSum-Film.
const G: Record<string, [number, string]> = {
  W: [15, 'M0 -18 L3.6 0 L7.2 -12 L10.8 0 L14.4 -18'],
  a: [10, 'M8 -6 C8 -10.5 1 -11 0.5 -5 C0 0.5 7 1 8 -4 M8 -10 L8.4 0'],
  s: [8.5, 'M7 -8.6 C5.5 -10.8 0.8 -10.3 1 -7.3 C1.3 -4.6 7.4 -5.6 7.4 -2.6 C7.4 0.6 2 1.1 0 -1.6'],
  e: [9.5, 'M0.6 -5 L8 -5 C8.2 -9.2 5 -10.8 3.2 -10.2 C0 -9.2 -0.6 -3 2 -1 C4.2 0.8 6.6 0 8 -2'],
  r: [7.5, 'M0.6 -10 L0.6 0 M0.6 -6 C1.6 -9 4 -10.6 6.6 -9.6'],
  d: [10, 'M8 -6 C8 -10.5 1 -11 0.5 -5 C0 0.5 7 1 8 -4 M8 -18 L8.4 0'],
  t: [7, 'M2.6 -16 L2.6 -2.2 C2.6 0.2 4.6 0.5 6 -0.6 M0 -10 L5.6 -10'],
  '?': [10, 'M0.6 -14 C1 -19.4 9.2 -19.2 8.6 -13.2 C8.2 -10 4.6 -9.6 4.6 -5.4 M4.6 -1.2 L4.7 -0.4'],
  b: [10, 'M0.6 -18 L0.6 0 M0.6 -5 C0.6 -11 8.4 -11.5 8.6 -5 C8.6 1 1.2 1.2 0.6 -4'],
  c: [8.5, 'M7.6 -8.4 C6 -10.8 0.6 -10.6 0.4 -5 C0.4 0.6 6 0.8 7.8 -1.8'],
  h: [9, 'M0.6 -18 L0.6 0 M0.6 -6 C1.6 -10.4 7.6 -11 7.6 -5 L7.6 0'],
  i: [3.6, 'M1.6 -10 L1.6 0 M1.6 -14.4 L1.7 -13.6'],
  l: [4, 'M1.6 -18 L1.6 -2 C1.6 0 2.8 0.4 3.6 -0.4'],
  P: [10, 'M0.6 0 L0.6 -18 L5 -18 C10 -18 10 -9 5 -9 L0.6 -9'],
  ' ': [5, ''],
};

/** Strichpfade eines Textes mit x-Versatz je Glyphe */
export function strokes(text: string, gap = 2.2) {
  const out: { d: string; ox: number }[] = [];
  let ox = 0;
  for (const ch of text) {
    const [w, d] = G[ch] ?? G[' '];
    if (d) for (const part of d.split(/(?=M)/)) out.push({ d: part, ox });
    ox += w + gap;
  }
  return { list: out, width: ox };
}
