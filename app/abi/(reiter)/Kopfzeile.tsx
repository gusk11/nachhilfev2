'use client';

import { usePathname } from 'next/navigation';
import { Kopf } from '@/app/components/lernwelt/Teile';

const TITEL: Record<string, string> = { heute: 'LearnSum Abi', pfade: 'Pfade', ueben: 'Übungskatalog', karten: 'Karten', stand: 'Wo stehst du?', freunde: 'Freunde' };

export function Kopfzeile({ sums, kuerzel }: { sums: number; kuerzel: string }) {
  const teil = usePathname().split('/')[2] ?? '';
  return <Kopf titel={TITEL[teil] ?? 'LearnSum Abi'} sums={sums} kuerzel={kuerzel} />;
}
