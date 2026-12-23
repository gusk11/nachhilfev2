import type { Station } from '@/lib/lernpfade/typen';

// Pfad C7 · Elektrochemie. Entwurf: lernwelt/entwuerfe/c7-galvanische-zelle.md, Fakten geprüft in lernwelt/pruefung/c7.md.

const t = String.raw;

export const C7: Station[] = [
  {
    id: 'galvanische-zelle',
    titel: 'Galvanische Zelle',
    kurz: 'Wie zwei Metalle Strom liefern',
    aufgaben: [
      {
        typ: 'animation',
        titel: 'Wie eine galvanische Zelle Strom liefert',
        anim: 'galvanische-zelle',
        ersatz: t`Im Draht laufen Elektronen vom Zink zum Kupfer. Am Zinkblech entstehen $\text{Zn}^{2+}$, am Kupferblech wird $\text{Cu}^{2+}$ zu Kupfer. Durch die poröse Wand wandern Ionen und gleichen die Ladung aus. Die Spannung beträgt am Anfang $1{,}10\,\text{V}$.`,
        ersatzBild: { skizze: 'c7-wege' },
      },
      {
        typ: 'info',
        titel: 'Das Daniell-Element',
        text: t`So heißt die galvanische Zelle aus Zink und Kupfer. Zink löst sich auf und gibt Elektronen ab. Die laufen durch den Draht zum Kupfer, dort scheidet sich neues Kupfer ab. Merksatz OMA: $\textbf{O}$xidation, $\textbf{M}$inuspol, $\textbf{A}$node gehören zusammen. Die andere Seite ist jeweils das Gegenteil.`,
        grafik: { skizze: 'c7-zelle' },
      },
      {
        typ: 'zuordnung',
        frage: 'Was passt zum Zinkblech im Daniell-Element?',
        zeilen: [
          { label: 'Reaktion', optionen: ['Oxidation', 'Reduktion'], richtig: 0 },
          { label: 'Name', optionen: ['Anode', 'Kathode'], richtig: 0 },
          { label: 'Pol', optionen: ['Minuspol', 'Pluspol'], richtig: 0 },
          { label: 'Masse des Blechs', optionen: ['nimmt ab', 'nimmt zu', 'bleibt gleich'], richtig: 0 },
        ],
        tipp: 'Zink-Atome geben Elektronen ab und verlassen das Blech.',
        erklaerung: t`$\text{Zn} \rightarrow \text{Zn}^{2+} + 2\,\text{e}^-$. Elektronen abgeben heißt Oxidation, und mit OMA folgen Minuspol und Anode. Bei der Elektrolyse wird daraus OPA: Oxidation, Pluspol, Anode.`,
      },
      {
        typ: 'eingabe',
        frage: 'In einem Daniell-Element lösen sich 3 Zink-Atome auf. Wie viele Elektronen laufen dabei durch den Draht?',
        grafik: { skizze: 'c7-atome-frage' },
        loesung: 6,
        tipp: 'Welche Ladung hat ein Zink-Ion? So viele Elektronen gibt jedes Atom ab.',
        erklaerung: t`Jedes Zink-Atom gibt 2 Elektronen ab, also $3 \cdot 2 = 6$. Diese 6 Elektronen entladen genau $3\,\text{Cu}^{2+}$.`,
      },
      {
        typ: 'mc',
        frage: 'Jemand ersetzt das Diaphragma durch eine dichte Glaswand. Der Draht bleibt. Was passiert?',
        optionen: [
          'Der Strom hört fast sofort auf, weil keine Ionen mehr die Ladung ausgleichen.',
          'Der Strom hört auf, weil keine Elektronen mehr durch die Lösung zum Kupfer kommen.',
          'Der Strom fließt weiter, weil die Elektronen ja durch den Draht laufen.',
          'Der Strom fließt weiter, bis das Zinkblech aufgelöst ist.',
        ],
        richtig: 0,
        tipp: 'Links entstehen dauernd positive Ionen, rechts verschwinden welche. Was gleicht das sonst aus?',
        erklaerung: 'Die linke Lösung würde positiv, die rechte negativ. Das bremst die Elektronen. Der Stromkreis braucht beide Wege: Elektronen im Draht und Ionen in der Lösung.',
      },
      {
        typ: 'info',
        titel: 'Das Zelldiagramm',
        text: t`So schreibst du eine Zelle in einer Zeile: $\text{Zn} \mid \text{Zn}^{2+} \parallel \text{Cu}^{2+} \mid \text{Cu}$. Links steht die Anode, rechts die Kathode. Ein Strich trennt Metall und Lösung. Der Doppelstrich steht für Diaphragma oder Salzbrücke.`,
        grafik: { skizze: 'c7-diagramm' },
      },
      {
        typ: 'mc',
        frage: t`Ein Kupferblech in $\text{Cu}^{2+}$-Lösung wird mit einem Silberblech in $\text{Ag}^+$-Lösung verbunden. Kupfer ist unedler als Silber. Welches Zelldiagramm stimmt?`,
        optionen: [
          t`$\text{Cu} \mid \text{Cu}^{2+} \parallel \text{Ag}^+ \mid \text{Ag}$`,
          t`$\text{Ag} \mid \text{Ag}^+ \parallel \text{Cu}^{2+} \mid \text{Cu}$`,
          t`$\text{Cu}^{2+} \mid \text{Cu} \parallel \text{Ag} \mid \text{Ag}^+$`,
          t`$\text{Cu} \mid \text{Ag}^+ \parallel \text{Cu}^{2+} \mid \text{Ag}$`,
        ],
        richtig: 0,
        tipp: 'Welches der beiden Metalle gibt leichter Elektronen ab? Das ist die Anode.',
        erklaerung: 'Kupfer ist unedler als Silber und wird oxidiert. Hier ist Kupfer also die Anode und steht links. Ob ein Metall Anode oder Kathode ist, hängt immer vom Partner ab.',
      },
      {
        typ: 'rezept',
        titel: 'Zellspannung berechnen',
        wann: 'Wenn zwei Halbzellen und ihre Standardpotenziale gegeben sind.',
        schritte: [
          'Beide Standardpotenziale mit Vorzeichen aufschreiben.',
          'Größeres Potenzial: Kathode. Kleineres Potenzial: Anode.',
          t`Rechnen: $U^\circ = E^\circ(\text{Kathode}) - E^\circ(\text{Anode})$. Negative Werte in Klammern setzen.`,
          t`Prüfen: $U^\circ$ ist positiv, und kein Potenzial wurde mit einem Koeffizienten multipliziert.`,
        ],
        beispiel: {
          aufgabe: t`Zink und Silber, $E^\circ(\text{Zn}/\text{Zn}^{2+}) = -0{,}76\,\text{V}$, $E^\circ(\text{Ag}/\text{Ag}^+) = +0{,}80\,\text{V}$.`,
          loesung: [
            t`$-0{,}76\,\text{V}$ und $+0{,}80\,\text{V}$`,
            'Silber ist die Kathode, Zink die Anode.',
            t`$U^\circ = 0{,}80\,\text{V} - (-0{,}76\,\text{V}) = 1{,}56\,\text{V}$`,
            t`Positiv, passt. In der Gleichung steht zwar $2\,\text{Ag}^+$, das Potenzial bleibt aber $+0{,}80\,\text{V}$.`,
          ],
        },
      },
      {
        typ: 'eingabe',
        frage: t`Berechne die Standardzellspannung in Volt für Kupfer und Silber. $E^\circ(\text{Cu}/\text{Cu}^{2+}) = +0{,}34\,\text{V}$, $E^\circ(\text{Ag}/\text{Ag}^+) = +0{,}80\,\text{V}$`,
        loesung: 0.46,
        toleranz: 0.005,
        tipp: 'Das größere Potenzial gehört zur Kathode. Dann Kathode minus Anode.',
        erklaerung: t`$U^\circ = 0{,}80\,\text{V} - 0{,}34\,\text{V} = 0{,}46\,\text{V}$. Wer 1,14 hat, hat addiert. Wer 1,26 hat, hat das Silberpotenzial verdoppelt.`,
      },
      {
        typ: 'mc',
        frage: t`Die Zellreaktion lautet $\text{Cu} + 2\,\text{Ag}^+ \rightarrow \text{Cu}^{2+} + 2\,\text{Ag}$. Lea rechnet $2 \cdot 0{,}80\,\text{V} - 0{,}34\,\text{V} = 1{,}26\,\text{V}$. Was sagst du dazu?`,
        optionen: [
          'Falsch, das Potenzial ist Energie pro Ladung und hängt nicht von der Anzahl der Ionen ab.',
          'Richtig, denn es reagieren zwei Silber-Ionen.',
          'Falsch, sie muss auch das Kupferpotenzial verdoppeln, weil Kupfer 2 Elektronen abgibt.',
          'Falsch, sie muss die Potenziale addieren, weil beide positiv sind.',
        ],
        richtig: 0,
        tipp: 'Zwei gleiche Silberbleche in derselben Lösung: Zeigen sie zusammen ein doppelt so großes Potenzial?',
        erklaerung: t`Für 2 Elektronen braucht man $2\,\text{Ag}^+$. Pro Elektron bleibt die Energie gleich, also bleibt auch das Potenzial bei $+0{,}80\,\text{V}$. Es bleibt bei $0{,}46\,\text{V}$.`,
      },
      {
        typ: 'mc',
        frage: 'Ein Daniell-Element hat lange eine Lampe betrieben. Jetzt ist es leer, obwohl noch Zink da ist. Warum?',
        optionen: [
          t`Das $\text{Cu}^{2+}$ ist fast verbraucht, beide Potenziale haben sich angeglichen.`,
          'Alle Elektronen der Zelle sind verbraucht.',
          'Auf beiden Seiten sind jetzt gleich viele Ionen, darum fließt nichts mehr.',
          'Das Kupferblech hat sich vollständig aufgelöst.',
        ],
        richtig: 0,
        tipp: 'Die Elektronen aus dem Zink brauchen am Kupferblech einen Abnehmer.',
        erklaerung: t`Ohne Unterschied zwischen den Potenzialen gibt es keine Spannung, also $U = 0\,\text{V}$. Elektronen gehen nie verloren, sie stecken jetzt im abgeschiedenen Kupfer.`,
      },
    ],
  },
];
