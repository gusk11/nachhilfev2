import type { Station } from '@/lib/lernpfade/typen';
import { indikatorFarbe, universal } from '@/lib/lernwelt/chemie';

// Pfad Chemie Kl. 9, LB 1 · Saure, basische und neutrale Lösungen (Lehrplan Gymnasium Sachsen 2025, 9 Ustd.).
// Testlauf für den Aufbau Kl. 7–12 (lernwelt/PLAN-7-12.md): je Station Merke, Animation, Rezept, Aufgaben.
// Fakten gegengeprüft in lernwelt/pruefung/ch9-1.md.

const t = String.raw;

export const CH9_1: Station[] = [
  // ───────────────────────── 1 Indikatoren und pH-Skala
  {
    id: 'indikatoren',
    kapitel: 'Sauer, neutral, basisch',
    titel: 'Indikatoren und pH-Skala',
    kurz: 'Farbe zeigt, wie sauer oder basisch',
    aufgaben: [
      {
        typ: 'info',
        titel: 'Indikatoren',
        text: t`Indikatoren sind Farbstoffe, die ihre Farbe ändern, je nachdem ob eine Lösung sauer, neutral oder basisch ist. Der Universalindikator zeigt viele Farben: rot bis gelb für sauer, grün für neutral, blau bis violett für basisch.`,
        grafik: [{ becher: { farbe: universal(2), label: 'sauer' } }, { becher: { farbe: universal(7), label: 'neutral' } }, { becher: { farbe: universal(12), label: 'basisch' } }],
      },
      { typ: 'animation', titel: 'Die pH-Skala', text: t`Der pH-Wert gibt an, wie sauer oder basisch eine Lösung ist. Achte auf die Balken: Sie zeigen, welche Ionen überwiegen.`, anim: 'ph-skala' },
      {
        typ: 'entdecken',
        titel: 'Drei Indikatoren im Vergleich',
        text: t`Schieb den pH-Wert. Universalindikator, Bromthymolblau und Phenolphthalein schlagen an verschiedenen Stellen um.`,
        regler: [{ name: 'ph', label: '\\text{pH}', min: 0, max: 14, schritt: 1, start: 7 }],
        bild: ({ ph }) => [
          { becher: { farbe: universal(ph), label: 'Universal' } },
          { becher: { farbe: indikatorFarbe('bromthymolblau', ph), label: 'Bromthymolblau' } },
          { becher: { farbe: indikatorFarbe('phenolphthalein', ph), label: 'Phenolphthalein' } },
        ],
        anzeige: ({ ph }) => t`$\text{pH} = ${ph}$: ${ph < 7 ? 'sauer' : ph > 7 ? 'basisch' : 'neutral'}`,
        merke: 'Phenolphthalein ist im Sauren und Neutralen farblos und wird erst im Basischen pink.',
      },
      {
        typ: 'rezept',
        titel: 'pH-Werte vergleichen',
        wann: 'Wenn du sagen sollst, wie viel saurer eine Lösung als eine andere ist.',
        schritte: [
          'Beide pH-Werte ablesen.',
          'Differenz bilden: größerer minus kleinerer pH-Wert.',
          t`Faktor ausrechnen: $10^{\text{Differenz}}$.`,
          t`Die Lösung mit dem kleineren pH-Wert enthält so viel mehr $\text{H}_3\text{O}^+$.`,
        ],
        beispiel: {
          aufgabe: 'Lösung A hat pH 2, Lösung B hat pH 5. Wie viel saurer ist A?',
          loesung: ['pH(A) = 2, pH(B) = 5', 'Differenz: 5 − 2 = 3', t`Faktor: $10^3 = 1000$`, t`A enthält 1000-mal so viele $\text{H}_3\text{O}^+$ wie B.`],
        },
      },
      {
        typ: 'zuordnung',
        frage: 'Ordne die Lösungen aus dem Alltag zu.',
        zeilen: [
          { label: 'Zitronensaft (pH 2)', optionen: ['sauer', 'neutral', 'basisch'], richtig: 0 },
          { label: 'Kochsalzlösung (pH 7)', optionen: ['sauer', 'neutral', 'basisch'], richtig: 1 },
          { label: 'Seifenlauge (pH 10)', optionen: ['sauer', 'neutral', 'basisch'], richtig: 2 },
          { label: 'Rohrreiniger (pH 14)', optionen: ['sauer', 'neutral', 'basisch'], richtig: 2 },
        ],
        tipp: 'Unter 7 sauer, genau 7 neutral, über 7 basisch.',
      },
      {
        typ: 'mc',
        frage: 'Welche Farbe zeigt Universalindikator in einer Lösung mit pH 12?',
        grafik: { becher: { farbe: universal(12), wert: 'pH 12' } },
        optionen: ['blau bis violett', 'grün', 'gelb', 'rot'],
        richtig: 0,
        tipp: 'pH 12 ist stark basisch: das Ende der Skala.',
      },
      { typ: 'eingabe', frage: t`Lösung A hat pH 4, Lösung B pH 6. Wie viel-mal so viele $\text{H}_3\text{O}^+$ enthält A?`, loesung: 100, tipp: t`Differenz 2, also $10^2$.` },
      {
        typ: 'mc',
        frage: 'Was gilt in jeder sauren Lösung?',
        optionen: [t`Es gibt mehr $\text{H}_3\text{O}^+$ als $\text{OH}^-$.`, t`Es gibt keine $\text{OH}^-$.`, t`Es gibt mehr $\text{OH}^-$ als $\text{H}_3\text{O}^+$.`, 'Der pH-Wert ist größer als 7.'],
        richtig: 0,
        tipp: 'Auch in sauren Lösungen gibt es ein paar Hydroxid-Ionen, nur viel weniger.',
      },
    ],
  },

  // ───────────────────────── 2 Natronlauge
  {
    id: 'natronlauge',
    titel: 'Natronlauge',
    kurz: 'Natriumhydroxid in Wasser',
    aufgaben: [
      {
        typ: 'info',
        titel: 'Natriumhydroxid und Natronlauge',
        text: t`Natriumhydroxid $\text{NaOH}$ ist ein weißer, fester Stoff. Er zieht Wasser aus der Luft an und ist stark ätzend. In Wasser löst er sich unter starker Erwärmung: Es entsteht Natronlauge. Natronlauge leitet den elektrischen Strom und hat einen pH-Wert von etwa 13 bis 14.`,
        grafik: { becher: { farbe: universal(13), wert: 'pH 13', label: 'Natronlauge' } },
      },
      { typ: 'animation', titel: 'Was beim Lösen passiert', anim: 'naoh-loesen' },
      {
        typ: 'mc',
        frage: 'Warum leitet Natronlauge den elektrischen Strom?',
        optionen: ['Sie enthält frei bewegliche Ionen.', 'Sie enthält freie Elektronen wie ein Metall.', 'Natriumhydroxid ist ein Metall.', 'Wasser allein leitet sehr gut.'],
        richtig: 0,
        tipp: 'Im Kristall sitzen die Ionen fest, in der Lösung können sie wandern.',
      },
      {
        typ: 'mc',
        frage: 'Natriumhydroxid wird in Wasser gegeben. Was misst das Thermometer?',
        optionen: ['Die Temperatur steigt deutlich.', 'Die Temperatur sinkt.', 'Die Temperatur bleibt gleich.', 'Das Wasser gefriert.'],
        richtig: 0,
        tipp: 'Das Lösen von Natriumhydroxid ist stark exotherm.',
      },
      {
        typ: 'mc',
        frage: 'Was gehört beim Arbeiten mit Natronlauge immer dazu?',
        optionen: ['Schutzbrille und Schutzhandschuhe', 'nur ein Kittel', 'gar nichts, sie ist harmlos', 'eine Gasmaske'],
        richtig: 0,
        tipp: 'Natronlauge ist ätzend, besonders für die Augen.',
      },
      {
        typ: 'zuordnung',
        frage: 'Welche Beobachtung passt zu welcher Eigenschaft von Natronlauge?',
        zeilen: [
          { label: 'Universalindikator wird violett', optionen: ['stark basisch', 'leitet Strom', 'exotherm beim Lösen'], richtig: 0 },
          { label: 'Die Lampe im Stromkreis leuchtet', optionen: ['stark basisch', 'leitet Strom', 'exotherm beim Lösen'], richtig: 1 },
          { label: 'Das Becherglas wird heiß', optionen: ['stark basisch', 'leitet Strom', 'exotherm beim Lösen'], richtig: 2 },
        ],
        tipp: 'Farbe = pH, Lampe = Ionen, Wärme = Energie.',
      },
    ],
  },

  // ───────────────────────── 3 Hydroxide und Dissoziation
  {
    id: 'hydroxide',
    titel: 'Hydroxide und Dissoziation',
    kurz: 'Das Hydroxid-Ion macht basisch',
    aufgaben: [
      {
        typ: 'info',
        titel: 'Metallhydroxide',
        text: t`Metallhydroxide bestehen aus Metall-Ionen und Hydroxid-Ionen $\text{OH}^-$. Beim Lösen in Wasser zerfallen sie in ihre Ionen: Das nennt man Dissoziation. Das Hydroxid-Ion ist das Merkmal aller basischen Lösungen.`,
      },
      {
        typ: 'rezept',
        titel: 'Dissoziationsgleichung aufstellen',
        wann: 'Wenn ein Metallhydroxid in Wasser gelöst wird.',
        schritte: [
          t`Ladung des Metall-Ions bestimmen: 1. Hauptgruppe $+$, 2. Hauptgruppe $2+$, Aluminium $3+$.`,
          t`So viele $\text{OH}^-$ braucht man, wie das Metall-Ion Ladungen hat. Daraus folgt die Formel.`,
          t`Links das feste Hydroxid $(s)$, rechts die Ionen $(aq)$, die Anzahl $\text{OH}^-$ als Zahl davor.`,
          'Ladungen prüfen: Rechts müssen sie zusammen null ergeben.',
        ],
        beispiel: {
          aufgabe: 'Stelle die Dissoziationsgleichung für Calciumhydroxid auf.',
          loesung: [
            t`Calcium steht in der 2. Hauptgruppe: $\text{Ca}^{2+}$.`,
            t`Zwei $\text{OH}^-$: Formel $\text{Ca(OH)}_2$.`,
            t`$\text{Ca(OH)}_2(s) \rightarrow \text{Ca}^{2+}(aq) + 2\,\text{OH}^-(aq)$`,
            t`Rechts: $(+2) + 2 \cdot (-1) = 0$. Stimmt.`,
          ],
        },
      },
      {
        typ: 'mc',
        frage: 'Welche Dissoziationsgleichung für Kaliumhydroxid stimmt?',
        optionen: [
          t`$\text{KOH}(s) \rightarrow \text{K}^+(aq) + \text{OH}^-(aq)$`,
          t`$\text{KOH}(s) \rightarrow \text{K}^-(aq) + \text{OH}^+(aq)$`,
          t`$\text{KOH}(s) \rightarrow \text{K}(aq) + \text{O}(aq) + \text{H}(aq)$`,
          t`$\text{KOH}(s) \rightarrow \text{K}^{2+}(aq) + 2\,\text{OH}^-(aq)$`,
        ],
        richtig: 0,
        tipp: 'Kalium steht in der 1. Hauptgruppe, das Hydroxid-Ion ist einfach negativ.',
      },
      { typ: 'eingabe', frage: t`Wie viele Hydroxid-Ionen entstehen, wenn eine Formeleinheit Bariumhydroxid $\text{Ba(OH)}_2$ dissoziiert?`, loesung: 2, tipp: t`Die kleine 2 hinter der Klammer gilt für die ganze $\text{OH}$-Gruppe.` },
      {
        typ: 'zuordnung',
        frage: 'Wie heißt die Lösung des Hydroxids in Wasser?',
        zeilen: [
          { label: 'NaOH', optionen: ['Natronlauge', 'Kalilauge', 'Kalkwasser'], richtig: 0 },
          { label: 'KOH', optionen: ['Natronlauge', 'Kalilauge', 'Kalkwasser'], richtig: 1 },
          { label: 'Ca(OH)₂', optionen: ['Natronlauge', 'Kalilauge', 'Kalkwasser'], richtig: 2 },
        ],
        tipp: 'Kalium steckt in Kalilauge, Calcium (Kalk) im Kalkwasser.',
      },
      {
        typ: 'mc',
        frage: 'Woran erkennt man eine basische Lösung auf der Ebene der Teilchen?',
        optionen: [t`an überwiegend $\text{OH}^-$-Ionen`, t`an Natrium-Ionen $\text{Na}^+$`, 'an Wassermolekülen', t`an überwiegend $\text{H}_3\text{O}^+$-Ionen`],
        richtig: 0,
        tipp: 'Kalilauge und Kalkwasser enthalten kein Natrium und sind trotzdem basisch.',
      },
    ],
  },

  // ───────────────────────── 4 Neutralisation
  {
    id: 'neutralisation',
    kapitel: 'Sauer trifft basisch',
    titel: 'Neutralisation',
    kurz: 'Protonenübergang zu Wasser',
    aufgaben: [
      {
        typ: 'info',
        titel: 'Säure + Lauge',
        text: t`Gibt man eine saure und eine basische Lösung zusammen, reagieren die Oxonium-Ionen mit den Hydroxid-Ionen zu Wasser: $\text{H}_3\text{O}^+ + \text{OH}^- \rightarrow 2\,\text{H}_2\text{O}$. Dabei geht ein Proton vom $\text{H}_3\text{O}^+$ auf das $\text{OH}^-$ über. Die Reaktion ist exotherm. Passen die Mengen genau, ist die Lösung danach neutral.`,
      },
      { typ: 'animation', titel: 'Neutralisation im Teilchenbild', text: 'Beobachte pH-Wert, Temperatur und Leitfähigkeit.', anim: 'neutralisation' },
      {
        typ: 'rezept',
        titel: 'Neutralisationsgleichung aufstellen',
        wann: 'Wenn eine Säure mit einer Lauge reagiert.',
        schritte: [
          'Formeln von Säure und Metallhydroxid hinschreiben.',
          'Gleich viele H der Säure wie OH⁻ der Lauge: Koeffizienten anpassen.',
          'Produkte: Salz aus Metall-Ion und Säurerest-Ion, dazu Wasser.',
          'Zählen: Je reagierendem H und OH⁻ entsteht ein Wassermolekül.',
        ],
        beispiel: {
          aufgabe: 'Schwefelsäure reagiert mit Natronlauge.',
          loesung: [
            t`$\text{H}_2\text{SO}_4$ und $\text{NaOH}$`,
            t`Schwefelsäure hat 2 H, also braucht man $2\,\text{NaOH}$.`,
            t`Salz: $\text{Na}^+$ und $\text{SO}_4^{2-}$ ergeben $\text{Na}_2\text{SO}_4$ (Natriumsulfat).`,
            t`$\text{H}_2\text{SO}_4 + 2\,\text{NaOH} \rightarrow \text{Na}_2\text{SO}_4 + 2\,\text{H}_2\text{O}$`,
          ],
        },
      },
      {
        typ: 'mc',
        frage: 'Welche Teilchen reagieren bei jeder Neutralisation miteinander?',
        optionen: [t`$\text{H}_3\text{O}^+$ und $\text{OH}^-$`, t`$\text{Na}^+$ und $\text{Cl}^-$`, t`$\text{H}_2\text{O}$ und $\text{H}_2\text{O}$`, t`$\text{Na}^+$ und $\text{OH}^-$`],
        richtig: 0,
        tipp: 'Die übrigen Ionen schauen nur zu: Sie bilden am Ende das Salz.',
      },
      {
        typ: 'mc',
        frage: 'Zu Salzsäure wird Natronlauge getropft, bis die Lösung neutral ist. Was passiert mit der Leitfähigkeit?',
        optionen: ['Sie sinkt.', 'Sie steigt.', 'Sie bleibt gleich.', 'Sie fällt auf null.'],
        richtig: 0,
        tipp: t`Die besonders beweglichen $\text{H}_3\text{O}^+$ werden zu Wasser. $\text{Na}^+$ und $\text{Cl}^-$ leiten weiter, aber schwächer.`,
      },
      { typ: 'eingabe', frage: t`Wie viele Wassermoleküle entstehen aus einem $\text{H}_3\text{O}^+$ und einem $\text{OH}^-$?`, loesung: 2, tipp: t`$\text{H}_3\text{O}^+ + \text{OH}^- \rightarrow\ ?\,\text{H}_2\text{O}$: Zähle die H-Atome.` },
      {
        typ: 'mc',
        frage: 'Welches Salz entsteht aus Salzsäure und Kalilauge?',
        optionen: ['Kaliumchlorid', 'Natriumchlorid', 'Kaliumsulfat', 'Kaliumhydroxid'],
        richtig: 0,
        tipp: t`Metall-Ion aus der Lauge ($\text{K}^+$), Säurerest aus der Säure ($\text{Cl}^-$).`,
      },
      {
        typ: 'mc',
        frage: 'Was ist die Neutralisation auf Teilchenebene?',
        optionen: ['ein Protonenübergang', 'ein Elektronenübergang', 'ein reiner Lösevorgang', 'eine Zersetzung von Wasser'],
        richtig: 0,
        tipp: t`Das Oxonium-Ion gibt ein $\text{H}^+$ ab, das Hydroxid-Ion nimmt es auf.`,
      },
    ],
  },

  // ───────────────────────── 5 Salze und Salzlösungen
  {
    id: 'salze',
    titel: 'Salze und Salzlösungen',
    kurz: 'Was nach der Neutralisation bleibt',
    aufgaben: [
      {
        typ: 'info',
        titel: 'Salze aus Säure und Lauge',
        text: t`Nach der Neutralisation bleiben Metall-Ionen und Säurerest-Ionen in der Lösung: eine Salzlösung. Dampft man das Wasser ab, bleibt das feste Salz zurück. Der Name kommt vom Säurerest: Salzsäure → Chloride, Schwefelsäure → Sulfate, Salpetersäure → Nitrate, Phosphorsäure → Phosphate.`,
        grafik: { becher: { farbe: universal(7), wert: 'pH 7', label: 'Natriumchlorid-Lösung' } },
      },
      {
        typ: 'rezept',
        titel: 'Formel eines Salzes aufstellen',
        wann: 'Wenn du den Namen eines Salzes kennst und die Formel brauchst.',
        schritte: [
          'Beide Ionen mit Ladung aufschreiben.',
          'Kleinstes gemeinsames Vielfaches (kgV) der Ladungszahlen bilden.',
          'Anzahl jeder Ionensorte = kgV : eigene Ladungszahl.',
          'Formel ohne Ladungen schreiben, mehratomige Ionen in Klammern, wenn mehr als eins.',
        ],
        beispiel: {
          aufgabe: 'Wie lautet die Formel von Aluminiumsulfat?',
          loesung: [t`$\text{Al}^{3+}$ und $\text{SO}_4^{2-}$`, 'kgV von 3 und 2 ist 6.', t`$6 : 3 = 2$ Aluminium-Ionen, $6 : 2 = 3$ Sulfat-Ionen`, t`$\text{Al}_2(\text{SO}_4)_3$`],
        },
      },
      {
        typ: 'zuordnung',
        frage: 'Welche Salze entstehen aus welcher Säure?',
        zeilen: [
          { label: 'Salzsäure HCl', optionen: ['Chloride', 'Sulfate', 'Nitrate', 'Phosphate'], richtig: 0 },
          { label: 'Schwefelsäure H₂SO₄', optionen: ['Chloride', 'Sulfate', 'Nitrate', 'Phosphate'], richtig: 1 },
          { label: 'Salpetersäure HNO₃', optionen: ['Chloride', 'Sulfate', 'Nitrate', 'Phosphate'], richtig: 2 },
          { label: 'Phosphorsäure H₃PO₄', optionen: ['Chloride', 'Sulfate', 'Nitrate', 'Phosphate'], richtig: 3 },
        ],
        tipp: 'Nitrat kommt von Nitrogenium (Stickstoff), Sulfat von Sulfur (Schwefel).',
      },
      {
        typ: 'mc',
        frage: 'Wie lautet die Formel von Calciumchlorid?',
        optionen: [t`$\text{CaCl}_2$`, t`$\text{CaCl}$`, t`$\text{Ca}_2\text{Cl}$`, t`$\text{Ca(Cl)}_3$`],
        richtig: 0,
        tipp: t`$\text{Ca}^{2+}$ braucht zwei $\text{Cl}^-$.`,
      },
      {
        typ: 'mc',
        frage: 'Wie lautet die Formel von Magnesiumnitrat?',
        optionen: [t`$\text{Mg(NO}_3)_2$`, t`$\text{MgNO}_3$`, t`$\text{Mg}_2\text{NO}_3$`, t`$\text{MgNO}_{3\,2}$`],
        richtig: 0,
        tipp: t`$\text{Mg}^{2+}$ und zwei $\text{NO}_3^-$, mehratomiges Ion in Klammern.`,
      },
      { typ: 'eingabe', frage: t`Wie viele Ionen insgesamt enthält eine Formeleinheit Natriumsulfat $\text{Na}_2\text{SO}_4$?`, loesung: 3, tipp: t`Zwei $\text{Na}^+$ und ein $\text{SO}_4^{2-}$.` },
      {
        typ: 'mc',
        frage: 'Salzsäure und Natronlauge werden in genau passender Menge gemischt und eingedampft. Was bleibt zurück?',
        grafik: { becher: { farbe: '#f4f4f1', fuellung: 0.05, niederschlag: '#ffffff', label: 'nach dem Eindampfen' } },
        optionen: ['Kochsalz (Natriumchlorid)', 'Natriumhydroxid', 'nichts', 'Chlorgas'],
        richtig: 0,
        tipp: t`Das Wasser verdampft, die Ionen $\text{Na}^+$ und $\text{Cl}^-$ bleiben als Salz.`,
      },
    ],
  },
];

