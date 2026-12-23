import { GOLD, PETROL, ROT } from '@/app/components/lernpfad/Graph';
import type { Station } from '@/lib/lernpfade/typen';
import { z } from '@/lib/lernpfade/helfer';
import { henderson, indikatorFarbe, phTitration, universal } from '@/lib/lernwelt/chemie';

// Pfad C5 · Säuren und Basen (Chemie Sachsen, GK und LK). Aufgaben mit lk: true nur im Leistungskurs.
// Werte (25 °C): pKs(Essigsäure) = 4,75. Nachgerechnet in lernwelt/pruefung/c5.md.

const t = String.raw;
/** Zahl als Klartext mit Komma (für Beschriftungen in Bildern) */
const k = (v: number, n = 1) => v.toFixed(n).replace('.', ',');
const ACHSEN = { achseX: 'V(NaOH) in mL', achseY: 'pH' };
const stark = (v: number) => phTitration(v);
const essig = (v: number) => phTitration(v, { pKs: 4.75 });

export const C5: Station[] = [
  // ───────────────────────── 1 Brønsted
  {
    id: 'bronsted',
    kapitel: 'Protonen wandern',
    titel: 'Säuren und Basen nach Brønsted',
    kurz: 'Protonendonator und -akzeptor',
    aufgaben: [
      {
        typ: 'info',
        titel: 'Säure gibt, Base nimmt',
        text: t`Nach Brønsted ist eine Säure ein Teilchen, das ein Proton $\text{H}^+$ abgibt (Donator). Eine Base nimmt ein Proton auf (Akzeptor). Bei einer Protolyse wandert ein Proton von der Säure zur Base. Mit Wasser entsteht dabei das Oxonium-Ion $\text{H}_3\text{O}^+$.`,
        grafik: { protolyse: { saeure: 'HCl', base: 'H₂O', saeureNach: 'Cl⁻', baseNach: 'H₃O⁺' } },
      },
      {
        typ: 'info',
        titel: 'Ammoniak als Base',
        text: t`Ammoniak nimmt ein Proton vom Wasser auf. Hier ist Wasser die Säure. Es entstehen Ammonium-Ionen und Hydroxid-Ionen, die Lösung wird basisch.`,
        grafik: { protolyse: { saeure: 'H₂O', base: 'NH₃', saeureNach: 'OH⁻', baseNach: 'NH₄⁺', gleichgewicht: true } },
      },
      {
        typ: 'mc',
        frage: t`In $\text{NH}_3 + \text{H}_2\text{O} \rightleftharpoons \text{NH}_4^+ + \text{OH}^-$: Welches Teilchen ist die Säure der Hinreaktion?`,
        optionen: ['H₂O', 'NH₃', 'NH₄⁺', 'OH⁻'],
        richtig: 0,
        tipp: 'Wer gibt das Proton ab? Aus H₂O wird OH⁻.',
      },
      {
        typ: 'zuordnung',
        frage: t`$\text{HCl} + \text{H}_2\text{O} \rightarrow \text{Cl}^- + \text{H}_3\text{O}^+$: Welche Base gehört jeweils zur Säure (korrespondierendes Paar)?`,
        zeilen: [
          { label: 'Säure HCl', optionen: ['Cl⁻', 'H₂O', 'H₃O⁺'], richtig: 0 },
          { label: 'Säure H₃O⁺', optionen: ['Cl⁻', 'H₂O', 'HCl'], richtig: 1 },
        ],
        tipp: 'Ein korrespondierendes Paar unterscheidet sich um genau ein Proton.',
      },
      {
        typ: 'mc',
        frage: 'Welches Teilchen ist ein Ampholyt, kann also Säure und Base sein?',
        optionen: ['HCO₃⁻', 'Cl⁻', 'Na⁺', 'NH₄⁺'],
        richtig: 0,
        tipp: 'Es braucht ein abgebbares H und ein freies Elektronenpaar für ein neues H⁺.',
      },
    ],
  },

  // ───────────────────────── 2 Autoprotolyse (LK)
  {
    id: 'autoprotolyse',
    titel: 'Autoprotolyse des Wassers',
    kurz: 'Ionenprodukt und pH + pOH = 14',
    aufgaben: [
      {
        typ: 'info',
        titel: 'Wasser reagiert mit sich selbst',
        text: t`$2\,\text{H}_2\text{O} \rightleftharpoons \text{H}_3\text{O}^+ + \text{OH}^-$. Das Ionenprodukt ist bei 25 °C $K_W = c(\text{H}_3\text{O}^+) \cdot c(\text{OH}^-) = 10^{-14}\ \text{mol}^2/\text{l}^2$, also $\text{pH} + \text{pOH} = 14$.`,
        grafik: { protolyse: { saeure: 'H₂O', base: 'H₂O', saeureNach: 'OH⁻', baseNach: 'H₃O⁺', gleichgewicht: true } },
      },
      { typ: 'eingabe', frage: t`Eine Lösung hat $\text{pH} = 3$. Wie groß ist der pOH-Wert?`, loesung: 11, tipp: t`$\text{pOH} = 14 - \text{pH}$` },
      {
        typ: 'mc',
        frage: t`In einer Lösung ist $c(\text{OH}^-) = 10^{-4}$ mol/l. Wie groß ist $c(\text{H}_3\text{O}^+)$?`,
        optionen: ['$10^{-10}$ mol/l', '$10^{-4}$ mol/l', '$10^{-14}$ mol/l', '$10^{4}$ mol/l'],
        richtig: 0,
        tipp: t`$c(\text{H}_3\text{O}^+) = \frac{10^{-14}}{10^{-4}}$`,
      },
    ],
  },

  // ───────────────────────── 3 pH und Säurestärke
  {
    id: 'ph-wert',
    titel: 'pH-Wert und Säurestärke',
    kurz: 'Logarithmische Skala, Ks und pKs',
    aufgaben: [
      {
        typ: 'entdecken',
        titel: 'Die pH-Skala',
        text: t`$\text{pH} = -\lg c(\text{H}_3\text{O}^+)$. Schieb den pH-Wert und beobachte den Universalindikator und die Konzentration.`,
        regler: [{ name: 'ph', label: '\\text{pH}', min: 0, max: 14, schritt: 1, start: 7 }],
        bild: ({ ph }) => ({ becher: { farbe: universal(ph), wert: `pH ${ph}`, label: ph < 7 ? 'sauer' : ph > 7 ? 'basisch' : 'neutral' } }),
        anzeige: ({ ph }) => t`$c(\text{H}_3\text{O}^+) = 10^{${-ph}}\ \text{mol/l}$`,
        merke: 'Ein pH-Schritt bedeutet den Faktor 10 in der Konzentration der Oxonium-Ionen.',
      },
      {
        typ: 'mc',
        frage: 'Lösung A hat pH 3, Lösung B pH 5. Wie verhalten sich die Oxonium-Konzentrationen?',
        optionen: ['A hat 100-mal so viele H₃O⁺', 'A hat 2-mal so viele H₃O⁺', 'B hat 100-mal so viele H₃O⁺', 'gleich viele'],
        richtig: 0,
        tipp: 'Zwei pH-Stufen sind zweimal der Faktor 10.',
      },
      {
        typ: 'info',
        titel: 'Stärke einer Säure: Ks und pKs',
        text: t`Für $\text{HA} + \text{H}_2\text{O} \rightleftharpoons \text{A}^- + \text{H}_3\text{O}^+$ ist $K_S = \frac{c(\text{A}^-) \cdot c(\text{H}_3\text{O}^+)}{c(\text{HA})}$ und $\text{p}K_S = -\lg K_S$. Je kleiner der pKs-Wert, desto stärker die Säure. Es gilt $\text{p}K_S + \text{p}K_B = 14$ für ein korrespondierendes Paar.`,
      },
      {
        typ: 'mc',
        frage: 'Welche Säure ist am stärksten?',
        optionen: ['Ameisensäure, pKs = 3,75', 'Essigsäure, pKs = 4,75', 'Ammonium, pKs = 9,25', 'Hydrogencarbonat, pKs = 10,33'],
        richtig: 0,
        tipp: 'Kleiner pKs-Wert bedeutet starke Säure.',
      },
      {
        typ: 'eingabe',
        frage: t`Essigsäure hat $\text{p}K_S = 4{,}75$. Wie groß ist der pKb-Wert des Acetat-Ions?`,
        loesung: 9.25,
        tipp: t`$\text{p}K_B = 14 - \text{p}K_S$`,
      },
    ],
  },

  // ───────────────────────── 4 pH berechnen
  {
    id: 'ph-berechnen',
    titel: 'pH-Werte berechnen',
    kurz: 'starke (LK: und schwache) Säuren und Basen',
    aufgaben: [
      {
        typ: 'info',
        titel: 'Starke Säuren und Basen',
        text: t`Starke Säuren protolysieren vollständig: $c(\text{H}_3\text{O}^+) = c_0(\text{Säure})$, also $\text{pH} = -\lg c_0$. Bei starken Basen gilt $\text{pOH} = -\lg c_0$ und $\text{pH} = 14 - \text{pOH}$.`,
      },
      { typ: 'eingabe', frage: 'Berechne den pH-Wert von Salzsäure mit c = 0,01 mol/l.', loesung: 2, tipp: t`$-\lg 10^{-2}$` },
      { typ: 'eingabe', frage: 'Berechne den pH-Wert von Natronlauge mit c = 0,001 mol/l.', loesung: 11, tipp: t`$\text{pOH} = 3$, dann $14 - 3$.` },
      { typ: 'eingabe', frage: 'Salzsäure mit pH 1 wird auf das Zehnfache verdünnt. Welchen pH-Wert hat sie danach?', loesung: 2, tipp: 'Die Konzentration sinkt auf ein Zehntel.' },
      {
        typ: 'info',
        lk: true,
        titel: 'Schwache Säuren',
        text: t`Schwache Säuren protolysieren nur teilweise. Näherung: $\text{pH} = \frac{1}{2}\,(\text{p}K_S - \lg c_0)$.`,
      },
      {
        typ: 'eingabe',
        lk: true,
        frage: t`Berechne den pH-Wert von Essigsäure mit $c_0 = 0{,}1$ mol/l ($\text{p}K_S = 4{,}75$) auf zwei Nachkommastellen.`,
        loesung: 2.875,
        toleranz: 0.006,
        tipp: t`$\frac{1}{2}(4{,}75 + 1)$`,
      },
    ],
  },

  // ───────────────────────── 5 Salzlösungen
  {
    id: 'salze',
    titel: 'Salzlösungen',
    kurz: 'Sauer, neutral oder basisch?',
    aufgaben: [
      {
        typ: 'info',
        titel: 'Ionen reagieren mit Wasser',
        text: t`Löst man ein Salz, können seine Ionen mit Wasser protolysieren. Acetat-Ionen sind eine schwache Base: $\text{CH}_3\text{COO}^- + \text{H}_2\text{O} \rightleftharpoons \text{CH}_3\text{COOH} + \text{OH}^-$, die Lösung wird basisch. Ammonium-Ionen sind eine schwache Säure.`,
        grafik: [
          { becher: { farbe: universal(7), label: 'NaCl-Lösung: neutral', wert: 'pH ≈ 7' } },
          { becher: { farbe: universal(9), label: 'Natriumacetat-Lösung: basisch', wert: 'pH > 7' } },
        ],
      },
      {
        typ: 'zuordnung',
        frage: 'Wie reagiert die wässrige Lösung?',
        zeilen: [
          { label: 'Natriumchlorid', optionen: ['sauer', 'neutral', 'basisch'], richtig: 1 },
          { label: 'Ammoniumchlorid', optionen: ['sauer', 'neutral', 'basisch'], richtig: 0 },
          { label: 'Natriumcarbonat', optionen: ['sauer', 'neutral', 'basisch'], richtig: 2 },
          { label: 'Natriumacetat', optionen: ['sauer', 'neutral', 'basisch'], richtig: 2 },
        ],
        tipp: 'Na⁺ und Cl⁻ reagieren praktisch nicht mit Wasser. NH₄⁺ gibt Protonen ab, CO₃²⁻ und CH₃COO⁻ nehmen welche auf.',
      },
      {
        typ: 'mc',
        lk: true,
        frage: t`Eine Lösung von Natriumhydrogencarbonat ist schwach basisch. Warum?`,
        optionen: ['HCO₃⁻ reagiert stärker als Base denn als Säure', 'Na⁺ ist eine Base', 'HCO₃⁻ ist eine starke Säure', 'Es bildet sich NaOH als Feststoff'],
        richtig: 0,
        tipp: t`Vergleiche: $\text{p}K_B(\text{HCO}_3^-) = 7{,}65$ ist kleiner als $\text{p}K_S(\text{HCO}_3^-) = 10{,}33$.`,
      },
    ],
  },

  // ───────────────────────── 6 Puffer (LK)
  {
    id: 'puffer',
    lk: true,
    titel: 'Puffer',
    kurz: 'Henderson-Hasselbalch',
    aufgaben: [
      {
        typ: 'info',
        titel: 'Was ein Puffer macht',
        text: t`Ein Puffer enthält eine schwache Säure und ihre korrespondierende Base, z. B. Essigsäure und Acetat. Zugegebene $\text{H}_3\text{O}^+$ fängt das Acetat ab, zugegebene $\text{OH}^-$ die Essigsäure. Der pH-Wert ändert sich dadurch kaum: $\text{pH} = \text{p}K_S + \lg \frac{c(\text{A}^-)}{c(\text{HA})}$.`,
      },
      {
        typ: 'entdecken',
        titel: 'Acetatpuffer einstellen',
        text: 'Ändere das Verhältnis von Acetat zu Essigsäure.',
        regler: [{ name: 'r', label: '\\lg \\frac{c(\\text{A}^-)}{c(\\text{HA})}', min: -1, max: 1, schritt: 0.1, start: 0 }],
        bild: ({ r }) => ({ becher: { farbe: universal(henderson(4.75, 10 ** r, 1)), wert: `pH ${k(henderson(4.75, 10 ** r, 1))}`, label: 'Acetatpuffer' } }),
        anzeige: ({ r }) => t`$\frac{c(\text{A}^-)}{c(\text{HA})} = ${z(10 ** r)}$ · $\text{pH} = ${z(henderson(4.75, 10 ** r, 1))}$`,
        merke: 'Bei gleichen Konzentrationen ist pH = pKs. Gut puffert ein System etwa im Bereich pKs ± 1.',
      },
      {
        typ: 'eingabe',
        frage: t`Ein Acetatpuffer enthält 10-mal so viel Acetat wie Essigsäure ($\text{p}K_S = 4{,}75$). Berechne den pH-Wert.`,
        loesung: 5.75,
        tipp: t`$4{,}75 + \lg 10$`,
      },
      {
        typ: 'mc',
        frage: 'Welches Puffersystem hält den pH-Wert des Blutes bei etwa 7,4?',
        optionen: ['Kohlensäure / Hydrogencarbonat', 'Salzsäure / Chlorid', 'Essigsäure / Acetat', 'Ammonium / Ammoniak'],
        richtig: 0,
        tipp: 'CO₂ aus der Atmung spielt dabei eine Rolle.',
      },
    ],
  },

  // ───────────────────────── 7 Titration
  {
    id: 'titration',
    kapitel: 'Im Labor',
    titel: 'Titration',
    kurz: 'Titrationskurven lesen',
    aufgaben: [
      {
        typ: 'entdecken',
        titel: 'Salzsäure wird titriert',
        text: t`In der Vorlage sind 10 ml Salzsäure ($c = 0{,}1$ mol/l) mit Bromthymolblau. Aus der Bürette tropft Natronlauge ($c = 0{,}1$ mol/l). Gib Lauge dazu und beobachte Kurve und Farbe.`,
        regler: [{ name: 'v', label: 'V(\\text{NaOH})', min: 0, max: 20, schritt: 0.1, start: 0, einheit: 'ml' }],
        bild: ({ v }) => [
          { becher: { farbe: indikatorFarbe('bromthymolblau', stark(v)), fuellung: 0.35 + v * 0.02, wert: `pH ${k(stark(v))}`, buerette: { fuellung: 1 - v / 25, label: 'NaOH' } } },
          { x: [0, 20], y: [0, 14], hoehe: 220, ...ACHSEN, kurven: [{ f: (x) => (x <= v ? stark(x) : NaN) }], punkte: [{ x: v, y: stark(v), farbe: GOLD }], linien: [{ x1: 0, y1: 7, x2: 20, y2: 7, farbe: '#b9b8b3', gestrichelt: true }] },
        ],
        anzeige: ({ v }) => t`$V = ${z(v, 1)}$ ml · $\text{pH} = ${z(stark(v))}$`,
        merke: 'Am Äquivalenzpunkt (hier 10 ml) ist genau so viel Lauge zugegeben, wie Säure vorlag. Dort springt der pH-Wert steil. Bei starker Säure und starker Base liegt er bei pH 7.',
      },
      {
        typ: 'eingabe',
        frage: t`20 ml Salzsäure werden mit Natronlauge ($c = 0{,}1$ mol/l) titriert. Bis zum Äquivalenzpunkt werden 15 ml verbraucht. Berechne die Konzentration der Salzsäure in mol/l.`,
        loesung: 0.075,
        toleranz: 0.0005,
        tipp: t`Am Äquivalenzpunkt gilt $c_S \cdot V_S = c_B \cdot V_B$.`,
      },
      {
        typ: 'graphwahl',
        frage: 'Welche Kurve gehört zur Titration von Essigsäure (schwache Säure) mit Natronlauge?',
        optionen: [
          { x: [0, 20], y: [0, 14], ...ACHSEN, kurven: [{ f: stark }] },
          { x: [0, 20], y: [0, 14], ...ACHSEN, kurven: [{ f: essig }] },
          { x: [0, 20], y: [0, 14], ...ACHSEN, kurven: [{ f: (v) => 14 - stark(v) }] },
        ],
        richtig: 1,
        tipp: 'Schwache Säure: höherer Start-pH, flacher Anstieg (Pufferbereich), Äquivalenzpunkt im Basischen.',
      },
      {
        typ: 'entdecken',
        titel: 'Welcher Indikator passt?',
        text: 'Essigsäure wird mit Natronlauge titriert. Der Äquivalenzpunkt liegt bei pH 8,7. Vergleiche die Umschlagbereiche.',
        regler: [{ name: 'v', label: 'V(\\text{NaOH})', min: 8, max: 12, schritt: 0.05, start: 9, einheit: 'ml' }],
        bild: ({ v }) => [
          { x: [0, 20], y: [0, 14], hoehe: 200, ...ACHSEN, kurven: [{ f: essig }], rechtecke: [{ x1: 0, y1: 3.1, x2: 20, y2: 4.4, farbe: ROT, deckkraft: 0.12 }, { x1: 0, y1: 8.2, x2: 20, y2: 10, farbe: '#d9459a', deckkraft: 0.15 }], punkte: [{ x: v, y: essig(v), farbe: GOLD }] },
          { becher: { farbe: indikatorFarbe('phenolphthalein', essig(v)), wert: `pH ${k(essig(v))}`, label: 'mit Phenolphthalein' } },
        ],
        merke: 'Der Umschlagbereich muss im steilen Sprung liegen. Für Essigsäure passt Phenolphthalein (8,2 bis 10). Methylorange (3,1 bis 4,4, rot markiert) würde viel zu früh umschlagen.',
      },
      {
        typ: 'mc',
        frage: 'Welcher Indikator eignet sich für die Titration von Ammoniak-Lösung mit Salzsäure (Äquivalenzpunkt bei pH ≈ 5)?',
        optionen: ['Methylrot (4,4 bis 6,2)', 'Phenolphthalein (8,2 bis 10)', 'Thymolphthalein (9,3 bis 10,5)'],
        richtig: 0,
        tipp: 'Der Umschlagbereich soll den Äquivalenzpunkt enthalten.',
      },
      {
        typ: 'graphwahl',
        frage: 'Leitfähigkeitstitration von Salzsäure mit Natronlauge: Welcher Verlauf der Leitfähigkeit ist richtig?',
        optionen: [
          { x: [0, 20], y: [0, 10], achseX: 'V(NaOH) in mL', achseY: 'Leitfähigkeit', kurven: [{ f: (v) => (v < 10 ? 8 - 0.55 * v : 2.5 + 0.25 * (v - 10)) }] },
          { x: [0, 20], y: [0, 10], achseX: 'V(NaOH) in mL', achseY: 'Leitfähigkeit', kurven: [{ f: (v) => 1 + 0.4 * v }] },
          { x: [0, 20], y: [0, 10], achseX: 'V(NaOH) in mL', achseY: 'Leitfähigkeit', kurven: [{ f: (v) => (v < 10 ? 2 + 0.6 * v : 8 - 0.3 * (v - 10)) }] },
        ],
        richtig: 0,
        tipp: 'Bis zum Äquivalenzpunkt werden sehr bewegliche H₃O⁺ durch langsamere Na⁺ ersetzt. Danach kommen bewegliche OH⁻ dazu.',
      },
      {
        typ: 'eingabe',
        lk: true,
        frage: t`Bei der Titration einer schwachen Säure liest du am Halbäquivalenzpunkt pH = 4,75 ab. Wie groß ist der pKs-Wert der Säure?`,
        loesung: 4.75,
        tipp: t`Am Halbäquivalenzpunkt ist $c(\text{HA}) = c(\text{A}^-)$.`,
        grafik: { x: [0, 20], y: [0, 14], hoehe: 200, ...ACHSEN, kurven: [{ f: essig }], punkte: [{ x: 5, y: 4.75, farbe: GOLD, label: 'HÄP' }, { x: 10, y: essig(10), farbe: PETROL, label: 'ÄP' }] },
      },
    ],
  },

  // ───────────────────────── 8 Ionennachweise
  {
    id: 'nachweise',
    titel: 'Ionennachweise',
    kurz: 'Was ist in der Lösung?',
    aufgaben: [
      {
        typ: 'info',
        titel: 'Vier Nachweise',
        text: t`Chlorid: Probe mit Salpetersäure ansäuern, dann gibt Silbernitrat-Lösung einen weißen Niederschlag (AgCl). Sulfat: Probe mit Salzsäure ansäuern, dann gibt Bariumchlorid-Lösung einen weißen Niederschlag (BaSO₄). Das Ansäuern schließt Carbonat aus, das sonst auch weiß ausfallen würde. Carbonat: Mit Säure entweicht CO₂, das Kalkwasser trübt. Ammonium: Mit Natronlauge erwärmt entsteht Ammoniak, feuchtes Indikatorpapier färbt sich blau.`,
        grafik: [
          { becher: { farbe: '#dfe9ec', niederschlag: '#ffffff', label: 'Cl⁻ + Ag⁺ → AgCl↓ (weiß)' } },
          { becher: { farbe: '#dfe9ec', blasen: true, label: 'CO₃²⁻ + 2 H₃O⁺ → CO₂↑ + 3 H₂O' } },
        ],
      },
      {
        typ: 'zuordnung',
        frage: 'Welches Nachweismittel gehört zu welchem Ion?',
        zeilen: [
          { label: 'Chlorid-Ionen', optionen: ['Silbernitrat', 'Bariumchlorid', 'Salzsäure + Kalkwasser', 'Natronlauge + Indikatorpapier'], richtig: 0 },
          { label: 'Sulfat-Ionen', optionen: ['Silbernitrat', 'Bariumchlorid', 'Salzsäure + Kalkwasser', 'Natronlauge + Indikatorpapier'], richtig: 1 },
          { label: 'Carbonat-Ionen', optionen: ['Silbernitrat', 'Bariumchlorid', 'Salzsäure + Kalkwasser', 'Natronlauge + Indikatorpapier'], richtig: 2 },
          { label: 'Ammonium-Ionen', optionen: ['Silbernitrat', 'Bariumchlorid', 'Salzsäure + Kalkwasser', 'Natronlauge + Indikatorpapier'], richtig: 3 },
        ],
        tipp: 'Fällungen: Ag⁺ mit Cl⁻, Ba²⁺ mit SO₄²⁻. Gase: CO₂ aus Carbonat, NH₃ aus Ammonium.',
      },
      {
        typ: 'mc',
        frage: 'Zu einer unbekannten Lösung gibst du Bariumchlorid-Lösung. Es bildet sich ein weißer Niederschlag. Welches Ion ist wahrscheinlich enthalten?',
        optionen: ['Sulfat', 'Chlorid', 'Ammonium', 'Natrium'],
        richtig: 0,
        tipp: 'Bariumsulfat ist schwer löslich.',
      },
      {
        typ: 'mc',
        frage: 'Warum färbt sich beim Ammonium-Nachweis das feuchte Indikatorpapier blau?',
        optionen: ['Ammoniak reagiert mit Wasser zu OH⁻-Ionen', 'NH₄⁺ ist eine starke Base', 'Natronlauge spritzt auf das Papier', 'Es entsteht Chlorwasserstoff'],
        richtig: 0,
        tipp: t`$\text{NH}_3 + \text{H}_2\text{O} \rightleftharpoons \text{NH}_4^+ + \text{OH}^-$`,
      },
    ],
  },
];

