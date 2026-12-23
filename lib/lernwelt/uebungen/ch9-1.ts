import type { Uebung } from './typen';

// Aufgabenpaket Kl. 9 · Saure, basische und neutrale Lösungen. Aufbau wie in Prüfungen (Einleitung, Materialien,
// Operatoren, BE), Schwierigkeit Kl. 9. Drei ganze Aufgaben statt vieler kleiner. Eigene Texte, keine Übernahmen.
// Messreihe in u13 gerechnet: 20 ml Salzsäure 0,1 mol/l mit Natronlauge 0,1 mol/l, ideale Ionenleitfähigkeiten, gerundet.
const t = String.raw;

export const UEBUNGEN_CH9_1: Uebung[] = [
  {
    id: 'ch9-1-u11',
    pfad: 'ch9-1',
    thema: 'hydroxide',
    hilfsmittel: 'ohne',
    stufe: 2,
    titel: 'Rohrreiniger',
    text: 'Verstopfte Abflüsse lassen sich mit festem Rohrreiniger öffnen. Er wirkt schnell, ist aber gefährlich.',
    material: [
      { titel: 'Aus der Produktbeschreibung', text: 'Weißes Granulat, enthält Natriumhydroxid. Behälter dicht verschlossen halten. Löffelweise in den Abfluss geben, dann mit wenig kaltem Wasser nachspülen. Vorsicht: Die Mischung wird sehr heiß. Nicht mit den Augen und der Haut in Berührung bringen.' },
      { titel: 'Versuch mit einer Spatelspitze Rohrreiniger in Wasser', tabelle: [['', 'vorher', 'nachher'], ['Temperatur', '20 °C', '34 °C'], ['Lampe am Leitfähigkeitsprüfer', 'aus', 'leuchtet hell'], ['Universalindikator', 'grün', 'violett']] },
    ],
    teile: [
      {
        frage: 'Nenne drei Eigenschaften von Natriumhydroxid oder seiner Lösung, die sich aus M 2 ablesen lassen.',
        punkte: ['Lösen ist exotherm (wird warm)', 'Lösung leitet den Strom', 'Lösung ist stark basisch'],
        schritte: [{ titel: 'Zeile für Zeile', text: 'Jede Zeile der Tabelle steht für eine Eigenschaft.' }],
        ergebnis: 'Das Lösen ist exotherm. Die Lösung leitet den elektrischen Strom. Die Lösung ist stark basisch.',
      },
      {
        frage: 'Stelle die Gleichung für das Lösen von Natriumhydroxid in Wasser auf und erkläre damit, warum die Lampe erst nachher leuchtet.',
        punkte: ['Formeln und Pfeil richtig', 'Ionen mit richtiger Ladung', 'Vorher kaum bewegliche Ionen', 'Nachher viele frei bewegliche Ionen'],
        schritte: [
          { titel: 'Dissoziation', text: t`$\text{NaOH}(s) \rightarrow \text{Na}^+(aq) + \text{OH}^-(aq)$` },
          { titel: 'Vorher und nachher', text: 'Reines Wasser enthält kaum Ionen. Im festen Stoff sitzen die Ionen fest im Gitter.' },
        ],
        ergebnis: t`$\text{NaOH}(s) \rightarrow \text{Na}^+(aq) + \text{OH}^-(aq)$. Erst in der Lösung gibt es viele frei bewegliche Ionen, die Ladung transportieren.`,
      },
      {
        frage: 'Begründe die Hinweise „dicht verschlossen halten“ und „löffelweise“ aus M 1.',
        punkte: ['Zieht Wasser aus der Luft an', 'Folge: verklumpt oder zerfließt', 'Beim Lösen wird viel Wärme frei', 'Folge: ätzende Lösung kann spritzen'],
        schritte: [
          { titel: 'Dicht verschlossen', text: 'Denk an die Plätzchen, die offen an der Luft liegen.' },
          { titel: 'Löffelweise', text: 'Schau auf die Temperatur in M 2. Dort war es nur eine Spatelspitze.' },
        ],
        ergebnis: 'Natriumhydroxid zieht Wasser aus der Luft an und verklumpt oder zerfließt. Beim Lösen wird viel Wärme frei: Bei großen Mengen kann die ätzende Lösung heftig sieden und spritzen.',
      },
      {
        frage: 'Ein Schüler schlägt vor, statt Rohrreiniger festes Kaliumhydroxid zu nehmen. Beurteile, ob die Lösung ebenfalls basisch wäre.',
        punkte: ['Ja, ebenfalls basisch', t`Gleichung oder $\text{OH}^-$ aus $\text{KOH}$ genannt`, t`$\text{OH}^-$ ist entscheidend, nicht das Metall-Ion`],
        schritte: [{ titel: 'Gleichung aufstellen', text: t`$\text{KOH}(s) \rightarrow \text{K}^+(aq) + \text{OH}^-(aq)$` }],
        ergebnis: t`Ja. Auch Kaliumhydroxid setzt beim Lösen Hydroxid-Ionen $\text{OH}^-$ frei. Sie machen die Lösung basisch, das Metall-Ion spielt dafür keine Rolle.`,
      },
    ],
  },
  {
    id: 'ch9-1-u12',
    pfad: 'ch9-1',
    thema: 'natronlauge',
    hilfsmittel: 'ohne',
    stufe: 2,
    titel: 'Vier Flaschen ohne Etikett',
    text: 'In der Chemiesammlung stehen vier Flaschen mit farblosen Flüssigkeiten. Die Etiketten sind abgefallen. Es sind Salzsäure, Natronlauge, Kochsalzlösung und destilliertes Wasser.',
    material: [
      { titel: 'Testergebnisse', tabelle: [['Flasche', 'Phenolphthalein', 'Leitfähigkeit'], ['A', 'farblos', 'hoch'], ['B', 'pink', 'hoch'], ['C', 'farblos', 'fast null'], ['D', 'farblos', 'hoch']] },
    ],
    teile: [
      {
        frage: 'Gib an, welche zwei Flaschen sich mit M 1 sicher zuordnen lassen, und begründe.',
        punkte: ['B ist Natronlauge', 'Begründung: nur sie färbt Phenolphthalein pink', 'C ist destilliertes Wasser', 'Begründung: kaum Ionen, leitet kaum'],
        schritte: [
          { titel: 'Phenolphthalein', text: 'Es wird nur in basischen Lösungen pink.' },
          { titel: 'Leitfähigkeit', text: 'Ohne Ionen leitet eine Flüssigkeit kaum.' },
        ],
        ergebnis: 'B ist Natronlauge: Nur sie ist basisch. C ist destilliertes Wasser: Es enthält kaum Ionen.',
      },
      {
        frage: 'Erkläre, warum A und D mit diesen beiden Tests nicht zu unterscheiden sind.',
        punkte: ['Übrig sind Salzsäure und Kochsalzlösung', 'Phenolphthalein ist in beiden farblos', 'Beide enthalten viele bewegliche Ionen'],
        schritte: [{ titel: 'Was bleibt übrig?', text: 'Salzsäure und Kochsalzlösung. Vergleiche ihren pH-Wert und ihre Ionen.' }],
        ergebnis: 'Übrig sind Salzsäure (sauer) und Kochsalzlösung (neutral). Phenolphthalein ist in beiden farblos, und beide enthalten viele bewegliche Ionen.',
      },
      {
        frage: 'Entwickle einen Versuch, mit dem man A und D unterscheiden kann. Beschreibe die Durchführung und die erwarteten Beobachtungen.',
        punkte: ['Passender Indikator, z. B. Universalindikator', 'Durchführung mit kleinen Proben beschrieben', 'Beobachtung: rot bei Salzsäure', 'Beobachtung: grün bei Kochsalzlösung'],
        schritte: [{ titel: 'Idee', text: 'Du brauchst einen Indikator, der zwischen sauer und neutral die Farbe wechselt.' }],
        ergebnis: 'Von beiden Flüssigkeiten eine kleine Probe in je ein Reagenzglas geben und einige Tropfen Universalindikator zufügen. Rot: Salzsäure. Grün: Kochsalzlösung. Dabei Schutzbrille tragen und nie kosten.',
      },
    ],
  },
  {
    id: 'ch9-1-u13',
    pfad: 'ch9-1',
    thema: 'neutralisation',
    hilfsmittel: 'mit',
    stufe: 3,
    titel: 'Saures Abwasser neutralisieren',
    text: 'In einem Labor fallen Reste von Salzsäure an. Bevor sie in den Abfluss dürfen, müssen sie neutral sein. Eine Schülergruppe untersucht den Vorgang im Kleinen.',
    material: [
      { titel: 'Natronlauge wird zu 20 ml verdünnter Salzsäure gegeben', tabelle: [['Natronlauge in ml', '0', '5', '10', '15', '20', '25', '30'], ['pH-Wert', '1,0', '1,2', '1,5', '1,8', '7,0', '12,0', '12,3'], ['Leitfähigkeit in mS/cm', '43', '28', '18', '11', '6', '8', '10']] },
    ],
    teile: [
      {
        frage: 'Stelle die Reaktionsgleichung auf und benenne das entstehende Salz.',
        punkte: ['Ausgangsstoffe richtig', 'Produkte richtig', 'Natriumchlorid benannt'],
        schritte: [{ titel: 'Rezept', text: 'Säure und Lauge hinschreiben, links H und OH vergleichen, rechts Salz und Wasser.' }],
        ergebnis: t`$\text{HCl} + \text{NaOH} \rightarrow \text{NaCl} + \text{H}_2\text{O}$. Es entsteht Natriumchlorid.`,
      },
      {
        frage: 'Zeichne ein Diagramm: Leitfähigkeit in Abhängigkeit vom Volumen der Natronlauge. Lies das Volumen am Neutralpunkt ab.',
        punkte: ['Achsen beschriftet, mit Einheiten', 'Punkte richtig eingetragen', 'Verlauf fällt, dann steigt er', '20 ml abgelesen'],
        schritte: [
          { titel: 'Achsen', text: 'x-Achse: Natronlauge von 0 bis 30 ml. y-Achse: Leitfähigkeit von 0 bis 45 mS/cm.' },
          { titel: 'Punkte', text: 'Werte eintragen und verbinden: erst fallend, dann steigend.' },
        ],
        ergebnis: 'Die Kurve fällt von 43 auf 6 mS/cm und steigt danach leicht. Das Minimum liegt bei 20 ml, dort ist der pH-Wert 7.',
      },
      {
        frage: 'Erkläre den Verlauf der Leitfähigkeit bis 20 ml und danach mit den Teilchen in der Lösung.',
        punkte: [t`$\text{H}_3\text{O}^+$ reagieren mit $\text{OH}^-$ zu Wasser`, t`An ihre Stelle treten $\text{Na}^+$`, t`$\text{H}_3\text{O}^+$ leiten besser als $\text{Na}^+$`, t`Danach bleiben $\text{Na}^+$ und $\text{OH}^-$ in der Lösung`, 'Deshalb steigt die Leitfähigkeit wieder'],
        schritte: [
          { titel: 'Bis 20 ml', text: t`$\text{H}_3\text{O}^+ + \text{OH}^- \rightarrow 2\,\text{H}_2\text{O}$. Für jedes verschwundene $\text{H}_3\text{O}^+$ kommt ein $\text{Na}^+$ dazu.` },
          { titel: 'Nach 20 ml', text: t`Es gibt keine überschüssigen $\text{H}_3\text{O}^+$ mehr, mit denen $\text{OH}^-$ reagieren könnte.` },
        ],
        ergebnis: t`Bis 20 ml werden die sehr beweglichen $\text{H}_3\text{O}^+$ durch die langsameren $\text{Na}^+$ ersetzt, die Leitfähigkeit sinkt. Danach bleiben zugegebene $\text{Na}^+$ und $\text{OH}^-$ in der Lösung, sie steigt wieder.`,
      },
      {
        frage: 'Jemand behauptet: „Am Neutralpunkt ist nur noch Wasser im Glas.“ Beurteile die Aussage und nenne einen Versuch, der das zeigt.',
        punkte: ['Aussage ist falsch', t`Leitfähigkeit nicht null, also $\text{Na}^+$ und $\text{Cl}^-$ da`, 'Versuch: eindampfen, Salz bleibt zurück'],
        schritte: [{ titel: 'Messwert prüfen', text: 'Wie groß ist die Leitfähigkeit bei 20 ml? Was sagt das über Ionen?' }],
        ergebnis: t`Die Aussage ist falsch. Die Leitfähigkeit ist nicht null, also sind noch Ionen da: $\text{Na}^+$ und $\text{Cl}^-$. Dampft man die Lösung ein, bleibt weißes Kochsalz zurück.`,
      },
      {
        frage: 'In einem anderen Behälter ist Schwefelsäure. Stelle die Gleichung für die Neutralisation mit Natronlauge auf und begründe, warum man doppelt so viele Natriumhydroxid-Teilchen wie Säureteilchen braucht.',
        punkte: ['Formeln der Ausgangsstoffe richtig', 'Produkte richtig', 'Gleichung ausgeglichen', t`Zwei Protonen brauchen zwei $\text{OH}^-$`],
        schritte: [{ titel: 'Protonen zählen', text: t`Ein $\text{H}_2\text{SO}_4$ kann zwei Protonen abgeben.` }],
        ergebnis: t`$\text{H}_2\text{SO}_4 + 2\,\text{NaOH} \rightarrow \text{Na}_2\text{SO}_4 + 2\,\text{H}_2\text{O}$. Jedes der zwei Protonen braucht ein eigenes $\text{OH}^-$.`,
      },
    ],
  },
];
