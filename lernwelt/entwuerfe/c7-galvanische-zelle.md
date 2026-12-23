# Entwurf: Station „Galvanische Zelle“ (c7 Elektrochemie, Jgst. 12)

Stand 23.12.2026. Zum Gegenlesen für Gustav. Es ist noch nichts gebaut.

## 1. Ziel und Einordnung

**Ziel.** Du kannst am Daniell-Element erklären, warum Strom fließt und welche Teilchen sich wo bewegen. Du ordnest Anode, Kathode, Minuspol und Pluspol richtig zu und schreibst das Zelldiagramm. Du berechnest die Standardzellspannung für beliebige Metallpaare.

**Vorwissen**
- Oxidation ist Elektronenabgabe, Reduktion ist Elektronenaufnahme (Pfad c2).
- Unedle Metalle geben leichter Elektronen ab als edle. Im LK steht das in der Station Redoxreihe. Sie ist im Pfad als LK-Station markiert, im GK muss es darum die Station Elektrodenpotenzial einführen (Spannungsreihe).
- Station Elektrodenpotenzial: Doppelschicht, Standardpotenzial $E^\circ$, Spannungsreihe.

**Abgrenzung**

| Station | Was dort bleibt |
|---|---|
| Elektrodenpotenzial (davor) | Wie ein Potenzial entsteht, Wasserstoffelektrode, Messung von $E^\circ$ |
| **Galvanische Zelle** | Zwei Halbzellen verbinden, Teilchenwege, Zelldiagramm, $U^\circ$ berechnen, warum die Zelle leer wird |
| Konzentrationsabhängigkeit (danach) | Andere Konzentrationen als 1 mol/l, im LK Nernst-Gleichung und Konzentrationszelle |
| Korrosion, Elektrolyse, Batterien | Lokalelement, erzwungene Reaktion, technische Zellen |

**GK und LK.** Die ganze Station gilt für beide Kurse. Es gibt hier keine reine LK-Karte. Dass die Potenziale sich beim Entladen angleichen, wird nur beschrieben und nicht berechnet.

## 2. Theorie

**Aufbau.** Eine galvanische Zelle besteht aus zwei Halbzellen. Beim Daniell-Element taucht ein Zinkblech in Zinksulfat-Lösung und ein Kupferblech in Kupfersulfat-Lösung. Ein Draht verbindet die Bleche. Ein Diaphragma (poröse Wand) oder eine Salzbrücke verbindet die Lösungen.

**Antrieb.** Zink gibt leichter Elektronen ab als Kupfer. Darum ist das Zinkblech negativer als das Kupferblech. Unter Standardbedingungen (1 mol/l, 25 °C) gilt:

- $E^\circ(\text{Zn}/\text{Zn}^{2+}) = -0{,}76\,\text{V}$
- $E^\circ(\text{Cu}/\text{Cu}^{2+}) = +0{,}34\,\text{V}$

**Reaktionen**

- Anode, Oxidation: $\text{Zn} \rightarrow \text{Zn}^{2+} + 2\,\text{e}^-$
- Kathode, Reduktion: $\text{Cu}^{2+} + 2\,\text{e}^- \rightarrow \text{Cu}$
- Gesamt: $\text{Zn} + \text{Cu}^{2+} \rightarrow \text{Zn}^{2+} + \text{Cu}$

Das Zinkblech wird leichter, das Kupferblech schwerer. Die blaue Farbe der Kupfersulfat-Lösung wird blasser.

**Namen.** Anode heißt immer die Elektrode mit der Oxidation, Kathode immer die mit der Reduktion. Das gilt in jeder Zelle. Die Pole hängen dagegen vom Zelltyp ab:

| | Anode (Oxidation) | Kathode (Reduktion) |
|---|---|---|
| Galvanische Zelle | Minuspol | Pluspol |
| Elektrolyse | Pluspol | Minuspol |

**Zwei Wege für die Ladung.** Elektronen laufen nur im Draht, vom Zink zum Kupfer. Durch die Lösung laufen nie Elektronen, dort wandern Ionen.

