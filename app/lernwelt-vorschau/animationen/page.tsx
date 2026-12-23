'use client';

import { useSearchParams } from 'next/navigation';
import { Suspense } from 'react';
import { Durchstosspunkt, Schnittgerade, SpiegelungPunkt, Spurpunkte } from '@/app/components/animation/szenen/vektoren';
import { Gleichgewicht } from '@/app/components/animation/szenen/chemie';
import { BinomialSigma, GaltonBrett, GrosseZahlen } from '@/app/components/animation/szenen/stochastik';
import { AbleitungEntsteht, Integralfunktion, RiemannSummen, SekanteTangente } from '@/app/components/animation/szenen/analysis';

// Werkstatt für Animationen (nicht verlinkt). ?nur=<id> zeigt eine einzelne Animation (für Aufnahmen).
const ALLE: Record<string, React.ReactNode> = {
  sekante: <SekanteTangente />,
  ableitung: <AbleitungEntsteht />,
  riemann: <RiemannSummen />,
  integralfunktion: <Integralfunktion />,
  spurpunkte: <Spurpunkte />,
  durchstoss: <Durchstosspunkt />,
  schnittgerade: <Schnittgerade />,
  'spiegel-b3': <SpiegelungPunkt stil="b3" />,
  'spiegel-manim': <SpiegelungPunkt stil="manim" />,
  'spiegel-buch': <SpiegelungPunkt stil="buch" />,
  'spiegel-tiefe': <SpiegelungPunkt stil="tiefe" />,
  'spiegel-neon': <SpiegelungPunkt stil="neon" />,
  gleichgewicht: <Gleichgewicht />,
  'grosse-zahlen': <GrosseZahlen />,
  'binomial-sigma': <BinomialSigma />,
  'galton-bunt': <GaltonBrett variante="bunt" />,
  'galton-konfetti': <GaltonBrett variante="konfetti" />,
  'galton-ruhig': <GaltonBrett variante="ruhig" />,
};

function Inhalt() {
  const nur = useSearchParams().get('nur');
  const liste = nur ? Object.entries(ALLE).filter(([id]) => id === nur) : Object.entries(ALLE);
  return (
    <main className="max-w-[420px] mx-auto p-4 flex flex-col gap-5">
      {!nur && <h1 className="text-2xl" style={{ fontFamily: 'var(--f-head)' }}>Animations-Werkstatt</h1>}
      {liste.map(([id, el]) => (
        <section key={id} id={id}>
          {!nur && <div className="text-xs text-[var(--muted)] mb-1">{id}</div>}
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
