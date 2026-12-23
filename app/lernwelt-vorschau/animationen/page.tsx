'use client';

import { useSearchParams } from 'next/navigation';
import { Suspense, useState } from 'react';
import { SpiegelungPunkt } from '@/app/components/animation/szenen/vektoren';
import { GaltonBrett } from '@/app/components/animation/szenen/stochastik';
import { ANIMATIONEN } from '@/app/components/animation/register';

// Werkstatt für Animationen (nicht verlinkt). ?nur=<id> zeigt eine einzelne Animation (für Aufnahmen).
const ALLE: Record<string, React.ReactNode> = {
  ...Object.fromEntries(Object.entries(ANIMATIONEN).map(([id, A]) => [id, A()])),
  // Stil-Varianten (nur Werkstatt)
  'spiegel-manim': <SpiegelungPunkt stil="manim" />,
  'spiegel-tiefe': <SpiegelungPunkt stil="tiefe" />,
  'galton-konfetti': <GaltonBrett variante="konfetti" />,
  'galton-ruhig': <GaltonBrett variante="ruhig" />,
};

// Worüber wir gerade sprechen: wird einzeln nacheinander gezeigt. ?alle zeigt die ganze Sammlung.
const AKTUELL: [id: string, name: string][] = [['galvanische-zelle', 'Galvanische Zelle'], ['hauptsatz', 'Hauptsatz'], ['titration', 'Titration'], ['ph-zehn', 'pH-Schritt'], ['ionenbindung', 'Ionenbindung'], ['pythagoras', 'Pythagoras']];

function Inhalt() {
  const suche = useSearchParams();
  const nur = suche.get('nur');
  const alle = suche.has('alle');
  const [wahl, setWahl] = useState(AKTUELL[0][0]);
  const liste = Object.entries(ALLE).filter(([id]) => (nur ? id === nur : alle || id === wahl));
  return (
    <main className="max-w-[420px] mx-auto p-4 flex flex-col gap-5">
      {!nur && <h1 className="text-2xl" style={{ fontFamily: 'var(--f-head)' }}>Animations-Werkstatt</h1>}
      {!nur && !alle && (
        <nav className="flex flex-wrap gap-2" aria-label="Aktuelle Animationen">
          {AKTUELL.map(([id, name], i) => (
            <button key={id} onClick={() => setWahl(id)} aria-pressed={id === wahl} className={`h-11 px-3.5 rounded-xl text-sm font-medium ${id === wahl ? 'bg-[#2f6f84] text-[#fff]' : 'bg-[#eef5f7]'}`}>
              {i + 1}. {name}
            </button>
          ))}
        </nav>
      )}
      {liste.map(([id, el]) => (
        <section key={id} id={id}>
          {alle && !nur && <div className="text-xs text-[var(--muted)] mb-1">{id}</div>}
          {el}
        </section>
      ))}
    </main>
  );
}

export default function Seite() {
  return (
    <Suspense>
      <Inhalt />
    </Suspense>
  );
}