**Wozu Diaphragma oder Salzbrücke?** Beide haben zwei Aufgaben:
1. *Ladung ausgleichen.* An der Anode entstehen zusätzliche $\text{Zn}^{2+}$. An der Kathode verschwinden $\text{Cu}^{2+}$. Ohne Ausgleich würden sich die Lösungen aufladen und der Strom käme fast sofort zum Stillstand. Darum wandern Anionen zur Anodenseite und Kationen zur Kathodenseite.
   - Diaphragma: $\text{SO}_4^{2-}$ wandert zur Zinkseite, $\text{Zn}^{2+}$ zur Kupferseite.
   - Salzbrücke mit $\text{KNO}_3$: $\text{NO}_3^-$ wandert zur Zinkseite, $\text{K}^+$ zur Kupferseite.
2. *Lösungen trennen.* Sie verhindern, dass sich die Lösungen schnell vermischen. Kämen $\text{Cu}^{2+}$ direkt an das Zinkblech, gingen die Elektronen dort direkt über. Durch den Draht flösse dann kaum noch Strom.

**Zelldiagramm.** Die Anode steht links, die Kathode rechts:

$$\text{Zn} \mid \text{Zn}^{2+} \parallel \text{Cu}^{2+} \mid \text{Cu}$$

Ein Strich ist die Grenze zwischen zwei Phasen, hier Metall und Lösung. Der Doppelstrich ist das Diaphragma oder die Salzbrücke. Von links nach rechts gelesen folgst du dem Weg der Reaktion: Zink wird zu $\text{Zn}^{2+}$, $\text{Cu}^{2+}$ wird zu Kupfer.

**Standardzellspannung**

$$U^\circ = E^\circ(\text{Kathode}) - E^\circ(\text{Anode})$$
$$U^\circ = +0{,}34\,\text{V} - (-0{,}76\,\text{V}) = 1{,}10\,\text{V}$$

Dieser Wert gilt, wenn fast kein Strom fließt. Darum misst man mit einem hochohmigen Messgerät. Leuchtet eine Lampe an der Zelle, ist die Spannung etwas kleiner.

**Koeffizienten zählen nicht mit.** Ein Potenzial ist Energie pro Ladung. Doppelt so viele Elektronen bringen doppelt so viel Energie, aber pro Elektron bleibt es gleich viel. Darum wird $E^\circ$ nie mit einem Koeffizienten multipliziert.

**Warum ist die Zelle irgendwann leer?** Beim Entladen wird $\text{Cu}^{2+}$ verbraucht und $\text{Zn}^{2+}$ gebildet. Dadurch nähern sich die beiden Potenziale an. Sind sie gleich, ist die Spannung 0 und es fließt kein Strom mehr. In der Praxis ist dann fast alles $\text{Cu}^{2+}$ verbraucht. Ist vorher das Zinkblech aufgelöst, ist ebenfalls Schluss.

## 3. Drehbuch der Animation `galvanische-zelle`

**Titel:** Wie eine galvanische Zelle Strom liefert. **Dauer:** etwa 39 s, 7 Schritte.

### Festes Bild
Zeichenfläche 340 × 290, das passt auf 375 px Breite. Alles behält seinen Platz.

- **Links (x 6 bis 214): die Zelle.** Trog mit poröser Wand bei x 110. Zinkblech ganz links, Kupferblech ganz rechts. Darüber der Draht, in der Mitte ein Platz für Lampe oder Messgerät.
- **Unter dem Trog:** freier Platz für die Namen in Schritt 7, von Anfang an reserviert.
- **Rechts (x 244 bis 334): eine gemeinsame Potenzialskala** in Volt von +0,5 bis −1,0. Maßstab 100 Einheiten pro Volt. Es gilt $y = 106 - 100 \cdot E$: +0,34 V liegt bei y 72, 0 V bei y 106, −0,76 V bei y 182. Der Abstand ist 110 Einheiten, also genau 1,10 V.
- Ionen als kleine Plättchen, höchstens 34 breit, je Halbzelle zwei Spalten mit drei Reihen. Mehr als 6 Ionen sind nie in einer Halbzelle.

### Farben
| Teil | Farbe |
|---|---|
| Elektronen | gelb `#E39B1B` (das Bewegte, wie in `chemie8`) |
| Zink und $\text{Zn}^{2+}$ | grau, das Ion mit hellem Grund und grauem Rand |
| Kupfer (Metall) | kupferbraun |
| $\text{Cu}^{2+}$ und Kupfersulfat-Lösung | blau `#1F9CC0`. Der Farbwechsel beim Abscheiden ist die echte Beobachtung |
| $\text{SO}_4^{2-}$ | grün `#5E9E45` (Anionen wie $\text{Cl}^-$ in `chemie8`) |
| Spannung 1,10 V | lila `#8E5FC0` (Ergebnis) |

