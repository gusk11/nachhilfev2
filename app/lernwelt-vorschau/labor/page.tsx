import type { Metadata } from 'next';
import { Labor } from '@/app/components/labor/Labor';

// Virtuelles Chemielabor zur Abiturvorbereitung (Entwurf, nirgends verlinkt)
export const metadata: Metadata = { title: 'LearnSum · Chemielabor', robots: { index: false, follow: false } };

export default function Seite() {
  return <Labor />;
}
