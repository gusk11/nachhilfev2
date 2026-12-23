import type { Metadata } from 'next';
import { Vergleich } from './Vergleich';

// Alte und neue Fassung eines Pfads nebeneinander, zum Entscheiden. Kommt weg, sobald eine Fassung gewählt ist.
export const metadata: Metadata = { title: 'LearnSum · Vergleich', robots: { index: false, follow: false } };

export default function Seite() {
  return <Vergleich />;
}