Jedes Teilchen trägt seine Formel. Die Farbe ist nie der einzige Hinweis.

### Schritte

**1. Frage (0 bis 3 s)**
- Text: „Zink und Kupfer-Ionen berühren sich nicht. Kann die Lampe trotzdem leuchten?“
- Bewegt sich: nichts, die Zelle blendet ein. Der Draht hat eine Lücke, die Lampe ist dunkel.
- Steht still: alles. Die Skala ist da, aber leer.
- Beim Anhalten: links 2 $\text{Zn}^{2+}$ und 2 $\text{SO}_4^{2-}$, rechts 2 $\text{Cu}^{2+}$ und 2 $\text{SO}_4^{2-}$. Am Zinkblech sind 4 Atome zu sehen, am Kupferblech 2.

**2. Antrieb (3 bis 9 s)**
- Text: „Zink liegt bei $-0{,}76\,\text{V}$, Kupfer bei $+0{,}34\,\text{V}$. Der Abstand ist die Spannung: $1{,}10\,\text{V}$.“
- Bewegt sich: Die Lücke im Draht schließt sich, in der Mitte sitzt jetzt ein Messgerät. Dann erscheint die Marke für Zink, danach die für Kupfer. Zuletzt wächst die Klammer von Zink nach Kupfer, die Zahl 1,10 V kommt am Schluss.
- Steht still: alle Teilchen. Das Messgerät lässt fast keinen Strom durch.
- Beim Anhalten: beide Marken, Klammer und „1,10 V“ in Lila. Die Klammer bleibt bis Schritt 5 blass stehen.

**3. Oxidation (9 bis 14 s)**
- Text: „Ein Zink-Atom gibt 2 Elektronen ab und geht als $\text{Zn}^{2+}$ in Lösung.“
- Bewegt sich: Die Lampe ersetzt das Messgerät. Ein Zn-Atom löst sich vom Blech und wird zum Ion. Danach laufen 2 Elektronen im Draht bis kurz vor die Lampe.
- Steht still: Kupferseite, Skala.
- Beim Anhalten: links 3 $\text{Zn}^{2+}$, am Blech noch 3 Zn-Atome, genau 2 Elektronen im Draht. Neben dem Zinkblech: $\text{Zn} \rightarrow \text{Zn}^{2+} + 2\,\text{e}^-$ (Zeile unter dem Bild).

**4. Reduktion (14 bis 19 s)**
- Text: „Am Kupferblech nimmt ein $\text{Cu}^{2+}$ genau diese 2 Elektronen auf und wird zu Kupfer.“
- Bewegt sich: Die 2 Elektronen laufen durch die Lampe, sie leuchtet. Ein $\text{Cu}^{2+}$ wandert zum Blech, trifft dort beide Elektronen und wird vom blauen Ion zum braunen Atom.
- Steht still: Zinkseite, Skala.
- Beim Anhalten: kein Elektron mehr im Draht, rechts noch 1 $\text{Cu}^{2+}$, am Kupferblech 3 Atome. Unter dem Bild steht als zweite Zeile $\text{Cu}^{2+} + 2\,\text{e}^- \rightarrow \text{Cu}$.

**5. Ladungsausgleich (19 bis 24 s)**
- Text: „Links ist jetzt zu viel Plus, rechts zu viel Minus. Ein $\text{SO}_4^{2-}$ wandert durch die Wand und gleicht beides aus.“
- Bewegt sich: Kurz erscheinen „2+“ über der linken und „2−“ über der rechten Lösung. Dann wandert ein $\text{SO}_4^{2-}$ von rechts nach links, beide Zeichen verschwinden.
- Steht still: Bleche, Draht, Skala. Kein Elektron ist in der Lösung zu sehen.
- Beim Anhalten: links 3 $\text{Zn}^{2+}$ und 3 $\text{SO}_4^{2-}$, rechts 1 $\text{Cu}^{2+}$ und 1 $\text{SO}_4^{2-}$. Beide Seiten sind neutral.

