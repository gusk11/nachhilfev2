import type { Uebung } from './typen';

// Übungen Elektrochemie im Prüfungsformat, eigene Texte. Werte in lernwelt/pruefung/c7.md.
const t = String.raw;

export const UEBUNGEN_C7: Uebung[] = [
  {
    id: 'c7-u01',
    pfad: 'c7',
    thema: 'galvanische-zelle',
    hilfsmittel: 'mit',
    stufe: 2,
    titel: 'Batterie aus dem Schullabor',
    text: 'Eine Schülergruppe soll aus drei Metallen und ihren Salzlösungen eine galvanische Zelle mit möglichst großer Spannung bauen. Alle Lösungen haben die Konzentration 1 mol/l.',
    material: [
      { titel: 'Standardpotenziale', tabelle: [['Halbzelle', 'E° in V'], [t`$\text{Fe}/\text{Fe}^{2+}$`, '−0,44'], [t`$\text{Cu}/\text{Cu}^{2+}$`, '+0,34'], [t`$\text{Ag}/\text{Ag}^{+}$`, '+0,80']] },
    ],
    teile: [
      {
        frage: 'Wähle die zwei Halbzellen für die größte Spannung aus und berechne die Standardzellspannung.',
        punkte: ['Eisen und Silber gewählt', 'Auswahl begründet', 'Kathode minus Anode', '1,24 V'],
        schritte: [
          { titel: 'Auswahl', text: 'Der Abstand der Potenziale muss möglichst groß sein: Eisen und Silber.' },
          { titel: 'Rechnung', text: t`$U^\circ = 0{,}80\,\text{V} - (-0{,}44\,\text{V}) = 1{,}24\,\text{V}$` },
        ],
        ergebnis: t`Eisen und Silber liefern die größte Spannung, $U^\circ = 1{,}24\,\text{V}$.`,
      },
      {
        frage: 'Stelle die Teilgleichungen und die Gesamtgleichung auf. Ordne Oxidation und Reduktion zu.',
        punkte: ['Oxidation von Eisen', 'Reduktion der Silber-Ionen', 'Elektronen ausgeglichen', 'Gesamtgleichung'],
        schritte: [
          { titel: 'Oxidation', text: t`$\text{Fe} \rightarrow \text{Fe}^{2+} + 2\,\text{e}^-$` },
          { titel: 'Reduktion', text: t`$\text{Ag}^+ + \text{e}^- \rightarrow \text{Ag}$, mal $2$ wegen der Elektronen` },
        ],
        ergebnis: t`$\text{Fe} + 2\,\text{Ag}^+ \rightarrow \text{Fe}^{2+} + 2\,\text{Ag}$`,
      },
      {
        frage: 'Gib das Zelldiagramm an und nenne Anode, Kathode, Minuspol und Pluspol.',
        punkte: ['Anode links, Kathode rechts', 'Striche richtig gesetzt', 'Eisen ist Anode und Minuspol', 'Silber ist Kathode und Pluspol'],
        schritte: [{ titel: 'OMA', text: 'Oxidation, Minuspol und Anode gehören zusammen. Hier ist das Eisen.' }],
        ergebnis: t`$\text{Fe} \mid \text{Fe}^{2+} \parallel \text{Ag}^+ \mid \text{Ag}$. Eisen ist Anode und Minuspol, Silber ist Kathode und Pluspol.`,
      },
      {
        frage: 'Die Gruppe verbindet die beiden Bleche mit einem Draht, vergisst aber die Salzbrücke. Erkläre, warum kein dauerhafter Strom fließt.',
        punkte: ['Eisenseite wird positiv', 'Silberseite wird negativ', 'Ionen können nicht ausgleichen, Elektronenfluss stoppt'],
        schritte: [{ titel: 'Beide Seiten betrachten', text: t`Links entstehen $\text{Fe}^{2+}$-Ionen, rechts verschwinden $\text{Ag}^+$-Ionen.` }],
        ergebnis: 'Die Lösung am Eisen würde positiv, die am Silber negativ geladen. Ohne Salzbrücke gleichen keine Ionen die Ladung aus, darum hört der Elektronenfluss fast sofort auf.',
      },
    ],
  },
];
