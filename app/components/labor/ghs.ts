import type { Ghs } from '@/lib/lernwelt/labor';

// Vereinfachte Zeichnungen der GHS-Symbole im Feld 100 × 100, für Etiketten in 3D und in der Oberfläche.
const kreis = (x: number, y: number, r: number) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
export const GHS_NAME: Record<Ghs, string> = { entzuendlich: 'Entzündbar', aetzend: 'Ätzend', reizend: 'Reizend', umwelt: 'Umweltgefährlich' };
export const GHS_PFADE: Record<Ghs, string[]> = {
  entzuendlich: ['M50 20c3 12 18 18 18 34 0 12-8 18-18 18s-18-6-18-17c0-7 4-12 7-17 1 5 3 7 5 8 0-9 2-18 6-26Z', 'M31 76h38v4H31z'],
  aetzend: ['M22 33l18-7 3 6-18 7z', 'M59 26l18 6-2 6-18-6z', 'M34 41q4 6 0 9-4-3 0-9Z', 'M66 41q4 6 0 9-4-3 0-9Z', 'M20 55h11l3 5 4-5h10v7H20zM20 68h28v4H20z', 'M53 60c5-6 13-8 25-8v6c-6 0-10 1-13 4h13v7H57c-4 0-6-5-4-9Z'],
  reizend: ['M44 22h12l-2.5 34h-7z', kreis(50, 67, 6)],
  umwelt: ['M18 72h64v4H18z', 'M34 70l2-20-10-11 3-2 8 8 1-17h4l1 19 8-9 2 3-9 11 1 18z', 'M52 63c5-7 13-8 20-3l8-4-2 7 2 6-8-3c-7 4-15 3-20-3Z'],
};