**6. Leer (24 bis 35 s)**
- Text: „Noch einmal dasselbe, nun gleicht ein $\text{Zn}^{2+}$ aus. Dann ist das $\text{Cu}^{2+}$ verbraucht: Die Zelle ist leer.“
- Bewegt sich nacheinander: ein Zn-Atom geht in Lösung, 2 Elektronen laufen, das letzte $\text{Cu}^{2+}$ wird zu Kupfer. Ein $\text{Zn}^{2+}$ wandert nach rechts. Erst danach sinkt die Kupfer-Marke auf der Skala bis zur Zink-Marke, die Klammer schrumpft auf 0 V, die Lampe geht aus.
- Steht still: die Zink-Marke. Sie steigt in Wirklichkeit nur um etwa 0,01 V, das wäre im Bild nicht zu sehen.
- Beim Anhalten: links 3 $\text{Zn}^{2+}$ und 3 $\text{SO}_4^{2-}$, rechts 1 $\text{Zn}^{2+}$ und 1 $\text{SO}_4^{2-}$, die rechte Lösung ist farblos. Zinkblech 2 Atome, Kupferblech 4 Atome. Spannung 0 V.

**7. Alle Namen (35 bis 39 s)**
- Text: „Elektronen laufen im Draht, Ionen in der Lösung. So liefert die Zelle Strom.“
- Bewegt sich: Das Startbild blendet wieder ein (frische Zelle, Marken bei −0,76 V und +0,34 V, Lampe an). Dann erscheinen die Namen, erst links, dann rechts.
- Steht still: alle Teilchen.
- Beim Anhalten: links unten „Anode, Oxidation, Minuspol“, rechts unten „Kathode, Reduktion, Pluspol“, untereinander gesetzt. Am Draht ein Pfeil „Elektronen“ nach rechts. Unter dem Bild: $\text{Zn} \mid \text{Zn}^{2+} \parallel \text{Cu}^{2+} \mid \text{Cu}$.

### Teilchenbilanz
| Nach Schritt | Zn am Blech | Cu am Blech | links $\text{Zn}^{2+}$ / $\text{SO}_4^{2-}$ | rechts $\text{Cu}^{2+}$ / $\text{Zn}^{2+}$ / $\text{SO}_4^{2-}$ | e⁻ im Draht | Ladung links / rechts |
|---|---|---|---|---|---|---|
| 1 und 2 | 4 | 2 | 2 / 2 | 2 / 0 / 2 | 0 | 0 / 0 |
| 3 | 3 | 2 | 3 / 2 | 2 / 0 / 2 | 2 | 2+ / 0 |
| 4 | 3 | 3 | 3 / 2 | 1 / 0 / 2 | 0 | 2+ / 2− |
| 5 | 3 | 3 | 3 / 3 | 1 / 0 / 1 | 0 | 0 / 0 |
| 6 | 2 | 4 | 3 / 3 | 0 / 1 / 1 | 0 | 0 / 0 |

Insgesamt lösen sich 2 Zn auf, 4 Elektronen laufen durch den Draht, 2 $\text{Cu}^{2+}$ werden entladen.

### Vereinfachungen, die wir bewusst machen
- In Wirklichkeit passieren Schritt 3 bis 5 gleichzeitig. Im Bild laufen sie nacheinander, damit man jeden Weg einzeln sieht.
- Durch die Wand wandern immer beide Ionensorten. Das Bild zeigt erst ein Anion, dann ein Kation. So bleibt jede Halbzelle nach jedem Umsatz exakt neutral.
- Wassermoleküle und Hydrathüllen fehlen.
- Die Kupfer-Marke fällt erst am Ende. Das passt zur Wirklichkeit: Bei halber Konzentration liegt das Potenzial noch bei etwa +0,33 V. (Nur zur Kontrolle gerechnet, im GK kommt keine Formel vor.)

### Ersatztext, falls die Animation nicht läuft
Im Draht laufen Elektronen vom Zink zum Kupfer. Am Zinkblech entstehen $\text{Zn}^{2+}$, am Kupferblech wird $\text{Cu}^{2+}$ zu Kupfer. Durch die poröse Wand wandern Ionen und gleichen die Ladung aus. Die Spannung beträgt am Anfang $1{,}10\,\text{V}$.

## 4. Kartenfolge der Station

10 Elemente. Die richtige Antwort steht hier immer zuerst, die App mischt die Reihenfolge.

### Karte 1: Animation
Titel „Wie eine galvanische Zelle Strom liefert“, Kennung `galvanische-zelle`.

### Karte 2: Zuordnung
**Frage:** Was passt zum Zinkblech im Daniell-Element?

