/** Vorname für Sumis persönliche Ansprache: erstes Wort des Namens, sonst leer. */
export const vorname = (name?: string | null) => (name ?? '').trim().split(/\s+/)[0] ?? '';
/** ", Tilman" zum Anhängen an eine Anrede ("Super, Tilman!"); ohne Namen leer. */
export const an = (vn: string) => (vn ? `, ${vn}` : '');
