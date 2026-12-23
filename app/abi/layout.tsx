import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

export const metadata: Metadata = {
  title: 'LearnSum Abi – Mathe und Chemie fürs Abi in Sachsen',
  description: 'Kostenlos lernen fürs Abi in Sachsen: Lernpfade, Abi-Aufgaben und Karteikarten in Mathe und Chemie, mit Sumi.',
};

export default function AbiLayout({ children }: { children: React.ReactNode }) {
  // Ohne eigene Datenbank (Vercel-Variable LERNWELT_POSTGRES_URL) ist die Lernwelt noch nicht freigeschaltet.
  if (!process.env.LERNWELT_POSTGRES_URL) notFound();
  return <div className="min-h-[100dvh] bg-[var(--bg,#f6f5f1)]">{children}</div>;
}