| Zeile | Auswahl | Richtig |
|---|---|---|
| Reaktion | Oxidation, Reduktion | Oxidation |
| Name | Anode, Kathode | Anode |
| Pol | Minuspol, Pluspol | Minuspol |
| Masse des Blechs | nimmt ab, nimmt zu, bleibt gleich | nimmt ab |

**Tipp:** Zink-Atome geben Elektronen ab und verlassen das Blech.
**Erklärung:** $\text{Zn} \rightarrow \text{Zn}^{2+} + 2\,\text{e}^-$. Elektronenabgabe ist Oxidation, also ist Zink die Anode. Die Elektronen starten hier, darum ist es der Minuspol. Bei der Elektrolyse sind die Pole vertauscht, die Oxidation bleibt aber an der Anode.

### Karte 3: Eingabe
**Frage:** In einem Daniell-Element lösen sich 3 Zink-Atome auf. Wie viele Elektronen laufen dabei durch den Draht?
**Lösung:** 6
**Tipp:** Welche Ladung hat ein Zink-Ion? So viele Elektronen gibt jedes Atom ab.
**Erklärung:** Jedes Zink-Atom gibt 2 Elektronen ab, also $3 \cdot 2 = 6$. Diese 6 Elektronen entladen genau 3 $\text{Cu}^{2+}$.

### Karte 4: Multiple Choice
**Frage:** Jemand ersetzt das Diaphragma durch eine dichte Glaswand. Der Draht bleibt. Was passiert?
- **Richtig:** Der Strom hört fast sofort auf, weil keine Ionen mehr die Ladung ausgleichen.
- Der Strom hört auf, weil keine Elektronen mehr durch die Lösung zum Kupfer kommen. *(Fehler: Elektronen in der Lösung)*
- Der Strom fließt weiter, weil die Elektronen ja durch den Draht laufen. *(Fehler: nur der Draht zählt)*
- Der Strom fließt weiter, bis das Zinkblech aufgelöst ist. *(Fehler: Zellen gelten nur durch das Zink als begrenzt)*

**Tipp:** Links entstehen dauernd positive Ionen, rechts verschwinden welche. Was gleicht das sonst aus?
**Erklärung:** Die linke Lösung würde positiv, die rechte negativ. Das bremst die Elektronen. Der Stromkreis braucht beide Wege: Elektronen im Draht und Ionen in der Lösung.

### Karte 5: Erklärung (kurz)
**Titel:** Das Zelldiagramm
**Text:** So schreibst du eine Zelle in einer Zeile: $\text{Zn} \mid \text{Zn}^{2+} \parallel \text{Cu}^{2+} \mid \text{Cu}$. Links steht die Anode, rechts die Kathode. Ein Strich trennt Metall und Lösung. Der Doppelstrich steht für Diaphragma oder Salzbrücke.
**Bild:** ruhige Skizze der Zelle, darunter das Diagramm. Dünne Linien verbinden jedes Zeichen mit seinem Teil im Bild.

### Karte 6: Multiple Choice
**Frage:** Ein Kupferblech in $\text{Cu}^{2+}$-Lösung wird mit einem Silberblech in $\text{Ag}^+$-Lösung verbunden. Kupfer ist unedler als Silber. Welches Zelldiagramm stimmt?
- **Richtig:** $\text{Cu} \mid \text{Cu}^{2+} \parallel \text{Ag}^+ \mid \text{Ag}$
- $\text{Ag} \mid \text{Ag}^+ \parallel \text{Cu}^{2+} \mid \text{Cu}$ *(Fehler: Kupfer immer rechts wie beim Daniell-Element)*
- $\text{Cu}^{2+} \mid \text{Cu} \parallel \text{Ag} \mid \text{Ag}^+$ *(Fehler: Metall und Ion vertauscht)*
- $\text{Cu} \mid \text{Ag}^+ \parallel \text{Cu}^{2+} \mid \text{Ag}$ *(Fehler: Ionen den falschen Blechen zugeordnet)*

**Tipp:** Welches der beiden Metalle gibt leichter Elektronen ab? Das ist die Anode.
**Erklärung:** Kupfer ist unedler als Silber und wird oxidiert. Hier ist Kupfer also die Anode und steht links. Ob ein Metall Anode oder Kathode ist, hängt immer vom Partner ab.

