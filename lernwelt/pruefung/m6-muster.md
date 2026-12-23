# Prüfprotokoll m6-muster · Integralrechnung (Muster)

Datei: `lib/lernwelt/inhalte/m6-muster.ts`. Vergleich: `m6-integral.ts`. Stand 23.12.2026.

## Rechnungen
Jeder Wert wurde auf einem zweiten Weg geprüft, nicht über die Stammfunktion aus der Erklärung.

| Was | Zweiter Weg | Ergebnis |
|---|---|---|
| 114 Eingaben (38 Fragen, je 2 Varianten) | Integrale numerisch (Simpson), Faktoren $a$ über die numerische Ableitung, $k$ durch Halbieren des Intervalls. Einfache Summen und Produkte direkt gerechnet | alle gleich |
| 28 Fragen „Welche Funktion ist eine Stammfunktion?“ | Alle vier Antworten numerisch abgeleitet: genau eine passt | alle richtig |
| 15 Auswahlfragen mit einem Zahlenwert | numerisch bzw. aus den gegebenen Werten | alle richtig |
| Rezept-Beispiele, Zahlen von Jonas, Regler, Solarfläche (5 und 3) | numerisch | alle gleich |
| Planschbecken: Schätzung 3,5 l | genau 3,6 l | passt als Schätzung |

Von Hand geprüft: $2x^{-3}$ (Stammfunktion $-x^{-2}$), Ansatz- und Verständnisfragen, Zuordnungen, Erklärtexte.

## Aufbau
- Jede der 76 Fragen hat genau zwei Varianten vom selben Typ mit eigenem Tipp und eigener Erklärung. LK-Fragen haben LK-Varianten.
- Alle Formeln laufen durch KaTeX. Keine doppelten Fragen oder Antworten.
- Alle Regler-Aufträge sind erreichbar, höchstens 10 Stufen, außer $C$ mit 13.
- Alle Animationen stehen im Register und haben einen Ersatztext.
- `tsc` und `eslint` ohne Fehler.

## Geändert gegenüber m6-integral.ts
- Mehr selbst ausprobieren: 10 Reglerkarten (vorher keiner).
- Tipps geben nur einen Denkanstoß. Vorher stand dort oft die Stammfunktion oder die Nullstelle.
- Lange Aufgaben sind in zwei Karten zerlegt (Auto, Sonnenblume, Wassertank, Planschbecken, Tunnel, Vase).
- Je Karte eine Regel, zum Beispiel Faktor und Summe getrennt.
- Rückblickfragen aus früheren Stationen, am Ende eine gemischte Runde.
- Zwei Varianten zu jeder Frage.

## Offen
- Nicht im Browser angesehen, weder am PC noch am Handy.
- Zweite Prüfung durch einen anderen Agenten fehlt.
