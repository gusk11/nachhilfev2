import type { Karte, KartenBild } from './typen';
import { indikatorFarbe, universal } from '@/lib/lernwelt/chemie';

// Wiederholungskarten Kl. 9 · Saure, basische und neutrale Lösungen.
// Wenige, dafür volle Karten (Gustav, 23.12.): zusammen decken sie den ganzen Pfad ab, mit Bild und etwas Rechnen.
const t = String.raw;
const k = (id: string, station: string, vorne: string, hinten: string, bilder: Pick<Karte, 'bild' | 'bildHinten'> = {}): Karte => ({ id: `ch9-1-b${id}`, pfad: 'ch9-1', station, vorne, hinten, ...bilder });
const glas = (farbe: string, wert: string, label?: string): KartenBild => ({ becher: { farbe, wert, label } });
const LEER = '#eef4f6';

export const KARTEN_CH9_1: Karte[] = [
  k('01', 'indikatoren', 'Wo ist die pH-Skala sauer, neutral, basisch? Nenne je ein Beispiel.', t`unter 7 sauer, genau 7 neutral, über 7 basisch
Je weiter weg von der 7, desto stärker.`, {
    bild: [{ skala: [], stumm: true }],
    bildHinten: [{ skala: [{ ph: 1, text: 'Magensaft' }, { ph: 7, text: 'Wasser' }, { ph: 13, text: 'Natronlauge' }] }],
  }),
  k('02', 'indikatoren', 'Welche Farben zeigt Universalindikator bei pH 1, 7 und 13?', 'rot, grün, violett', {
    bild: [glas(LEER, 'pH 1'), glas(LEER, 'pH 7'), glas(LEER, 'pH 13')],
    bildHinten: [glas(universal(1), 'pH 1'), glas(universal(7), 'pH 7'), glas(universal(13), 'pH 13')],
  }),
  k('03', 'indikatoren', 'Und Phenolphthalein bei pH 1, 7 und 13? Was weißt du, wenn es farblos bleibt?', t`farblos, farblos, pink
Farblos heißt nur: nicht stark basisch. Die Lösung kann sauer oder neutral sein.`, {
    bild: [glas(LEER, 'pH 1'), glas(LEER, 'pH 7'), glas(LEER, 'pH 13')],
    bildHinten: [1, 7, 13].map((ph) => glas(indikatorFarbe('phenolphthalein', ph), `pH ${ph}`)),
  }),
  k('12', 'indikatoren', 'Und Bromthymolblau bei pH 3, 7 und 11?', 'gelb, grün, blau', {
    bild: [glas(LEER, 'pH 3'), glas(LEER, 'pH 7'), glas(LEER, 'pH 11')],
    bildHinten: [3, 7, 11].map((ph) => glas(indikatorFarbe('bromthymolblau', ph), `pH ${ph}`)),
  }),
  k('13', 'indikatoren', t`Welche Ionen überwiegen in sauren, neutralen und basischen Lösungen?`, t`sauer: mehr $\text{H}_3\text{O}^+$
neutral: gleich viele
basisch: mehr $\text{OH}^-$`, {
    bild: [glas(universal(2), 'sauer'), glas(universal(7), 'neutral'), glas(universal(12), 'basisch')],
    bildHinten: [{ skizze: 'teilchen' }],
  }),
  k('04', 'indikatoren', t`Lösung A hat pH 2, B pH 3, C pH 4. Wie viel-mal so viele $\text{H}_3\text{O}^+$ enthält A im Vergleich zu B und zu C?`, t`Ein pH-Schritt ist Faktor 10.
A und B: 1 Schritt, 10-mal
A und C: 2 Schritte, $10^2 = 100$-mal`, {
    bild: [{ skala: [{ ph: 2, text: 'A' }, { ph: 3, text: 'B' }, { ph: 4, text: 'C' }] }],
    bildHinten: [{ saeulen: [{ name: 'A (pH 2)', wert: 100, farbe: universal(2) }, { name: 'B (pH 3)', wert: 10, farbe: universal(3) }, { name: 'C (pH 4)', wert: 1, farbe: universal(4) }] }],
  }),
  k('05', 'natronlauge', 'Steckbrief Natriumhydroxid: Aussehen, an der Luft, beim Lösen, Sicherheit?', t`Beim Lösen entsteht stark basische Natronlauge.
Immer mit Schutzbrille und Handschuhen, nur kleine Portionen ins Wasser.`, {
    bildHinten: [{ skizze: 'naoh' }],
  }),
  k('06', 'natronlauge', 'Warum leitet Natronlauge den Strom, festes Natriumhydroxid aber nicht?', t`Im Feststoff sitzen die Ionen fest im Gitter. In Wasser sind sie frei beweglich und transportieren die Ladung.`, {
    bild: [{ skizze: 'leitet-frage' }],
    bildHinten: [{ skizze: 'leitet' }],
  }),
  k('07', 'hydroxide', 'Stelle die Dissoziationsgleichungen von Natriumhydroxid und Calciumhydroxid auf. Was haben alle basischen Lösungen gemeinsam?', t`$\text{NaOH} \rightarrow \text{Na}^+ + \text{OH}^-$
$\text{Ca(OH)}_2 \rightarrow \text{Ca}^{2+} + 2\,\text{OH}^-$
Gemeinsam: Hydroxid-Ionen $\text{OH}^-$`, {
    bildHinten: [{ skizze: 'hydroxide' }],
  }),
  k('08', 'neutralisation', 'Neutralisation: Welche Teilchen reagieren, und was wird übertragen?', t`$\text{H}_3\text{O}^+ + \text{OH}^- \rightarrow 2\,\text{H}_2\text{O}$
Ein Proton $\text{H}^+$ geht von $\text{H}_3\text{O}^+$ auf $\text{OH}^-$ über.`, {
    bild: [{ skizze: 'proton-frage' }],
    bildHinten: [{ skizze: 'proton' }],
  }),
  k('14', 'neutralisation', 'Zu Salzsäure tropft Natronlauge. Was passiert mit Temperatur und Leitfähigkeit, und warum?', t`Temperatur: steigt, die Reaktion ist exotherm.
Leitfähigkeit: sinkt bis zum Neutralpunkt, weil die schnellen $\text{H}_3\text{O}^+$ verschwinden. $\text{Na}^+$ und $\text{Cl}^-$ leiten weiter.`, {
    bild: [glas(universal(1), 'Salzsäure'), glas(universal(7), 'neutral')],
    bildHinten: [{ skizze: 'neutralisation' }],
  }),
  k('09', 'neutralisation', t`Stelle die Gleichungen auf und nenne das Salz:
Salzsäure + Kalilauge
Schwefelsäure + Natronlauge`, t`$\text{HCl} + \text{KOH} \rightarrow \text{KCl} + \text{H}_2\text{O}$
Kaliumchlorid
$\text{H}_2\text{SO}_4 + 2\,\text{NaOH} \rightarrow \text{Na}_2\text{SO}_4 + 2\,\text{H}_2\text{O}$
Natriumsulfat`, {
    bild: [glas(universal(1), 'Säure'), glas(universal(13), 'Lauge'), glas(universal(7), 'Salz?')],
    bildHinten: [
      { ionen: { kation: { text: 'K⁺', ladung: 1, anzahl: 1 }, anion: { text: 'Cl⁻', ladung: 1, anzahl: 1 }, formel: 'KCl' } },
      { ionen: { kation: { text: 'Na⁺', ladung: 1, anzahl: 2 }, anion: { text: 'SO₄²⁻', ladung: 2, anzahl: 1 }, formel: 'Na₂SO₄' } },
    ],
  }),
  k('10', 'salze', 'Wie heißen die Salze von Salzsäure, Schwefelsäure, Salpetersäure und Phosphorsäure? Nenne auch den Säurerest.', t`Salzsäure: Chlorid $\text{Cl}^-$
Schwefelsäure: Sulfat $\text{SO}_4^{2-}$
Salpetersäure: Nitrat $\text{NO}_3^-$
Phosphorsäure: Phosphat $\text{PO}_4^{3-}$`),
  k('11', 'salze', 'Stelle die Formeln auf: Aluminiumchlorid, Calciumnitrat, Kaliumphosphat.', 'Die Ladungen müssen sich ausgleichen: Beide Reihen sind gleich lang.', {
    bildHinten: [
      { ionen: { kation: { text: 'Al³⁺', ladung: 3, anzahl: 1 }, anion: { text: 'Cl⁻', ladung: 1, anzahl: 3 }, formel: 'AlCl₃' } },
      { ionen: { kation: { text: 'Ca²⁺', ladung: 2, anzahl: 1 }, anion: { text: 'NO₃⁻', ladung: 1, anzahl: 2 }, formel: 'Ca(NO₃)₂' } },
      { ionen: { kation: { text: 'K⁺', ladung: 1, anzahl: 3 }, anion: { text: 'PO₄³⁻', ladung: 3, anzahl: 1 }, formel: 'K₃PO₄' } },
    ],
  }),
];
