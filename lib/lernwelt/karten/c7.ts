import type { Karte } from './typen';

// Wiederholungskarten C7 · Elektrochemie. Wenige, dafür volle Karten mit Bild vorne und hinten.
const t = String.raw;

export const KARTEN_C7: Karte[] = [
  {
    id: 'c7-b01', pfad: 'c7', station: 'galvanische-zelle',
    vorne: 'Daniell-Element: Welche Reaktion läuft am Zinkblech ab?',
    hinten: t`$\text{Zn} \rightarrow \text{Zn}^{2+} + 2\,\text{e}^-$
Zink gibt Elektronen ab, das ist die Oxidation.`,
    bild: [{ skizze: 'c7-zelle-frage' }],
    bildHinten: [{ skizze: 'c7-zelle' }],
  },
  {
    id: 'c7-b05', pfad: 'c7', station: 'galvanische-zelle',
    vorne: 'Daniell-Element: Welche Reaktion läuft am Kupferblech ab?',
    hinten: t`$\text{Cu}^{2+} + 2\,\text{e}^- \rightarrow \text{Cu}$
Kupfer-Ionen nehmen Elektronen auf, das ist die Reduktion.`,
    bild: [{ skizze: 'c7-zelle-frage' }],
    bildHinten: [{ skizze: 'c7-zelle' }],
  },
  {
    id: 'c7-b06', pfad: 'c7', station: 'galvanische-zelle',
    vorne: 'Galvanische Zelle: Wofür steht der Merksatz OMA?',
    hinten: 'Oxidation, Minuspol, Anode gehören zusammen. Im Daniell-Element ist das die Zinkseite.',
    bild: [{ skizze: 'c7-zelle-frage' }],
    bildHinten: [{ skizze: 'c7-zelle' }],
  },
  {
    id: 'c7-b02', pfad: 'c7', station: 'galvanische-zelle',
    vorne: 'Was bewegt sich im Draht, was in der Lösung?',
    hinten: 'Im Draht laufen Elektronen, vom Zink zum Kupfer. In der Lösung wandern Ionen.',
    bild: [{ skizze: 'c7-wege-frage' }],
    bildHinten: [{ skizze: 'c7-wege' }],
  },
  {
    id: 'c7-b07', pfad: 'c7', station: 'galvanische-zelle',
    vorne: 'Wozu braucht das Daniell-Element ein Diaphragma (poröse Wand)?',
    hinten: 'Ionen wandern hindurch und gleichen die Ladung aus. Sonst hört der Strom sofort auf. Außerdem vermischen sich die Lösungen nicht so schnell.',
    bild: [{ skizze: 'c7-wege-frage' }],
    bildHinten: [{ skizze: 'c7-wege' }],
  },
  {
    id: 'c7-b08', pfad: 'c7', station: 'galvanische-zelle',
    vorne: 'Schreib das Zelldiagramm des Daniell-Elements auf.',
    hinten: t`$\text{Zn} \mid \text{Zn}^{2+} \parallel \text{Cu}^{2+} \mid \text{Cu}$
Links die Anode, rechts die Kathode.`,
    bild: [{ skizze: 'c7-zelle-frage' }],
    bildHinten: [{ skizze: 'c7-diagramm' }],
  },
  {
    id: 'c7-b03', pfad: 'c7', station: 'galvanische-zelle',
    vorne: t`Berechne die Standardzellspannung von Zink ($-0{,}76\,\text{V}$) und Silber ($+0{,}80\,\text{V}$).`,
    hinten: t`Kathode minus Anode:
$U^\circ = 0{,}80\,\text{V} - (-0{,}76\,\text{V}) = 1{,}56\,\text{V}$`,
    bild: [{ skizze: 'c7-skala-frage' }],
    bildHinten: [{ skizze: 'c7-skala' }],
  },
  {
    id: 'c7-b04', pfad: 'c7', station: 'galvanische-zelle',
    vorne: 'Warum liefert ein Daniell-Element irgendwann keinen Strom mehr?',
    hinten: t`$\text{Cu}^{2+}$ wird verbraucht, $\text{Zn}^{2+}$ entsteht. Die Potenziale nähern sich an. Sind sie gleich, ist die Spannung $0\,\text{V}$.`,
    bild: [{ skizze: 'c7-leer-frage' }],
    bildHinten: [{ skizze: 'c7-leer' }],
  },
];
