'use client';

import { Durchstosspunkt, Schnittgerade, SpiegelungPunkt, Spurpunkte } from './szenen/vektoren';
import { Gleichgewicht } from './szenen/chemie';
import { NatronlaugeLoesen, Neutralisation, PhSkala } from './szenen/chemie9';
import { BinomialSigma, GaltonBrett, GrosseZahlen } from './szenen/stochastik';
import { AbleitungEntsteht, Integralfunktion, RiemannSummen, SekanteTangente } from './szenen/analysis';

// Alle Animationen mit fester Kennung. Pfade binden sie über { typ: 'animation', anim: '<id>' } ein.
export const ANIMATIONEN: Record<string, () => React.ReactNode> = {
  sekante: () => <SekanteTangente />,
  ableitung: () => <AbleitungEntsteht />,
  riemann: () => <RiemannSummen />,
  integralfunktion: () => <Integralfunktion />,
  spurpunkte: () => <Spurpunkte />,
  durchstoss: () => <Durchstosspunkt />,
  schnittgerade: () => <Schnittgerade />,
  spiegelung: () => <SpiegelungPunkt />,
  gleichgewicht: () => <Gleichgewicht />,
  'grosse-zahlen': () => <GrosseZahlen />,
  'binomial-sigma': () => <BinomialSigma />,
  galton: () => <GaltonBrett variante="bunt" />,
  'ph-skala': () => <PhSkala />,
  'naoh-loesen': () => <NatronlaugeLoesen />,
  neutralisation: () => <Neutralisation />,
};

export function Animation({ id }: { id: string }) {
  const A = ANIMATIONEN[id];
  return A ? <>{A()}</> : <div className="text-sm text-[#d24b3a]">Animation „{id}“ fehlt.</div>;
}
