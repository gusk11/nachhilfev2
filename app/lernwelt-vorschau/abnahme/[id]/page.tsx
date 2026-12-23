import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { pfadDef } from '@/lib/lernwelt/themen';
import { Abnahme } from './Abnahme';

// Abnahme eines Pfads: alle Animationen und Bilder auf einer Seite, ohne Anmeldung (nicht verlinkt).
export const metadata: Metadata = { title: 'LearnSum · Abnahme', robots: { index: false, follow: false } };

export default async function Seite({ params }: { params: Promise<{ id: string }> }) {
  const p = pfadDef((await params).id);
  if (!p) notFound();
  return <Abnahme id={p.id} titel={p.titel} />;
}
