'use client';

import { useSyncExternalStore } from 'react';

// Anmerkungen zur Abnahme. Sie liegen nur in diesem Browser und gehen über „Kopieren“ in den Chat.
export type Notiz = { ok?: boolean; text?: string };
export type Notizen = Record<string, Notiz>;

const EREIGNIS = 'abnahme-notizen';
const name = (pfad: string) => `abnahme:${pfad}`;
const roh = (pfad: string) => { try { return localStorage.getItem(name(pfad)) ?? '{}'; } catch { return '{}'; } };
const lesen = (s: string): Notizen => { try { return JSON.parse(s) as Notizen; } catch { return {}; } };

const abo = (f: () => void) => {
  window.addEventListener(EREIGNIS, f);
  window.addEventListener('storage', f);
  return () => { window.removeEventListener(EREIGNIS, f); window.removeEventListener('storage', f); };
};

export const useNotizen = (pfad: string) => lesen(useSyncExternalStore(abo, () => roh(pfad), () => '{}'));

/** false, wenn der Browser nichts speichern lässt */
export function setzeNotiz(pfad: string, key: string, n: Notiz) {
  try {
    localStorage.setItem(name(pfad), JSON.stringify({ ...lesen(roh(pfad)), [key]: n }));
    window.dispatchEvent(new Event(EREIGNIS));
    return true;
  } catch { return false; }
}
