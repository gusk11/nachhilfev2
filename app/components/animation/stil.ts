// Ein Stil für alle Animationen. Vorbild: 3Blue1Brown (manim): dunkler Grund, blaues Gitter,
// leuchtende Grundfarben mit fester Bedeutung, Beschriftung in LaTeX-Schrift.
export type AnimStil = 'manim' | 'hell';
// Entscheidung Gustav: heller Grund, aber Farben und weiche Bewegung von 3Blue1Brown
export const STIL: AnimStil = 'hell';

export type Farben = { grund: string; text: string; leise: string; gitter: string; achse: string; halo: string; blau: string; gelb: string; gruen: string; rot: string; lila: string; blauHell: string; gelbHell: string };

export const FARBEN2D: Record<AnimStil, Farben> = {
  // Bedeutung: blau = Gegebenes, gelb = Bewegtes, gruen = Vektoren/Steigung, rot = negativ/Fehler, lila = Ergebnis
  manim: { grund: '#0f1115', text: '#ece9e2', leise: '#8b96a3', gitter: '#1f4b5a', achse: '#ece9e2', halo: '#0f1115', blau: '#58C4DD', gelb: '#F7D96F', gruen: '#83C167', rot: '#FC6255', lila: '#C59CF5', blauHell: '#1c4654', gelbHell: '#5c5230' },
  // manim-Farben, für hellen Grund leicht abgedunkelt (BLUE_D, GOLD, GREEN_D, RED_D, PURPLE)
  hell: { grund: '#ffffff', text: '#1b1d21', leise: '#8a8c90', gitter: '#e8e7e3', achse: '#1b1d21', halo: '#ffffff', blau: '#1F9CC0', gelb: '#E39B1B', gruen: '#5E9E45', rot: '#E0533F', lila: '#8E5FC0', blauHell: '#bfe5f0', gelbHell: '#f7deb0' },
};
export const farben = (s: AnimStil = STIL) => FARBEN2D[s];
