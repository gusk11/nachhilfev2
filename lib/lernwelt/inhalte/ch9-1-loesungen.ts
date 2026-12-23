import type { Station } from '@/lib/lernpfade/typen';
import { indikatorFarbe, universal } from '@/lib/lernwelt/chemie';

// Pfad Chemie Kl. 9, LB 1 · Saure, basische und neutrale Lösungen (Lehrplan Gymnasium Sachsen 2025, 9 Ustd.).
// Testlauf für den Aufbau Kl. 7–12 (lernwelt/PLAN-7-12.md): erst zeigen (Animation), dann sofort prüfen.
// Rezepte nur, wo es wirklich ein festes Verfahren gibt (Gleichungen, Formeln).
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
        typ: 'animation',
        titel: 'Indikatoren zeigen Farbe',
        anim: 'indikator-farben',
        ersatz: 'Indikatoren sind Farbstoffe. Ihre Farbe zeigt, ob eine Lösung sauer, neutral oder basisch ist. Universalindikator: rot bis gelb = sauer, grün = neutral, blau bis violett = basisch.',
        ersatzBild: [{ becher: { farbe: universal(3), wert: 'Essig' } }, { becher: { farbe: universal(7), wert: 'Wasser' } }, { becher: { farbe: universal(10), wert: 'Seifenlauge' } }],
      },
      {
        typ: 'mc',
        frage: 'Welche Farbe zeigt Universalindikator in einer stark basischen Lösung?',
        grafik: { becher: { farbe: '#eef4f6', wert: '?' } },
        nachher: { becher: { farbe: universal(13), wert: 'violett' } },
        optionen: ['violett', 'grün', 'gelb', 'rot'],
        richtig: 0,
        tipp: 'Denk an die Seifenlauge: Sie ist nur schwach basisch und schon blau.',
        erklaerung: 'Je stärker basisch, desto mehr geht das Blau ins Violette.',
      },
      { typ: 'animation', titel: 'Die pH-Skala', anim: 'ph-skala' },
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
        typ: 'entdecken',
        titel: 'Drei Indikatoren im Vergleich',
        text: 'Jeder Indikator wechselt seine Farbe an einer anderen Stelle. Finde heraus, wo.',
        regler: [{ name: 'ph', label: '\\text{pH}', min: 0, max: 14, schritt: 1, start: 7 }],
        bild: ({ ph }) => [
          { becher: { farbe: universal(ph), label: 'Universal\u00adindikator' } },
          { becher: { farbe: indikatorFarbe('bromthymolblau', ph), label: 'Bromthymol\u00adblau' } },
          { becher: { farbe: indikatorFarbe('phenolphthalein', ph), label: 'Phenol\u00adphthalein' } },
        ],
        anzeige: ({ ph }) => t`$\text{pH} = ${ph}$: ${ph < 7 ? 'sauer' : ph > 7 ? 'basisch' : 'neutral'}`,
        auftraege: [
          { text: 'Stell eine stark saure Lösung ein (pH 0 bis 2).', pruefe: ({ ph }) => ph <= 2 },
          { text: 'Finde den pH-Wert, bei dem Phenolphthalein gerade pink wird.', pruefe: ({ ph }) => ph === 9 },
          { text: 'Stell eine stark basische Lösung ein (pH 12 bis 14).', pruefe: ({ ph }) => ph >= 12 },
        ],
        merke: 'Phenolphthalein ist im Sauren und Neutralen farblos. Erst im Basischen wird es pink.',
      },
      {
        typ: 'mc',
        frage: 'Du gibst Phenolphthalein in eine unbekannte Lösung. Sie bleibt farblos. Was weißt du sicher?',
        optionen: ['Sie ist nicht stark basisch.', 'Sie ist sauer.', 'Sie ist neutral.', 'Sie ist stark basisch.'],
        richtig: 0,
        tipp: 'Bei welchen Lösungen bleibt Phenolphthalein farblos? Es ist nicht nur eine Art.',
        erklaerung: 'Farblos heißt sauer oder neutral. Welches von beiden, zeigt erst ein anderer Indikator.',
      },
      {
        typ: 'animation',
        titel: 'Was steckt dahinter? Die Teilchen',
        anim: 'ph-teilchen',
        ersatz: t`Zwei Ionen entscheiden: Oxonium-Ionen $\text{H}_3\text{O}^+$ und Hydroxid-Ionen $\text{OH}^-$. In reinem Wasser gibt es gleich viele. In sauren Lösungen überwiegen die $\text{H}_3\text{O}^+$, in basischen die $\text{OH}^-$.`,
        ersatzBild: { skizze: 'teilchen' },
      },
      {
        typ: 'mc',
        frage: 'Was gilt in jeder sauren Lösung?',
        optionen: [t`Es gibt mehr $\text{H}_3\text{O}^+$ als $\text{OH}^-$.`, t`Es gibt gar keine $\text{OH}^-$.`, t`Es gibt mehr $\text{OH}^-$ als $\text{H}_3\text{O}^+$.`, t`Es gibt gleich viele $\text{H}_3\text{O}^+$ und $\text{OH}^-$.`],
        richtig: 0,
        tipp: 'Auch in sauren Lösungen gibt es beide Ionen, nur nicht gleich viele.',
        erklaerung: t`Ein paar $\text{OH}^-$ gibt es immer. Es kommt darauf an, was überwiegt.`,
      },
      {
        typ: 'animation',
        titel: 'Ein pH-Schritt macht viel aus',
        anim: 'ph-zehn',
        ersatz: t`Sinkt der pH-Wert um 1, gibt es zehnmal so viele $\text{H}_3\text{O}^+$. Bei zwei Schritten sind es $10 \cdot 10 = 100$-mal so viele. Die Säulen zeigen die Menge an $\text{H}_3\text{O}^+$:`,
        ersatzBild: { saeulen: [{ name: 'pH 4', wert: 1, farbe: universal(4) }, { name: 'pH 3', wert: 10, farbe: universal(3) }, { name: 'pH 2', wert: 100, farbe: universal(2) }] },
      },
      {
        typ: 'eingabe',
        frage: t`Lösung A hat pH 3, Lösung B hat pH 6. Wie viel-mal so viele $\text{H}_3\text{O}^+$ enthält A?`,
        loesung: 1000,
        tipp: 'Zähl die Schritte von 6 bis 3. Jeder Schritt bedeutet mal 10.',
        erklaerung: t`Drei Schritte: $10 \cdot 10 \cdot 10 = 1000$.`,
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
        typ: 'animation',
        titel: 'Natriumhydroxid, der Stoff',
        anim: 'naoh-stoff',
        ersatz: t`Natriumhydroxid $\text{NaOH}$ ist ein weißer, fester Stoff. Er zieht Wasser aus der Luft an und ist stark ätzend. Deshalb arbeitest du damit immer mit Schutzbrille und Schutzhandschuhen.`,
        ersatzBild: { skizze: 'naoh' },
      },
      {
        typ: 'mc',
        frage: 'Plätzchen aus Natriumhydroxid liegen eine Stunde offen an der Luft. Was beobachtest du?',
        optionen: ['Sie werden feucht und zerfließen.', 'Sie werden kleiner, weil sie verdampfen.', 'Sie rosten.', 'Es passiert nichts.'],
        richtig: 0,
        tipp: 'Was holt sich Natriumhydroxid aus der Luft?',
        erklaerung: 'Natriumhydroxid zieht Wasser aus der Luft an und löst sich darin. Darum wird es immer fest verschlossen aufbewahrt.',
      },
      { typ: 'animation', titel: 'Was beim Lösen passiert', anim: 'naoh-loesen' },
      {
        typ: 'mc',
        frage: 'Festes Natriumhydroxid leitet keinen Strom, Natronlauge schon. Warum?',
        optionen: ['Erst in der Lösung können sich die Ionen frei bewegen.', 'Erst in der Lösung entstehen Ionen.', 'In der Lösung gibt es freie Elektronen.', 'Weil Wasser selbst sehr gut leitet.'],
        richtig: 0,
        tipp: 'Schau auf den Kristall: Gibt es dort schon Ionen? Was können sie nicht?',
        erklaerung: 'Ionen gibt es schon im Feststoff, aber sie sitzen fest im Gitter.',
      },
      {
        typ: 'mc',
        frage: 'Warum gibt man Natriumhydroxid nur in kleinen Portionen ins Wasser?',
        optionen: ['Sonst wird so viel Wärme auf einmal frei, dass die Lösung spritzen kann.', 'Sonst löst es sich gar nicht.', 'Sonst wird die Lösung sauer.', 'Sonst kühlt das Wasser zu stark ab.'],
        richtig: 0,
        tipp: 'Was hat das Thermometer beim Lösen gezeigt?',
        erklaerung: 'Das Lösen ist stark exotherm. Heiße Lauge, die spritzt, ist besonders gefährlich für die Augen.',
      },
      {
        typ: 'mc',
        frage: 'Eine farblose Lösung leitet den Strom gut. Universalindikator färbt sich darin grün. Was kann es sein?',
        optionen: ['Kochsalzlösung', 'Natronlauge', 'destilliertes Wasser', 'Salzsäure'],
        richtig: 0,
        tipp: 'Zwei Hinweise: Es gibt viele Ionen, und die Lösung ist neutral.',
        erklaerung: 'Natronlauge und Salzsäure leiten auch, sind aber nicht neutral. Destilliertes Wasser ist neutral, leitet aber kaum.',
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
        typ: 'animation',
        titel: 'Hydroxide zerfallen in Ionen',
        anim: 'hydroxide',
        ersatz: t`Metallhydroxide bestehen aus Metall-Ionen und Hydroxid-Ionen. Die Ladungen gleichen sich aus: $\text{Na}^+$ braucht ein $\text{OH}^-$, $\text{Ca}^{2+}$ braucht zwei. In Wasser trennen sich die Ionen. Das heißt Dissoziation: $\text{Ca(OH)}_2(s) \rightarrow \text{Ca}^{2+}(aq) + 2\,\text{OH}^-(aq)$.`,
        ersatzBild: { skizze: 'hydroxide' },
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
        erklaerung: t`Links ist alles neutral, rechts auch: $(+1) + (-1) = 0$.`,
      },
      { typ: 'eingabe', frage: t`Wie viele Hydroxid-Ionen entstehen, wenn eine Formeleinheit Bariumhydroxid $\text{Ba(OH)}_2$ dissoziiert?`, loesung: 2, tipp: t`Die kleine 2 hinter der Klammer gilt für die ganze $\text{OH}$-Gruppe.`, erklaerung: t`$\text{Ba(OH)}_2(s) \rightarrow \text{Ba}^{2+}(aq) + 2\,\text{OH}^-(aq)$` },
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
        typ: 'animation',
        titel: 'Ein Proton wechselt den Platz',
        anim: 'protonenuebergang',
        ersatz: t`Treffen Oxonium- und Hydroxid-Ionen aufeinander, springt ein Proton $\text{H}^+$ vom $\text{H}_3\text{O}^+$ zum $\text{OH}^-$. Aus beiden wird Wasser: $\text{H}_3\text{O}^+ + \text{OH}^- \rightarrow 2\,\text{H}_2\text{O}$. Dabei wird Wärme frei.`,
        ersatzBild: { skizze: 'proton' },
      },
      {
        typ: 'mc',
        frage: 'Was passiert bei jeder Neutralisation zwischen den Teilchen?',
        optionen: [t`Ein Proton geht von $\text{H}_3\text{O}^+$ auf $\text{OH}^-$ über.`, t`Ein Elektron geht von $\text{H}_3\text{O}^+$ auf $\text{OH}^-$ über.`, t`Ein Proton geht von $\text{OH}^-$ auf $\text{H}_3\text{O}^+$ über.`, 'Metall-Ionen und Säurerest-Ionen reagieren zu Wasser.'],
        richtig: 0,
        tipp: t`Welches der beiden Ionen hat ein $\text{H}$ zu viel?`,
        erklaerung: 'Ein Protonenübergang. Die anderen Ionen schauen nur zu und bilden später das Salz.',
      },
      { typ: 'animation', titel: 'Salzsäure trifft Natronlauge', anim: 'neutralisation' },
      {
        typ: 'mc',
        frage: 'Zu Salzsäure tropft Natronlauge, bis die Lösung neutral ist. Wie ändert sich die Leitfähigkeit?',
        optionen: ['Sie sinkt, aber nicht auf null.', 'Sie sinkt auf null.', 'Sie steigt.', 'Sie bleibt gleich.'],
        richtig: 0,
        tipp: 'Welche Ionen verschwinden, und welche sind am Ende noch da?',
        erklaerung: t`Die schnellen $\text{H}_3\text{O}^+$ werden zu Wasser. $\text{Na}^+$ und $\text{Cl}^-$ bleiben und leiten schwächer.`,
      },
      {
        typ: 'animation',
        titel: 'Wie viel besser leitet H₃O⁺?',
        anim: 'leitfaehigkeit',
        ersatz: t`Nicht jedes Ion leitet gleich gut. $\text{Na}^+$ muss selbst durch das Wasser wandern. Beim $\text{H}_3\text{O}^+$ wird nur ein Proton von Molekül zu Molekül weitergereicht. Das geht viel schneller.`,
        ersatzBild: { saeulen: [{ name: 'H₃O⁺', wert: 350, farbe: '#d9503f' }, { name: 'OH⁻', wert: 199, farbe: '#1a7f9e' }, { name: 'Cl⁻', wert: 76, farbe: '#7b838c' }, { name: 'Na⁺', wert: 50, farbe: '#8E5FC0' }] },
      },
      {
        typ: 'mc',
        frage: t`Warum leiten $\text{H}_3\text{O}^+$-Ionen den Strom besser als $\text{Na}^+$-Ionen?`,
        optionen: ['Das Proton wird von Wassermolekül zu Wassermolekül weitergereicht.', 'Sie tragen eine größere Ladung.', 'Sie geben Elektronen an das Wasser ab.', 'Es gibt in der Lösung immer mehr davon.'],
        richtig: 0,
        tipp: 'Beide Ionen sind einfach positiv. Denk an eine Eimerkette.',
        erklaerung: t`Wie bei einer Eimerkette: Niemand muss laufen, nur das Proton wandert weiter. So leitet $\text{H}_3\text{O}^+$ etwa siebenmal so gut wie $\text{Na}^+$.`,
      },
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
        typ: 'eingabe',
        frage: t`Phosphorsäure $\text{H}_3\text{PO}_4$ soll vollständig mit Natronlauge reagieren. Wie viele $\text{NaOH}$ braucht man für ein $\text{H}_3\text{PO}_4$?`,
        loesung: 3,
        tipp: t`Zweiter Schritt im Rezept: so viele $\text{OH}^-$ wie $\text{H}$ der Säure.`,
        erklaerung: t`$\text{H}_3\text{PO}_4 + 3\,\text{NaOH} \rightarrow \text{Na}_3\text{PO}_4 + 3\,\text{H}_2\text{O}$`,
      },
      {
        typ: 'mc',
        frage: 'Welches Salz entsteht aus Salzsäure und Kalilauge?',
        optionen: ['Kaliumchlorid', 'Natriumchlorid', 'Kaliumsulfat', 'Kaliumhydroxid'],
        richtig: 0,
        tipp: 'Das Metall-Ion kommt aus der Lauge, der Säurerest aus der Säure.',
        erklaerung: t`$\text{HCl} + \text{KOH} \rightarrow \text{KCl} + \text{H}_2\text{O}$`,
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
        typ: 'animation',
        titel: 'Vom Salzwasser zum Salz',
        anim: 'salz-eindampfen',
        ersatz: 'Nach der Neutralisation schwimmen Metall-Ionen und Säurerest-Ionen in der Lösung. Verdampft das Wasser, ordnen sie sich zu einem Kristall: festes Salz.',
        ersatzBild: { skizze: 'kristall' },
      },
      {
        typ: 'mc',
        frage: 'Salzsäure und Natronlauge werden in genau passender Menge gemischt und eingedampft. Was bleibt zurück?',
        optionen: ['Natriumchlorid', 'Natriumhydroxid', 'nichts', 'ein Gemisch aus Säure und Lauge'],
        richtig: 0,
        tipp: 'Welche Ionen sind nach der Neutralisation noch in der Lösung?',
        erklaerung: t`Das Wasser verdampft, $\text{Na}^+$ und $\text{Cl}^-$ bleiben als Kochsalz.`,
      },
      {
        typ: 'animation',
        titel: 'Wie Salze heißen',
        anim: 'salznamen',
        ersatz: t`Gibt eine Säure ihre Protonen ab, bleibt der Säurerest. Er gibt dem Salz den Namen: Salzsäure → Chlorid $\text{Cl}^-$, Schwefelsäure → Sulfat $\text{SO}_4^{2-}$, Salpetersäure → Nitrat $\text{NO}_3^-$, Phosphorsäure → Phosphat $\text{PO}_4^{3-}$.`,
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
        tipp: 'Achte auf das Element in der Formel: S wie Sulfat, N wie Nitrat, P wie Phosphat.',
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
        typ: 'mc',
        frage: 'Wie lautet die Formel von Calciumchlorid?',
        optionen: [t`$\text{CaCl}_2$`, t`$\text{CaCl}$`, t`$\text{Ca}_2\text{Cl}$`, t`$\text{Ca(Cl)}_3$`],
        richtig: 0,
        tipp: t`$\text{Ca}^{2+}$ braucht zwei $\text{Cl}^-$.`,
      },
      {
        typ: 'mc',
        frage: 'Wie lautet die Formel von Magnesiumnitrat?',
        optionen: [t`$\text{Mg(NO}_3)_2$`, t`$\text{MgNO}_3$`, t`$\text{Mg}_2\text{NO}_3$`, t`$\text{Mg(NO}_2)_3$`],
        richtig: 0,
        tipp: t`$\text{Mg}^{2+}$ und zwei $\text{NO}_3^-$, mehratomiges Ion in Klammern.`,
      },
      { typ: 'eingabe', frage: t`Wie viele Ionen insgesamt enthält eine Formeleinheit Natriumsulfat $\text{Na}_2\text{SO}_4$?`, loesung: 3, tipp: t`Zwei $\text{Na}^+$ und ein $\text{SO}_4^{2-}$.` },
    ],
  },
];

