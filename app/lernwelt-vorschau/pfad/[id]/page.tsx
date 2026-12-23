import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { pfadDef, pfadeFuer } from '@/lib/lernwelt/themen';
import { Vorschau } from './Vorschau';

// Öffentliche Vorschau eines Pfads der Lernwelt: ohne Anmeldung, ohne Datenbank, Fortschritt nur im Browser.
export const metadata: Metadata = { title: 'LearnSum · Vorschau', robots: { index: false, follow: false } };

export default async function Seite({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const p = pfadDef(id);
  if (!p) notFound();
  return <Vorschau id={p.id} titel={p.titel} stufe={p.stufe} fach={p.fach} item={pfadeFuer(p.fach, 'LK').find((x) => x.id === id)?.item ?? null} />;
}
