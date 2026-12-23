'use client';

import { Durchstosspunkt, Schnittgerade, SpiegelungPunkt, Spurpunkte } from './szenen/vektoren';
import { Gleichgewicht } from './szenen/chemie';
import { Ionenbindung } from './szenen/chemie8';
import { GalvanischeZelle } from './szenen/elektrochemie';
import { Hauptsatz } from './szenen/hauptsatz';
import { FlaecheZwischen, IntegralSymmetrie, Rotationskoerper, SinusStamm, SolarSumme, StammfunktionC, TankBilanz, TankFuellen } from './szenen/integral';
import { Ammoniak, Ausfaellen, Brause, Ester, FlascheAuf, FlascheZu, Iodwasserstoff, Katalysator, Kunstblut, Saettigung, Stoss } from './szenen/c4';
import { Hochofen, Manganometrie, OzRost, OzWasser, Peroxid, RedoxGesamt, RedoxTeil, SilberAlu, Silberspiegel, Thermit, WeinEssig } from './szenen/c2';
import { Pythagoras } from './szenen/geometrie';
import { Titration } from './szenen/titration';
import { PhZehn } from './szenen/vergleich';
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
  titration: () => <Titration />,
  'ph-zehn': () => <PhZehn />,
  ionenbindung: () => <Ionenbindung />,
  pythagoras: () => <Pythagoras />,
  'galvanische-zelle': () => <GalvanischeZelle />,
  hauptsatz: () => <Hauptsatz />,
  'stammfunktion-c': () => <StammfunktionC />,
  'sinus-stamm': () => <SinusStamm />,
  tank: () => <TankFuellen />,
  'tank-bilanz': () => <TankBilanz />,
  'solar-summe': () => <SolarSumme />,
  'integral-symmetrie': () => <IntegralSymmetrie />,
  'flaeche-zwischen': () => <FlaecheZwischen />,
  rotationskoerper: () => <Rotationskoerper />,
  'oz-wasser': () => <OzWasser />,
  'oz-rost': () => <OzRost />,
  'silber-alu': () => <SilberAlu />,
  'redox-teil': () => <RedoxTeil />,
  'redox-gesamt': () => <RedoxGesamt />,
  hochofen: () => <Hochofen />,
  thermit: () => <Thermit />,
  manganometrie: () => <Manganometrie />,
  peroxid: () => <Peroxid />,
  'wein-essig': () => <WeinEssig />,
  silberspiegel: () => <Silberspiegel />,
  'c4-brause': () => <Brause />,
  'c4-stoss': () => <Stoss />,
  'c4-katalysator': () => <Katalysator />,
  'c4-flasche-zu': () => <FlascheZu />,
  'c4-iod': () => <Iodwasserstoff />,
  'c4-flasche-auf': () => <FlascheAuf />,
  'c4-kunstblut': () => <Kunstblut />,
  'c4-ammoniak': () => <Ammoniak />,
  'c4-ester': () => <Ester />,
  'c4-saettigung': () => <Saettigung />,
  'c4-ausfaellen': () => <Ausfaellen />,
};

export function Animation({ id }: { id: string }) {
  const A = ANIMATIONEN[id];
  return A ? <>{A()}</> : <div className="text-sm text-[#d24b3a]">Animation „{id}“ fehlt.</div>;
}
