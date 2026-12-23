'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { MascotSay } from '@/app/components/Mascot';
import { AufgabeLoesen } from '@/app/components/lernwelt/AufgabeLoesen';
import { Werbung } from '@/app/components/lernwelt/Teile';
import { Lernzeit } from '@/app/components/lernwelt/Lernzeit';
import { uebung } from '@/lib/lernwelt/uebungen';

export function AufgabeAnsicht({ id, naechste }: { id: string; naechste?: { id: string; titel: string } }) {
  const u = uebung(id);
  const router = useRouter();
  const [bew, setBew] = useState<number | null>(null);
  const [fehler, setFehler] = useState(false);
  const [gespeichert, setGespeichert] = useState(false);

  if (!u)
    return (
      <MascotSay expression="unsure" size={48}>
        Diese Aufgabe gibt es nicht (mehr). <Link href="/abi/ueben" className="underline">Zum Katalog</Link>
      </MascotSay>
    );

  // Gespeichert wird wie bisher 0 nicht, 1 teilweise, 2 gelöst
  async function speichern(anteil: number) {
    const b = anteil >= 0.8 ? 2 : anteil >= 0.4 ? 1 : 0;
    setBew(b);
    setGespeichert(false);
    const r = await fetch('/api/abi/aufgabe', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ id, bewertung: b }) }).catch(() => null);
    setFehler(!r?.ok);
    setGespeichert(!!r?.ok);
  }

  return (
    <>
      <Lernzeit />
      <Link href="/abi/ueben" className="text-sm text-[var(--muted)]">
        ← Übungskatalog
      </Link>
      <AufgabeLoesen u={u} onScore={speichern} onZurueck={() => router.push('/abi/ueben')} naechste={naechste && { titel: naechste.titel, los: () => router.push(`/abi/ueben/${naechste.id}`), auto: gespeichert && bew === 2 }} />
      {fehler && <p role="alert" className="text-sm text-[#b23a2a] text-center">Dein Ergebnis konnte nicht gespeichert werden. Prüf deine Verbindung und löse die Aufgabe später noch einmal.</p>}
      {bew === 0 || bew === 1 ? (
        <Werbung klein text={<><b>Das hakt noch?</b> Genau solche Aufgaben gehen wir in der Nachhilfe Schritt für Schritt durch.</>} />
      ) : null}
    </>
  );
}
