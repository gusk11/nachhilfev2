import type { Uebung } from './typen';
import { phTitration } from '@/lib/lernwelt/chemie';

// Übungskatalog Säuren und Basen: nach Art von Abituraufgaben Chemie (Sachsen) neu gebaut.
// Zahlen in lernwelt/pruefung/c5.md nachgerechnet. 25 °C, pKs(Essigsäure) = 4,75, pKs(Ameisensäure) = 3,75.

const t = String.raw;
const P = '#2f6f84';
const G = '#d69a35';
const essig20 = (v: number) => phTitration(v, { ca: 0.05, va: 20, cb: 0.1, pKs: 4.75 });

export const UEBUNGEN_C5: Uebung[] = [
  {
    id: 'c5-u01',
    pfad: 'c5',
    thema: 'bronsted',
    hilfsmittel: 'ohne',
    stufe: 1,
    titel: 'Protolysegleichungen',
    text: 'Salpetersäure und Ammoniak werden jeweils in Wasser gegeben.',
    teile: [
      {
        frage: 'Formuliere die Gleichung für die Reaktion von Salpetersäure mit Wasser und benenne die korrespondierenden Säure-Base-Paare.',
        schritte: [
          { titel: 'Wer gibt das Proton ab?', text: t`Salpetersäure ist eine starke Säure und gibt ein Proton an Wasser ab.` },
          { titel: 'Gleichung', text: t`$\text{HNO}_3 + \text{H}_2\text{O} \rightarrow \text{NO}_3^- + \text{H}_3\text{O}^+$` },
        ],
        ergebnis: t`Paare: $\text{HNO}_3 / \text{NO}_3^-$ und $\text{H}_3\text{O}^+ / \text{H}_2\text{O}$`,
      },
      {
        frage: 'Formuliere die Gleichung für Ammoniak mit Wasser. Welche Rolle spielt Wasser hier?',
        schritte: [{ titel: 'Ammoniak nimmt ein Proton auf', text: t`$\text{NH}_3 + \text{H}_2\text{O} \rightleftharpoons \text{NH}_4^+ + \text{OH}^-$` }],
        ergebnis: 'Wasser ist hier die Säure (Protonendonator). Zusammen mit dem ersten Teil zeigt das: Wasser ist ein Ampholyt.',
      },
    ],
  },
  {
    id: 'c5-u02',
    pfad: 'c5',
    thema: 'ph-berechnen',
    hilfsmittel: 'ohne',
    stufe: 1,
    titel: 'pH-Werte ohne Taschenrechner',
    text: 'Alle Lösungen haben 25 °C.',
    teile: [
      { frage: 'Berechne den pH-Wert von Salzsäure mit c = 0,01 mol/l.', schritte: [{ titel: 'Starke Säure', text: t`$c(\text{H}_3\text{O}^+) = 10^{-2}$ mol/l, $\text{pH} = -\lg 10^{-2}$` }], ergebnis: 'pH = 2' },
      { frage: 'Berechne den pH-Wert von Natronlauge mit c = 0,1 mol/l.', schritte: [{ titel: 'Starke Base', text: t`$c(\text{OH}^-) = 10^{-1}$ mol/l, $\text{pOH} = 1$` }, { titel: 'Umrechnen', text: t`$\text{pH} = 14 - \text{pOH}$` }], ergebnis: 'pH = 13' },
      {
        frage: '10 ml der Salzsäure aus Teil a werden mit Wasser auf 1 l aufgefüllt. Welchen pH-Wert hat die Lösung?',
        schritte: [{ titel: 'Verdünnung', text: t`Das Volumen steigt auf das 100-Fache, die Konzentration sinkt auf $10^{-4}$ mol/l.` }],
        ergebnis: 'pH = 4',
      },
    ],
  },
  {
    id: 'c5-u03',
    pfad: 'c5',
    thema: 'titration',
    hilfsmittel: 'ohne',
    stufe: 2,
    titel: 'Titrationskurve auswerten',
    text: 'Eine Lösung von 20 ml Essigsäure wird mit Natronlauge (c = 0,1 mol/l) titriert. Die Abbildung zeigt die gemessene Titrationskurve.',
    grafik: { x: [0, 20], y: [0, 14], achseX: 'V(NaOH) in mL', achseY: 'pH', kurven: [{ f: essig20, farbe: P }], punkte: [{ x: 10, y: essig20(10), farbe: G, label: 'ÄP' }] },
    teile: [
      {
        frage: 'Bestimme die Stoffmengenkonzentration der Essigsäure.',
        schritte: [
          { titel: 'Äquivalenzpunkt ablesen', text: 'Der steile Sprung liegt bei V(NaOH) = 10 ml.' },
          { titel: 'Stoffmenge Natronlauge', text: t`$n = c \cdot V = 0{,}1\ \tfrac{\text{mol}}{\text{l}} \cdot 0{,}010\ \text{l} = 0{,}001\ \text{mol}$` },
          { titel: 'Am ÄP gilt n(Säure) = n(Base)', text: t`$c = \frac{0{,}001\ \text{mol}}{0{,}020\ \text{l}}$` },
        ],
        ergebnis: 'c(Essigsäure) = 0,05 mol/l',
      },
      {
        frage: 'Ermittle den pKs-Wert der Essigsäure aus der Kurve.',
        schritte: [
          { titel: 'Halbäquivalenzpunkt', text: 'Bei 5 ml ist die Hälfte der Essigsäure zu Acetat umgesetzt: c(HA) = c(A⁻).' },
          { titel: 'Ks-Gesetz', text: t`$K_S = \frac{c(\text{A}^-) \cdot c(\text{H}_3\text{O}^+)}{c(\text{HA})} = c(\text{H}_3\text{O}^+)$, also $\text{p}K_S = \text{pH}$` },
        ],
        ergebnis: 'Ablesen bei 5 ml: pKs ≈ 4,8 (Literatur 4,75)',
      },
      {
        frage: 'Erkläre, warum der Äquivalenzpunkt im basischen Bereich liegt, und wähle einen geeigneten Indikator: Methylorange (3,1 bis 4,4), Bromthymolblau (6,0 bis 7,6) oder Phenolphthalein (8,2 bis 10,0).',
        schritte: [
          { titel: 'Was liegt am ÄP vor?', text: t`Natriumacetat-Lösung. Acetat ist eine schwache Base: $\text{CH}_3\text{COO}^- + \text{H}_2\text{O} \rightleftharpoons \text{CH}_3\text{COOH} + \text{OH}^-$` },
          { titel: 'Indikator', text: 'Der Umschlagbereich muss im pH-Sprung um den ÄP (pH ≈ 8,6) liegen.' },
        ],
        ergebnis: 'Phenolphthalein',
      },
    ],
  },
  {
    id: 'c5-u04',
    pfad: 'c5',
    thema: 'salze',
    hilfsmittel: 'ohne',
    stufe: 2,
    titel: 'Salze im Haushalt',
    text: 'Soda (Natriumcarbonat) wird als Reiniger verwendet, Ammoniumchlorid steckt in Salmiakpastillen.',
    teile: [
      {
        frage: 'Begründe mit einer Gleichung, ob eine Sodalösung sauer oder basisch reagiert.',
        schritte: [
          { titel: 'Welche Ionen reagieren?', text: 'Na⁺ reagiert nicht mit Wasser. Carbonat ist eine Base.' },
          { titel: 'Gleichung', text: t`$\text{CO}_3^{2-} + \text{H}_2\text{O} \rightleftharpoons \text{HCO}_3^- + \text{OH}^-$` },
        ],
        ergebnis: 'basisch, weil OH⁻-Ionen entstehen',
      },
      {
        frage: 'Begründe ebenso für eine Ammoniumchlorid-Lösung.',
        schritte: [{ titel: 'Ammonium ist eine schwache Säure', text: t`$\text{NH}_4^+ + \text{H}_2\text{O} \rightleftharpoons \text{NH}_3 + \text{H}_3\text{O}^+$, Cl⁻ reagiert praktisch nicht.` }],
        ergebnis: 'sauer, weil H₃O⁺-Ionen entstehen',
      },
    ],
  },
  {
    id: 'c5-u05',
    pfad: 'c5',
    thema: 'nachweise',
    hilfsmittel: 'ohne',
    stufe: 2,
    titel: 'Unbekanntes Salz',
    text: 'Ein weißes Salz wird in Wasser gelöst und auf zwei Reagenzgläser verteilt.\nProbe 1: Mit Bariumchlorid-Lösung entsteht ein weißer Niederschlag.\nProbe 2: Mit Natronlauge erwärmt, färbt sich ein darübergehaltenes feuchtes Indikatorpapier blau.',
    teile: [
      {
        frage: 'Formuliere die Gleichungen für beide Nachweise.',
        schritte: [
          { titel: 'Probe 1: Fällung', text: t`$\text{Ba}^{2+} + \text{SO}_4^{2-} \rightarrow \text{BaSO}_4 \downarrow$` },
          { titel: 'Probe 2: Ammoniak entweicht', text: t`$\text{NH}_4^+ + \text{OH}^- \rightarrow \text{NH}_3 \uparrow + \text{H}_2\text{O}$` },
        ],
        ergebnis: 'Sulfat und Ammonium sind nachgewiesen.',
      },
      {
        frage: 'Um welches Salz handelt es sich?',
        schritte: [{ titel: 'Ionen kombinieren', text: 'Zwei NH₄⁺ gleichen die Ladung eines SO₄²⁻ aus.' }],
        ergebnis: t`Ammoniumsulfat, $(\text{NH}_4)_2\text{SO}_4$`,
      },
    ],
  },
  {
    id: 'c5-u06',
    pfad: 'c5',
    thema: 'titration',
    hilfsmittel: 'mit',
    stufe: 2,
    titel: 'Wie sauer ist Haushaltsessig?',
    text: '10 ml Haushaltsessig werden mit Wasser auf 100 ml aufgefüllt. 20 ml dieser Lösung werden mit Natronlauge (c = 0,1 mol/l) gegen Phenolphthalein titriert. Verbrauch: 16,8 ml. M(Essigsäure) = 60,05 g/mol.',
    teile: [
      {
        frage: 'Berechne die Stoffmengenkonzentration der Essigsäure im Haushaltsessig.',
        schritte: [
          { titel: 'Stoffmenge in der Probe', text: t`$n = 0{,}1\ \tfrac{\text{mol}}{\text{l}} \cdot 0{,}0168\ \text{l} = 1{,}68 \cdot 10^{-3}\ \text{mol}$ in 20 ml` },
          { titel: 'Auf 100 ml hochrechnen', text: t`$5 \cdot 1{,}68 \cdot 10^{-3}\ \text{mol} = 8{,}4 \cdot 10^{-3}\ \text{mol}$, die stammen aus 10 ml Essig.` },
          { titel: 'Konzentration', text: t`$c = \frac{8{,}4 \cdot 10^{-3}\ \text{mol}}{0{,}010\ \text{l}}$` },
        ],
        ergebnis: 'c = 0,84 mol/l',
      },
      {
        frage: 'Berechne die Massenkonzentration in g/l und vergleiche mit der Angabe „5 % Säure“ auf dem Etikett (Dichte ≈ 1 g/ml).',
        schritte: [
          { titel: 'Massenkonzentration', text: t`$\beta = c \cdot M = 0{,}84 \cdot 60{,}05\ \tfrac{\text{g}}{\text{l}} \approx 50{,}4\ \tfrac{\text{g}}{\text{l}}$` },
          { titel: 'Massenanteil', text: '1 l Essig wiegt etwa 1000 g, davon 50,4 g Essigsäure.' },
        ],
        ergebnis: 'etwa 50 g/l, also rund 5 %: Die Angabe stimmt.',
      },
    ],
  },
  {
    id: 'c5-u07',
    pfad: 'c5',
    thema: 'ph-berechnen',
    hilfsmittel: 'mit',
    stufe: 2,
    lk: true,
    titel: 'Ameisensäure',
    text: 'Ameisensäure (pKs = 3,75) wird als Entkalker verwendet. Gegeben ist eine Lösung mit c₀ = 0,1 mol/l.',
    teile: [
      {
        frage: 'Berechne den pH-Wert der Lösung.',
        schritte: [
          { titel: 'Schwache Säure', text: t`$\text{pH} = \frac{1}{2}(\text{p}K_S - \lg c_0) = \frac{1}{2}(3{,}75 + 1)$` },
        ],
        ergebnis: 'pH ≈ 2,38',
      },
      {
        frage: 'Berechne, wie viel Prozent der Ameisensäure-Moleküle protolysiert sind.',
        schritte: [
          { titel: 'Oxonium-Konzentration', text: t`$c(\text{H}_3\text{O}^+) = 10^{-2{,}375} \approx 4{,}2 \cdot 10^{-3}$ mol/l` },
          { titel: 'Protolysegrad', text: t`$\alpha = \frac{4{,}2 \cdot 10^{-3}}{0{,}1}$` },
        ],
        ergebnis: 'etwa 4,2 % (mit der Näherung gerechnet)',
      },
    ],
  },
  {
    id: 'c5-u08',
    pfad: 'c5',
    thema: 'puffer',
    hilfsmittel: 'mit',
    stufe: 3,
    lk: true,
    titel: 'Acetatpuffer im Test',
    text: '1 l Pufferlösung enthält 0,1 mol Essigsäure und 0,1 mol Natriumacetat (pKs = 4,75).',
    teile: [
      { frage: 'Berechne den pH-Wert des Puffers.', schritte: [{ titel: 'Henderson-Hasselbalch', text: t`$\text{pH} = 4{,}75 + \lg \frac{0{,}1}{0{,}1}$` }], ergebnis: 'pH = 4,75' },
      {
        frage: 'Zum Puffer werden 0,01 mol HCl gegeben (Volumen bleibt 1 l). Berechne den neuen pH-Wert.',
        schritte: [
          { titel: 'Reaktion', text: t`$\text{CH}_3\text{COO}^- + \text{H}_3\text{O}^+ \rightarrow \text{CH}_3\text{COOH} + \text{H}_2\text{O}$` },
          { titel: 'Neue Stoffmengen', text: 'Acetat: 0,1 − 0,01 = 0,09 mol, Essigsäure: 0,1 + 0,01 = 0,11 mol' },
          { titel: 'Einsetzen', text: t`$\text{pH} = 4{,}75 + \lg \frac{0{,}09}{0{,}11}$` },
        ],
        ergebnis: 'pH ≈ 4,66',
      },
      {
        frage: 'Vergleiche mit 0,01 mol HCl in 1 l reinem Wasser.',
        schritte: [{ titel: 'Ohne Puffer', text: t`$c(\text{H}_3\text{O}^+) = 0{,}01$ mol/l, pH = 2, also ein Sprung von 7 auf 2.` }],
        ergebnis: 'Der pH-Wert des Puffers ändert sich nur um 0,09, der von reinem Wasser um 5.',
      },
    ],
  },
];