### Karte 7: Rezept „Zellspannung berechnen“
**Wann:** Wenn zwei Halbzellen und ihre Standardpotenziale gegeben sind.
1. Beide Standardpotenziale mit Vorzeichen aufschreiben.
2. Größeres Potenzial: Kathode. Kleineres Potenzial: Anode.
3. Rechnen: $U^\circ = E^\circ(\text{Kathode}) - E^\circ(\text{Anode})$. Negative Werte in Klammern setzen.
4. Prüfen: $U^\circ$ ist positiv, und kein Potenzial wurde mit einem Koeffizienten multipliziert.

**Beispiel:** Zink und Silber, $E^\circ(\text{Zn}/\text{Zn}^{2+}) = -0{,}76\,\text{V}$, $E^\circ(\text{Ag}/\text{Ag}^+) = +0{,}80\,\text{V}$.
1. $-0{,}76\,\text{V}$ und $+0{,}80\,\text{V}$
2. Silber ist die Kathode, Zink die Anode.
3. $U^\circ = 0{,}80\,\text{V} - (-0{,}76\,\text{V}) = 1{,}56\,\text{V}$
4. Positiv, passt. In der Gleichung steht zwar $2\,\text{Ag}^+$, das Potenzial bleibt aber $+0{,}80\,\text{V}$.

### Karte 8: Eingabe
**Frage:** Berechne die Standardzellspannung in Volt für Kupfer und Silber. $E^\circ(\text{Cu}/\text{Cu}^{2+}) = +0{,}34\,\text{V}$, $E^\circ(\text{Ag}/\text{Ag}^+) = +0{,}80\,\text{V}$
**Lösung:** 0,46 (Toleranz 0,005)
**Tipp:** Das größere Potenzial gehört zur Kathode. Dann Kathode minus Anode.
**Erklärung:** $U^\circ = 0{,}80\,\text{V} - 0{,}34\,\text{V} = 0{,}46\,\text{V}$. Wer 1,14 hat, hat addiert. Wer 1,26 hat, hat das Silberpotenzial verdoppelt.

### Karte 9: Multiple Choice
**Frage:** Die Zellreaktion lautet $\text{Cu} + 2\,\text{Ag}^+ \rightarrow \text{Cu}^{2+} + 2\,\text{Ag}$. Lea rechnet $2 \cdot 0{,}80\,\text{V} - 0{,}34\,\text{V} = 1{,}26\,\text{V}$. Was sagst du dazu?
- **Richtig:** Falsch, das Potenzial ist Energie pro Ladung und hängt nicht von der Anzahl der Ionen ab.
- Richtig, denn es reagieren zwei Silber-Ionen. *(Fehler: Koeffizient multipliziert)*
- Falsch, sie muss auch das Kupferpotenzial verdoppeln, weil Kupfer 2 Elektronen abgibt. *(Fehler: mit der Elektronenzahl multipliziert)*
- Falsch, sie muss die Potenziale addieren, weil beide positiv sind. *(Fehler: Summe statt Differenz)*

**Tipp:** Zwei gleiche Silberbleche in derselben Lösung: Zeigen sie zusammen ein doppelt so großes Potenzial?
**Erklärung:** Für 2 Elektronen braucht man 2 $\text{Ag}^+$. Pro Elektron bleibt die Energie gleich, also bleibt auch das Potenzial bei $+0{,}80\,\text{V}$. Es bleibt bei $0{,}46\,\text{V}$.

### Karte 10: Multiple Choice
**Frage:** Ein Daniell-Element hat lange eine Lampe betrieben. Jetzt ist es leer, obwohl noch Zink da ist. Warum?
- **Richtig:** Das $\text{Cu}^{2+}$ ist fast verbraucht, beide Potenziale haben sich angeglichen.
- Alle Elektronen der Zelle sind verbraucht. *(Fehler: Elektronen gehen verloren)*
- Auf beiden Seiten sind jetzt gleich viele Ionen, darum fließt nichts mehr. *(Fehler: Gleichgewicht heißt gleiche Mengen)*
- Das Kupferblech hat sich vollständig aufgelöst. *(Fehler: Elektroden vertauscht)*

**Tipp:** Die Elektronen aus dem Zink brauchen am Kupferblech einen Abnehmer.
**Erklärung:** Ohne Unterschied zwischen den Potenzialen gibt es keine Spannung, also $U = 0\,\text{V}$. Elektronen gehen nie verloren, sie stecken jetzt im abgeschiedenen Kupfer.

## 5. Wiederholungskarten

