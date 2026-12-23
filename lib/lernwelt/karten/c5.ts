import type { Karte } from './typen';

// Karteikarten Säuren und Basen. Freigeschaltet mit der jeweiligen Station.
const t = String.raw;
const k = (id: string, station: string, vorne: string, hinten: string, lk?: boolean): Karte => ({ id: `c5-k${id}`, pfad: 'c5', station, vorne, hinten, ...(lk ? { lk } : {}) });

export const KARTEN_C5: Karte[] = [
  k('01', 'bronsted', 'Säure nach Brønsted?', 'Protonendonator: gibt ein H⁺ ab'),
  k('02', 'bronsted', 'Base nach Brønsted?', 'Protonenakzeptor: nimmt ein H⁺ auf'),
  k('03', 'bronsted', 'Korrespondierende Base zu H₂SO₄?', 'HSO₄⁻'),
  k('04', 'bronsted', 'Was ist ein Ampholyt? Beispiel?', 'Ein Teilchen, das als Säure und als Base reagieren kann, z. B. H₂O oder HCO₃⁻'),
  k('05', 'autoprotolyse', t`Ionenprodukt des Wassers bei 25 °C?`, t`$K_W = c(\text{H}_3\text{O}^+) \cdot c(\text{OH}^-) = 10^{-14}\ \text{mol}^2/\text{l}^2$, also pH + pOH = 14`),
  k('06', 'ph-wert', 'Definition des pH-Werts?', t`$\text{pH} = -\lg c(\text{H}_3\text{O}^+)$`),
  k('07', 'ph-wert', 'pH sinkt um 1. Was passiert mit c(H₃O⁺)?', 'Sie steigt auf das Zehnfache.'),
  k('08', 'ph-wert', 'Kleiner pKs-Wert bedeutet …?', 'starke Säure'),
  k('09', 'ph-wert', 'Zusammenhang von pKs und pKb eines korrespondierenden Paares?', 'pKs + pKb = 14'),
  k('10', 'ph-berechnen', 'pH einer starken Säure mit c₀?', t`$\text{pH} = -\lg c_0$`),
  k('11', 'ph-berechnen', 'pH von Natronlauge, c = 0,01 mol/l?', 'pOH = 2, also pH = 12'),
  k('12', 'ph-berechnen', 'Näherungsformel für den pH einer schwachen Säure?', t`$\text{pH} = \frac{1}{2}(\text{p}K_S - \lg c_0)$`, true),
  k('13', 'salze', 'Reagiert eine Natriumacetat-Lösung sauer, neutral oder basisch?', 'basisch: Acetat nimmt H⁺ vom Wasser auf, es entsteht OH⁻'),
  k('14', 'salze', 'Reagiert eine Ammoniumchlorid-Lösung sauer, neutral oder basisch?', 'sauer: NH₄⁺ gibt H⁺ an Wasser ab'),
  k('15', 'puffer', 'Woraus besteht ein Puffer?', 'aus einer schwachen Säure und ihrer korrespondierenden Base (ähnliche Konzentrationen)', true),
  k('16', 'puffer', 'Henderson-Hasselbalch-Gleichung?', t`$\text{pH} = \text{p}K_S + \lg \frac{c(\text{A}^-)}{c(\text{HA})}$`, true),
  k('17', 'puffer', 'pH eines Puffers mit c(HA) = c(A⁻)?', 'pH = pKs', true),
  k('18', 'titration', 'Was gilt am Äquivalenzpunkt?', t`$n(\text{Säure}) = n(\text{Base})$, bei einprotonigen Säuren $c_S \cdot V_S = c_B \cdot V_B$`),
  k('19', 'titration', 'pH am Äquivalenzpunkt: starke Säure mit starker Base?', 'pH = 7'),
  k('20', 'titration', 'Warum liegt der Äquivalenzpunkt bei Essigsäure + Natronlauge im Basischen?', 'Am ÄP liegt Acetat vor, eine schwache Base.'),
  k('21', 'titration', 'Wie wählt man den Indikator?', 'Der Umschlagbereich muss im pH-Sprung um den Äquivalenzpunkt liegen.'),
  k('22', 'titration', 'Was liest man am Halbäquivalenzpunkt ab?', 'pH = pKs der schwachen Säure', true),
  k('23', 'titration', 'Warum sinkt bei der Leitfähigkeitstitration von HCl mit NaOH die Leitfähigkeit zunächst?', 'Sehr bewegliche H₃O⁺ werden durch weniger bewegliche Na⁺ ersetzt.'),
  k('24', 'nachweise', 'Nachweis von Chlorid-Ionen?', 'mit HNO₃ ansäuern, dann Silbernitrat-Lösung: weißer Niederschlag AgCl'),
  k('25', 'nachweise', 'Nachweis von Sulfat-Ionen?', 'mit HCl ansäuern, dann Bariumchlorid-Lösung: weißer Niederschlag BaSO₄'),
  k('26', 'nachweise', 'Nachweis von Carbonat-Ionen?', 'Mit Säure entsteht CO₂, das Kalkwasser trübt.'),
  k('27', 'nachweise', 'Nachweis von Ammonium-Ionen?', 'Mit Natronlauge erwärmen: NH₃ färbt feuchtes Indikatorpapier blau.'),
];
