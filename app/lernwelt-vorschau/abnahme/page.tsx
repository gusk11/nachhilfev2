import type { Metadata } from 'next';
import { Uebersicht } from './Uebersicht';

// Übersicht aller Pfade zur Abnahme, ohne Anmeldung (nicht verlinkt).
export const metadata: Metadata = { title: 'LearnSum · Abnahme', robots: { index: false, follow: false } };

export default function Seite() {
  return <Uebersicht />;
}