**Karte A: Vorgänge im Daniell-Element**
- Vorne: Daniell-Element: Welche Reaktion läuft an welchem Blech ab? Nenne auch Anode, Kathode und die Pole.
- Hinten: Zink: $\text{Zn} \rightarrow \text{Zn}^{2+} + 2\,\text{e}^-$, Oxidation, Anode, Minuspol. Kupfer: $\text{Cu}^{2+} + 2\,\text{e}^- \rightarrow \text{Cu}$, Reduktion, Kathode, Pluspol.
- Bild vorne: Zelle mit „Zn“ und „Cu“ an den Blechen, Lampe dunkel, keine Pfeile, keine Pole.
- Bild hinten: dieselbe Zelle mit Elektronenpfeil im Draht, Minus und Plus an den Blechen und den Namen darunter.

**Karte B: Wege der Ladung**
- Vorne: Was bewegt sich im Draht, was in der Lösung? Wozu braucht man das Diaphragma?
- Hinten: Im Draht laufen Elektronen, vom Zink zum Kupfer. Durch das Diaphragma wandern Anionen zur Anodenseite und Kationen zur Kathodenseite. Es gleicht die Ladung aus und verhindert, dass sich die Lösungen schnell vermischen.
- Bild vorne: Zelle mit zwei Fragezeichen, eins am Draht, eins an der Wand.
- Bild hinten: gelber Pfeil im Draht, grüner Pfeil für $\text{SO}_4^{2-}$ nach links, grauer Pfeil für $\text{Zn}^{2+}$ nach rechts.

**Karte C: Zellspannung und Zelldiagramm**
- Vorne: Zink und Silber: $E^\circ = -0{,}76\,\text{V}$ und $+0{,}80\,\text{V}$. Gib Zelldiagramm und Standardzellspannung an.
- Hinten: $\text{Zn} \mid \text{Zn}^{2+} \parallel \text{Ag}^+ \mid \text{Ag}$. $U^\circ = 0{,}80\,\text{V} - (-0{,}76\,\text{V}) = 1{,}56\,\text{V}$. Der Koeffizient 2 vor $\text{Ag}^+$ ändert das Potenzial nicht.
- Bild vorne: leere Potenzialskala mit 0 V, ohne Marken.
- Bild hinten: dieselbe Skala mit beiden Marken im richtigen Maßstab und der Klammer 1,56 V.

**Karte D: Leere Zelle**
- Vorne: Warum liefert ein Daniell-Element irgendwann keinen Strom mehr?
- Hinten: $\text{Cu}^{2+}$ wird verbraucht, $\text{Zn}^{2+}$ entsteht. Die Potenziale nähern sich an. Sind sie gleich, ist die Spannung 0 V.
- Bild vorne: Zelle mit dunkler Lampe, die Lösungen bleiben ungefärbt.
- Bild hinten: zwei kleine Skalen nebeneinander. „Frisch“ mit 1,10 V Abstand, „leer“ mit beiden Marken auf gleicher Höhe.

## 6. Faktenprüfung

