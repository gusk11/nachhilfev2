'use client';

// Letzter vollständiger LearnSum-Feed pro Schüler im Browser. So erscheinen die Karten sofort,
// der frische Stand kommt im Hintergrund nach. Bewertungen rechnet der Server selbst aus,
// ein älterer Zwischenstand kann also nichts überschreiben.
const KEY = (id: string | number) => `ls-feed-${id}`;
const MAX_ALTER = 7 * 24 * 3600 * 1000;

export function feedAusCache<T>(id: string | number): T | null {
  try {
    const c = JSON.parse(localStorage.getItem(KEY(id)) ?? 'null') as { t: number; j: T } | null;
    if (!c || Date.now() - c.t > MAX_ALTER) return null;
    return c.j;
  } catch {
    return null;
  }
}

export function feedMerken(id: string | number, j: unknown) {
  try {
    localStorage.setItem(KEY(id), JSON.stringify({ t: Date.now(), j }));
  } catch {}
}

export function feedVergessen(id: string | number) {
  try {
    localStorage.removeItem(KEY(id));
  } catch {}
}
