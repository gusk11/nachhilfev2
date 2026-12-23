import type { Uebung } from './typen';

// Aufgabenpaket Kl. 9 · Saure, basische und neutrale Lösungen. Nach Art von Klassenarbeiten neu gebaut,
// Lösungswege folgen den Rezepten im Pfad. Fakten in lernwelt/pruefung/ch9-1.md.

const t = String.raw;

export const UEBUNGEN_CH9_1: Uebung[] = [
  {
    id: 'ch9-1-u01',
    pfad: 'ch9-1',
    thema: 'indikatoren',
    hilfsmittel: 'ohne',
    stufe: 1,
    titel: 'Lösungen aus dem Haushalt',
    text: 'Fünf Lösungen werden mit Universalindikator geprüft: Essig (pH 3), Leitungswasser (pH 7), Waschmittellösung (pH 10), Magensaft (pH 1), Backpulverlösung (pH 8).',
    teile: [
      {
        frage: 'Ordne die Lösungen nach steigendem pH-Wert und gib jeweils an, ob sie sauer, neutral oder basisch sind.',
        schritte: [{ titel: 'Sortieren', text: 'pH 1, 3, 7, 8, 10' }, { titel: 'Einteilen', text: 'unter 7 sauer, 7 neutral, über 7 basisch' }],
        ergebnis: 'Magensaft (sauer) < Essig (sauer) < Leitungswasser (neutral) < Backpulverlösung (basisch) < Waschmittellösung (basisch)',
      },
      {
        frage: 'Wie viel-mal so viele Oxonium-Ionen enthält Magensaft im Vergleich zu Essig?',
        schritte: [{ titel: 'Differenz', text: '3 − 1 = 2' }, { titel: 'Faktor', text: t`$10^2 = 100$` }],
        ergebnis: t`Magensaft enthält 100-mal so viele $\text{H}_3\text{O}^+$.`,
      },
      {
        frage: 'Welche Farbe zeigt Phenolphthalein in Essig und in der Waschmittellösung?',
        schritte: [{ titel: 'Umschlag', text: 'Phenolphthalein schlägt erst bei etwa pH 8 bis 10 nach pink um.' }],
        ergebnis: 'Essig: farblos · Waschmittellösung: pink',
      },
    ],
  },
  {
    id: 'ch9-1-u02',
    pfad: 'ch9-1',
    thema: 'hydroxide',
    hilfsmittel: 'ohne',
    stufe: 1,
    titel: 'Dissoziationsgleichungen',
    text: 'Die folgenden Hydroxide werden in Wasser gelöst: Lithiumhydroxid, Strontiumhydroxid, Kaliumhydroxid.',
    teile: [
      {
        frage: 'Gib die Formeln der Hydroxide an.',
        schritte: [{ titel: 'Ladungen', text: t`Li und K: 1. Hauptgruppe, also $\text{Li}^+$, $\text{K}^+$. Sr: 2. Hauptgruppe, also $\text{Sr}^{2+}$.` }],
        ergebnis: t`$\text{LiOH}$, $\text{Sr(OH)}_2$, $\text{KOH}$`,
      },
      {
        frage: 'Stelle die Dissoziationsgleichungen auf.',
        schritte: [{ titel: 'Ionen mit (aq)', text: 'Anzahl der OH⁻ als Zahl vor das Ion' }],
        ergebnis: t`$\text{LiOH}(s) \rightarrow \text{Li}^+(aq) + \text{OH}^-(aq)$ · $\text{Sr(OH)}_2(s) \rightarrow \text{Sr}^{2+}(aq) + 2\,\text{OH}^-(aq)$ · $\text{KOH}(s) \rightarrow \text{K}^+(aq) + \text{OH}^-(aq)$`,
      },
      {
        frage: 'Begründe, warum alle drei Lösungen basisch sind.',
        schritte: [{ titel: 'Gemeinsames Teilchen', text: 'Alle Gleichungen haben dasselbe Ion auf der rechten Seite.' }],
        ergebnis: t`Beim Lösen entstehen jeweils Hydroxid-Ionen $\text{OH}^-$, das Merkmal basischer Lösungen.`,
      },
    ],
  },
  {
    id: 'ch9-1-u03',
    pfad: 'ch9-1',
    thema: 'natronlauge',
    hilfsmittel: 'ohne',
    stufe: 2,
    titel: 'Versuch: Natriumhydroxid lösen',
    text: 'Einige Plätzchen Natriumhydroxid werden in ein Becherglas mit Wasser (20 °C) gegeben. Thermometer und Leitfähigkeitsprüfer stecken in der Lösung, danach wird Universalindikator zugegeben.',
    teile: [
      {
        frage: 'Nenne die drei Beobachtungen.',
        schritte: [{ titel: 'Thermometer, Lampe, Indikator', text: 'Jedes Messgerät zeigt eine Eigenschaft.' }],
        ergebnis: 'Die Temperatur steigt deutlich, die Lampe leuchtet, der Indikator färbt sich violett.',
      },
      {
        frage: 'Erkläre die Leitfähigkeit auf Teilchenebene.',
        schritte: [{ titel: 'Vorher', text: 'Im Ionenkristall sitzen Na⁺ und OH⁻ fest.' }, { titel: 'Nachher', text: 'Wassermoleküle lösen und umhüllen die Ionen.' }],
        ergebnis: t`In der Lösung sind die Ionen $\text{Na}^+$ und $\text{OH}^-$ frei beweglich und transportieren die Ladung.`,
      },
      {
        frage: 'Nenne zwei Schutzmaßnahmen für diesen Versuch und begründe.',
        schritte: [{ titel: 'Gefahr', text: 'Natriumhydroxid und Natronlauge sind ätzend.' }],
        ergebnis: 'Schutzbrille (Augen werden schon durch Spritzer schwer verletzt) und Schutzhandschuhe (ätzt die Haut). Plätzchen nur mit Spatel anfassen.',
      },
    ],
  },
  {
    id: 'ch9-1-u04',
    pfad: 'ch9-1',
    thema: 'neutralisation',
    hilfsmittel: 'ohne',
    stufe: 2,
    titel: 'Neutralisationsgleichungen',
    text: 'Stelle jeweils die Reaktionsgleichung auf und benenne das entstehende Salz.',
    teile: [
      {
        frage: 'Salpetersäure reagiert mit Kalilauge.',
        schritte: [{ titel: 'Formeln', text: t`$\text{HNO}_3$ und $\text{KOH}$: je ein H und ein OH⁻` }],
        ergebnis: t`$\text{HNO}_3 + \text{KOH} \rightarrow \text{KNO}_3 + \text{H}_2\text{O}$ · Kaliumnitrat`,
      },
      {
        frage: 'Salzsäure reagiert mit Calciumhydroxid-Lösung (Kalkwasser).',
        schritte: [{ titel: 'Ausgleichen', text: t`$\text{Ca(OH)}_2$ hat zwei OH⁻, also braucht man $2\,\text{HCl}$.` }],
        ergebnis: t`$2\,\text{HCl} + \text{Ca(OH)}_2 \rightarrow \text{CaCl}_2 + 2\,\text{H}_2\text{O}$ · Calciumchlorid`,
      },
      {
        frage: 'Phosphorsäure reagiert mit Natronlauge vollständig.',
        schritte: [{ titel: 'Ausgleichen', text: t`$\text{H}_3\text{PO}_4$ hat drei H, also $3\,\text{NaOH}$.` }, { titel: 'Salz', text: t`$3\,\text{Na}^+$ und $\text{PO}_4^{3-}$` }],
        ergebnis: t`$\text{H}_3\text{PO}_4 + 3\,\text{NaOH} \rightarrow \text{Na}_3\text{PO}_4 + 3\,\text{H}_2\text{O}$ · Natriumphosphat`,
      },
    ],
  },
  {
    id: 'ch9-1-u05',
    pfad: 'ch9-1',
    thema: 'neutralisation',
    hilfsmittel: 'ohne',
    stufe: 3,
    titel: 'Neutralisation verfolgen',
    text: 'Zu 20 ml Salzsäure mit einigen Tropfen Universalindikator wird in kleinen Portionen Natronlauge gegeben. Dabei werden Temperatur und Leitfähigkeit gemessen. Nach 20 ml Natronlauge ist die Lösung grün.',
    teile: [
      {
        frage: 'Beschreibe die Farbänderung des Indikators während der Zugabe.',
        schritte: [{ titel: 'Start und Ende', text: 'Salzsäure ist stark sauer, am Ende ist die Lösung neutral, danach basisch.' }],
        ergebnis: 'Von rot über orange und gelb zu grün (neutral). Bei weiterer Zugabe wird die Lösung blau bis violett.',
      },
      {
        frage: 'Erkläre, warum die Temperatur steigt, und gib die Gleichung der ablaufenden Reaktion in Ionenschreibweise an.',
        schritte: [{ titel: 'Reagierende Teilchen', text: t`Nur $\text{H}_3\text{O}^+$ und $\text{OH}^-$ reagieren, $\text{Na}^+$ und $\text{Cl}^-$ schauen zu.` }],
        ergebnis: t`$\text{H}_3\text{O}^+ + \text{OH}^- \rightarrow 2\,\text{H}_2\text{O}$. Die Neutralisation ist exotherm: Es wird Wärme frei.`,
      },
      {
        frage: 'Erkläre, warum die Leitfähigkeit bis zum Neutralpunkt sinkt und danach wieder steigt.',
        schritte: [
          { titel: 'Bis zum Neutralpunkt', text: t`Die besonders beweglichen $\text{H}_3\text{O}^+$ werden zu Wasser, an ihre Stelle treten die langsameren $\text{Na}^+$.` },
          { titel: 'Danach', text: t`Überschüssige $\text{OH}^-$ (ebenfalls sehr beweglich) und $\text{Na}^+$ kommen hinzu.` },
        ],
        ergebnis: 'Minimum der Leitfähigkeit am Neutralpunkt, davor Abnahme, danach Zunahme.',
      },
    ],
  },
  {
    id: 'ch9-1-u06',
    pfad: 'ch9-1',
    thema: 'salze',
    hilfsmittel: 'ohne',
    stufe: 2,
    titel: 'Salzformeln',
    text: 'Stelle die Formeln der Salze auf.',
    teile: [
      { frage: 'Natriumsulfat', schritte: [{ titel: 'Ionen', text: t`$\text{Na}^+$, $\text{SO}_4^{2-}$, kgV 2` }], ergebnis: t`$\text{Na}_2\text{SO}_4$` },
      { frage: 'Magnesiumphosphat', schritte: [{ titel: 'Ionen', text: t`$\text{Mg}^{2+}$, $\text{PO}_4^{3-}$, kgV 6: 3 Mg, 2 PO₄` }], ergebnis: t`$\text{Mg}_3(\text{PO}_4)_2$` },
      { frage: 'Aluminiumnitrat', schritte: [{ titel: 'Ionen', text: t`$\text{Al}^{3+}$, $\text{NO}_3^-$, kgV 3` }], ergebnis: t`$\text{Al(NO}_3)_3$` },
    ],
  },
];