### Zahlenwerte
| Größe | Im Entwurf | Gefunden | Quelle |
|---|---|---|---|
| $E^\circ(\text{Zn}/\text{Zn}^{2+})$ | −0,76 V | −0,7618 V | [OpenStax Chemistry 2e, Anhang L](https://openstax.org/books/chemistry-2e/pages/l-standard-electrode-half-cell-potentials) |
| $E^\circ(\text{Cu}/\text{Cu}^{2+})$ | +0,34 V | +0,337 V | ebenda, ebenso +0,34 V im [Wikipedia-Artikel Daniell-Element](https://de.wikipedia.org/wiki/Daniell-Element) |
| $E^\circ(\text{Ag}/\text{Ag}^+)$ | +0,80 V | +0,7996 V | OpenStax, Anhang L |
| $U^\circ$ Daniell | 1,10 V | etwa 1,1 V | [Wikipedia, Daniell-Element](https://de.wikipedia.org/wiki/Daniell-Element) |
| $U^\circ$ Cu/Ag | 0,46 V | 0,46 V | [OpenStax, Kapitel 17.3](https://openstax.org/books/chemistry-2e/pages/17-3-electrode-and-cell-potentials) |

Manche Tabellen geben für Kupfer +0,35 V an, laut Suchergebnis zum Beispiel [chemie.de](https://www.chemie.de/lexikon/Elektrochemische_Spannungsreihe.html). Dann käme 1,11 V heraus. Wir bleiben bei +0,34 V.

### Aussagen
| Aussage | Quelle |
|---|---|
| $U^\circ$ ist Kathode minus Anode, Standardbedingungen 1 mol/l und 25 °C (298 K) | [OpenStax 17.3](https://openstax.org/books/chemistry-2e/pages/17-3-electrode-and-cell-potentials) |
| Anode links, ein Strich je Phasengrenze, Doppelstrich für die Salzbrücke | [OpenStax 17.2](https://openstax.org/books/chemistry-2e/pages/17-2-galvanic-cells) |
| Salzbrücke: Anionen zur Anodenseite, Kationen zur Kathodenseite | [OpenStax 17.2](https://openstax.org/books/chemistry-2e/pages/17-2-galvanic-cells) |
| Diaphragma: $\text{SO}_4^{2-}$ zur Zinkseite, $\text{Zn}^{2+}$ in Gegenrichtung | [Wikipedia, Daniell-Element](https://de.wikipedia.org/wiki/Daniell-Element) |
| Potenziale werden nicht mit Koeffizienten multipliziert | [Pressbooks, Kapitel 9.3](https://pressbooks.pub/molecularworld/part/9-3-standard-reduction-potentials/), nur als Suchauszug gelesen |
| Pole bei der Elektrolyse vertauscht, Oxidation bleibt an der Anode | Suchauszug, unter anderem [Studyflix](https://studyflix.de/chemie/galvanische-zelle-1694) und [Uni Bayreuth](https://daten.didaktikchemie.uni-bayreuth.de/umat/elektrolyse/Elektrolyse.docx), nicht ganz gelesen |

### Nachgerechnet
- Zn/Cu: $0{,}34 - (-0{,}76) = 1{,}10$. Mit genauen Werten 1,0988, gerundet 1,10.
- Cu/Ag: $0{,}80 - 0{,}34 = 0{,}46$. Mit genauen Werten 0,4626, gerundet 0,46.
- Zn/Ag: $0{,}80 - (-0{,}76) = 1{,}56$. Mit genauen Werten 1,5614, gerundet 1,56.
- Falsche Wege zu Karte 8: $0{,}80 + 0{,}34 = 1{,}14$ und $2 \cdot 0{,}80 - 0{,}34 = 1{,}26$.
- Teilchen- und Ladungsbilanz der Animation: Schritt für Schritt durchgerechnet, siehe Tabelle in Abschnitt 3.
- Skala: y 72 für +0,34 V und y 182 für −0,76 V, Abstand 110 Einheiten.
- Verlauf der Marken in Schritt 6, mit Nernst nur zur Kontrolle: $\text{Cu}^{2+}$ bei 0,5 mol/l ergibt +0,331 V, bei 0,01 mol/l noch +0,281 V. $\text{Zn}^{2+}$ bei 1,5 mol/l ergibt −0,755 V.

### Aus Fachwissen, nicht eigens nachgeschlagen
- Die Spannung sinkt unter Belastung etwas.
- Die blaue Farbe wird blasser, das Zinkblech leichter und das Kupferblech schwerer (folgt aus den Reaktionen).
- Das Verhalten bei dichter Wand (Karte 4) und bei vermischten Lösungen.
- In einem Suchergebnis stand der Hinweis, dass „Anionen zur Anode, Kationen zur Kathode“ in galvanischen Zellen nicht ganz so eindeutig ist wie bei der Elektrolyse. Neben der Wanderung im elektrischen Feld spielt auch Diffusion eine Rolle. Für den Ladungsausgleich insgesamt stimmt unsere Aussage, für die Schule reicht sie.

## 7. Offene Entscheidungen für Gustav

1. **Diaphragma oder Salzbrücke im Bild?** Vorschlag: Diaphragma. Ein Trog passt besser aufs Handy, und ein $\text{SO}_4^{2-}$ gleicht genau einen Umsatz aus. Mit Salzbrücke wären es je Umsatz 2 $\text{NO}_3^-$ und 2 $\text{K}^+$. Die Salzbrücke kommt sonst nur im Text vor.
2. **Zeichen für die Spannung:** Vorschlag $U^\circ$. Manche Lehrbücher schreiben $\Delta E^\circ$. Was nutzt ihr an sächsischen Schulen?
3. **$\text{Cu}^{2+}$ blau und Kupfer braun?** Das weicht von Regel 8c ab (was zusammengehört, hat dieselbe Farbe). Dafür zeigt es die echte Beobachtung. Vorschlag: so lassen.
