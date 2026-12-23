// Chemie-Rechnungen für Visualisierungen (25 °C, Kw = 1e-14).

const KW = 1e-14;

/**
 * pH bei der Titration einer einprotonigen Säure (Konzentration ca, Volumen va in mL)
 * mit Natronlauge (cb), nach Zugabe von vb mL. pKs = null: starke Säure.
 * Exakt über die Ladungsbilanz [H⁺] + [Na⁺] = [OH⁻] + [A⁻], gelöst durch Bisektion.
 */
export function phTitration(vb: number, { ca = 0.1, va = 10, cb = 0.1, pKs = null as number | null } = {}) {
  const V = va + vb;
  const cA = (ca * va) / V; // gesamte Säure (HA + A⁻)
  const cNa = (cb * vb) / V;
  const Ka = pKs === null ? Infinity : 10 ** -pKs;
  const bilanz = (h: number) => h + cNa - KW / h - (Ka === Infinity ? cA : (cA * Ka) / (Ka + h));
  let lo = 0, hi = 14; // pH-Bereich; bilanz fällt mit steigendem pH
  for (let i = 0; i < 60; i++) {
    const m = (lo + hi) / 2;
    if (bilanz(10 ** -m) > 0) lo = m;
    else hi = m;
  }
  return (lo + hi) / 2;
}

/** pH einer Base-Titration ist hier nicht nötig; Puffer über Henderson-Hasselbalch */
export const henderson = (pKs: number, base: number, saeure: number) => pKs + Math.log10(base / saeure);

/** Farbe des Universalindikators */
export function universal(ph: number) {
  const f = ['#d6312b', '#e4502c', '#ee7a2e', '#f4a233', '#f6c93a', '#e7d63c', '#b9d245', '#7cc152', '#3fa45c', '#2a8c7a', '#2e6fa6', '#3a56a8', '#4b3f9e', '#5b3592', '#5e2d7f'];
  const i = Math.max(0, Math.min(14, ph));
  return f[Math.round(i)];
}

/** Indikatorfarbe mit Umschlagbereich [von, bis] */
function mische(a: string, b: string, t: number) {
  const p = (c: string, k: number) => parseInt(c.slice(1 + 2 * k, 3 + 2 * k), 16);
  const x = Math.max(0, Math.min(1, t));
  return '#' + [0, 1, 2].map((k) => Math.round(p(a, k) + (p(b, k) - p(a, k)) * x).toString(16).padStart(2, '0')).join('');
}
export const INDIKATOREN = {
  methylorange: { name: 'Methylorange', von: 3.1, bis: 4.4, sauer: '#e0442e', basisch: '#f2c230' },
  bromthymolblau: { name: 'Bromthymolblau', von: 6.0, bis: 7.6, sauer: '#e9cf3a', basisch: '#2f63b8' },
  phenolphthalein: { name: 'Phenolphthalein', von: 8.2, bis: 10.0, sauer: '#eef4f6', basisch: '#d9459a' },
} as const;
export type Indikator = keyof typeof INDIKATOREN;
export function indikatorFarbe(ind: Indikator, ph: number) {
  const d = INDIKATOREN[ind];
  const x = (ph - d.von) / (d.bis - d.von);
  // Bromthymolblau ist im Umschlag grün: über eine grüne Mitte mischen
  if (ind === 'bromthymolblau') return x < 0.5 ? mische(d.sauer, '#5aa64a', x * 2) : mische('#5aa64a', d.basisch, x * 2 - 1);
  return mische(d.sauer, d.basisch, x);
}
