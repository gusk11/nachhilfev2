import type { Karte } from './typen';

// Wiederholungskarten Kl. 9 · Saure, basische und neutrale Lösungen.
// Drei Arten (Gustav, 23.12.): Definitionen/Formeln (D), Rezepte (R), Mini-Rechnungen (M, in 30 s lösbar).
const t = String.raw;
const k = (id: string, station: string, vorne: string, hinten: string): Karte => ({ id: `ch9-1-k${id}`, pfad: 'ch9-1', station, vorne, hinten });

export const KARTEN_CH9_1: Karte[] = [
  // D
  k('01', 'indikatoren', 'Was ist ein Indikator?', 'Ein Farbstoff, der seine Farbe je nach saurer, neutraler oder basischer Lösung ändert.'),
  k('02', 'indikatoren', 'pH-Bereiche: sauer, neutral, basisch?', 'sauer: pH < 7 · neutral: pH = 7 · basisch: pH > 7'),
  k('03', 'indikatoren', 'Farbe von Phenolphthalein im Sauren und im Basischen?', 'sauer und neutral: farblos · basisch: pink'),
  k('04', 'natronlauge', 'Drei Eigenschaften von Natronlauge?', 'stark basisch (pH 13–14), leitet Strom, ätzend. Beim Lösen von NaOH wird es heiß.'),
  k('05', 'hydroxide', 'Welches Ion ist Merkmal aller basischen Lösungen?', t`das Hydroxid-Ion $\text{OH}^-$`),
  k('06', 'hydroxide', 'Was ist Dissoziation?', 'Der Zerfall eines Stoffes in seine Ionen beim Lösen in Wasser.'),
  k('07', 'neutralisation', 'Kerngleichung jeder Neutralisation?', t`$\text{H}_3\text{O}^+ + \text{OH}^- \rightarrow 2\,\text{H}_2\text{O}$`),
  k('08', 'neutralisation', 'Welche Art Reaktion ist die Neutralisation?', 'Ein Protonenübergang (H⁺ von H₃O⁺ auf OH⁻), exotherm.'),
  k('09', 'salze', 'Salze der Salzsäure, Schwefelsäure, Salpetersäure, Phosphorsäure?', 'Chloride, Sulfate, Nitrate, Phosphate'),
  // R
  k('10', 'indikatoren', 'Rezept: Wie viel saurer ist Lösung A als B?', t`pH-Differenz bilden, Faktor $= 10^{\text{Differenz}}$; kleinerer pH = mehr $\text{H}_3\text{O}^+$.`),
  k('11', 'hydroxide', 'Rezept: Dissoziationsgleichung eines Metallhydroxids?', 'Ladung des Metall-Ions bestimmen → so viele OH⁻ → (s) links, Ionen (aq) rechts → Ladungen prüfen.'),
  k('12', 'neutralisation', 'Rezept: Neutralisationsgleichung?', 'Säure + Hydroxid hinschreiben → H und OH⁻ gleich viele → Salz + Wasser → je H/OH⁻-Paar ein H₂O.'),
  k('13', 'salze', 'Rezept: Formel eines Salzes?', 'Ionen mit Ladung → kgV der Ladungszahlen → Anzahl = kgV : Ladung → Formel, mehratomige Ionen in Klammern.'),
  // M
  k('14', 'indikatoren', 'pH 3 und pH 6: Faktor der H₃O⁺-Konzentration?', '10³ = 1000'),
  k('15', 'hydroxide', t`Dissoziation von $\text{Ba(OH)}_2$?`, t`$\text{Ba(OH)}_2(s) \rightarrow \text{Ba}^{2+}(aq) + 2\,\text{OH}^-(aq)$`),
  k('16', 'neutralisation', 'Salzsäure + Kalilauge?', t`$\text{HCl} + \text{KOH} \rightarrow \text{KCl} + \text{H}_2\text{O}$`),
  k('17', 'neutralisation', 'Schwefelsäure + Natronlauge?', t`$\text{H}_2\text{SO}_4 + 2\,\text{NaOH} \rightarrow \text{Na}_2\text{SO}_4 + 2\,\text{H}_2\text{O}$`),
  k('18', 'salze', 'Formel von Aluminiumchlorid?', t`$\text{AlCl}_3$`),
  k('19', 'salze', 'Formel von Calciumnitrat?', t`$\text{Ca(NO}_3)_2$`),
  k('20', 'salze', 'Formel von Kaliumphosphat?', t`$\text{K}_3\text{PO}_4$`),
];
