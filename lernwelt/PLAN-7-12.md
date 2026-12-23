# Lernwelt Klasse 7–12: Bauplan (Stand 23.12.2026)

Auftrag Gustav (23.12.): Lehrplan Gymnasium Sachsen Mathe und Chemie Kl. 7–12 vollständig als Lernpfade, nach dem Schema der bestehenden Pfade, mit Visualisierungen im festgelegten Stil, Rezepten nach Art von „Mathe mit Rick“, Aufgabenpaketen und Wiederholungskarten. Erst ein **Testlauf**, den Gustav absegnet, dann parallel mit Agenten.

**Testlauf:** Chemie Kl. 9, LB 1 „Saure, basische und neutrale Lösungen“ (`ch9-1`). Vorschau ohne Anmeldung: `/lernwelt-vorschau/pfad/ch9-1`. Status: **nach Gustavs Rückmeldung (23.12.) überarbeitet, wartet auf Freigabe.**

**Für neue Pfade zählt nur `lernwelt/VORLAGEN.md`.** Alles zum Aufbau von Stationen weiter unten ist der ältere Stand und dient nur zum Nachschlagen. Auftrag für Agenten: `lernwelt/AGENTEN-AUFTRAG.md`.

## Entscheidungen (23.12.)
| Nr | Frage | Entscheidung |
|---|---|---|
| P1 | Umfang | Kl. 7–12, nur Pflicht-Lernbereiche. Ein Lernbereich = ein Pfad (wie Castor S1). LK-Stoff als Zusatzstationen (`lk: true`), LK-only-Lernbereiche als LK-Pfade. Wahlbereiche und Schülerexperimente erst später. |
| P2 | Items | Am Pfadende, aber nicht an jedem Pfad: so verteilt, dass es bei intensiver Vorbereitung (45 min am Tag je Fach) etwa alle 3 Tage eins gibt. Umsetzung: `verteileItems` in `lib/lernwelt/themen.ts`, 10 min je Station geschätzt, Item je 135 min. Grundlagen (7–10) und Abitur (11/12) zählen getrennt. In Kl. 7–10 bekommt ein Pfad mit `wunsch` immer ein Item (`ch9-1`: Orange). |
| P3 | Karten | **Geändert (Gustav, 23.12.):** je Karte eine konkrete Frage, Verfahren und Rechnung getrennt, 2 bis 4 Karten je Station, Bild nur, wenn es hilft. Siehe `VORLAGEN.md`. |
| P4 | Stil | Animationen nach `lernwelt/ANIMATIONEN.md`: heller Grund, 3Blue1Brown-Farben und weiche Bewegung, LaTeX. |

## Was ein Pfad enthält (Schema aus dem Testlauf)
Dateien je Pfad (`<id>` z. B. `ch9-1`, `ma8-1`; Oberstufe behält `m1…m9`, `c1…c10`):
1. `lib/lernwelt/themen.ts`: Eintrag mit `stufe`, `lb`, `std`, Stationen (= Ziele des Lernbereichs in Lehrplan-Reihenfolge). Optional `wunsch`-Item. Dazu `braucht` (worauf der Pfad aufbaut) und `lage` (Platz in der Themenkarte unter „Stand“).
2. `lib/lernwelt/inhalte/<id>.ts`: je Station etwa 7–12 Karten:
   - Reihenfolge nach „Aufbau einer Station“ (unten),
   - erklären mit `animation` oder `entdecken` (mit `auftraege`), so wenig Merktext wie möglich,
   - **direkt danach eine leichte Frage dazu.** „Verstanden“ wird immer geprüft,
   - `rezept` nur für echte feste Verfahren: in Mathe oft (Extrempunkte), in Chemie selten (Gleichungen, Formeln),
   - keine Frage, deren Antwort im Bild steht (erst farbloses Glas, Farbe mit `nachher`), keine Ratefragen, ernsthafte falsche Antworten,
   - `tipp` hilft beim zweiten Versuch, `erklaerung` steht nach der Lösung (gern die Gleichung).
   Reihenfolge der Antworten mischt die App, `richtig: 0` ist also in Ordnung.
3. `lib/lernwelt/karten/<id>.ts`: P3.
4. `lib/lernwelt/uebungen/<id>.ts`: etwa 3 ganze Aufgaben im Prüfungsformat: Einleitung, Materialien (`material`, Text oder Tabelle), Operatoren (Nenne, Erkläre, Begründe, Beurteile …), je Teil `punkte` (eine Zeile je Punkt, zum ehrlichen Abhaken). Schwierigkeit passend zur Klassenstufe, Aufbau nach IQB, Texte selbst schreiben.
5. Neue Animationen in `app/components/animation/szenen/`, eingetragen im Register. Prüfen mit Standbildern, Breitenprüfung, ≤ 16 ms/Bild.
6. `lernwelt/pruefung/<id>.md`: Fakten und Rechnungen gegengeprüft.
7. `node scripts/pruefe-pfade.mjs` läuft ohne Fehler (prüft auch, dass auf jede Erklärung eine Frage folgt).

### Aufbau einer Station (Gustav, 23.12.: „Ich werde reingeworfen“)
Gleiche Reihenfolge wie bei den Animationen (`ANIMATIONEN.md`, A1–A9). Vorlage: die drei Grenzwert-Stationen in `inhalte/m1-differential.ts`.
1. **Einstieg mit einer Frage aus dem Alltag oder aus Bekanntem**, nie mit einer Definition. Kein Zeichen (lim, ∞) und kein Fachwort, bevor man die Sache gesehen hat.
2. **Je Gedanke dieselbe Schleife:** selbst sehen (Animation oder Regler mit Aufträgen) → warum ist das so → Schreibweise und Fachwort → leichte Frage mit neuen Zahlen.
3. **Ein Gedanke je Karte.** Kommt ein zweiter dazu, wird es eine neue Karte. Ab etwa 12 Karten oder bei einem neuen Verfahren wird die Station geteilt.
4. **Rezept erst nach dem Verstehen**, mit einem Beispiel, das nicht gleich danach gefragt wird.
5. **Jede Aufgabe muss mit dem lösbar sein, was vorher dran war.** Neues (z. B. e-Funktion, 0/0) wird erst erklärt, dann gefragt.
6. **Jede Frage hat eine `erklaerung`**, auch wenn die Antwort richtig war.
7. **Am Ende gemischt:** eine Aufgabe, bei der man selbst entscheiden muss, welcher Fall vorliegt.

### Grundregeln für alle Stationen (Gustav, 23.12.)
- **Zeigen vor Schreiben.** Größenunterschiede als Säulen (pH-Schritt mal 10, Leitfähigkeit), Teilchen als Bild. Ruhige Skizzen liegen in `lernpfad/Skizzen.tsx`, Säulen gehen mit `{ saeulen: [...] }`.
- Sicherheit in Chemie: echte GHS-Piktogramme aus `public/lernwelt/ghs/` (`ghs01` Explosionsgefahr, `02` entzündbar, `03` brandfördernd, `04` Gas unter Druck, `05` ätzend, `06` giftig, `07` Achtung, `08` Gesundheitsgefahr, `09` umweltgefährlich; Wikimedia Commons, gemeinfrei). Nie nachzeichnen.
- Rückmeldung direkt unter der Frage: grün oder orange, Sumi groß, breiter Weiter-Knopf.
- Stationen öffnen der Reihe nach, kein Springen. Der Balken bis zur nächsten Station läuft von links nach rechts.
- Die Tafel lässt sich ausblenden. Kein Hinweistext auf der Tafel.
- Aufgaben: erst ganz lesen, dann a), b), c) nacheinander lösen, Punkte selbst abhaken, am Ende der Score.
- „Mit Hilfsmitteln“ ist ein kleines Zeichen. Taschenrechner und Tafelwerk (`lib/lernwelt/tafelwerk.ts`) sind dann direkt dabei.
- Pfad, Üben und Karten sind getrennte Bereiche, nie nebeneinander.

Geschätzte Lernzeit Testpfad: 5 Stationen ≈ 50 min, dazu Aufgabenpaket ≈ 30 min.

## Quellen (wie Castor, `castor/QUELLEN.md`)
- **Themenumfang:** Lehrplan (`lernwelt/lehrplan/lehrplan-*.md`) ist das Gerüst. Abgleich mit simpleclub (`lernwelt/lehrplan/abgleich-*.md`) zeigt, welche Erklärthemen üblich sind; Lücken dort sind Chancen.
- **Rezepte:** nach dem Muster von „Mathe mit Rick“ (YouTube, Rick Kummerow): festes Vorgehen in nummerierten Schritten für einen Aufgabentyp. Nur das Muster übernehmen, Schritte und Beispiele selbst formulieren.
- **Fakten:** selbst formulieren; gegenprüfen mit Serlo, Wikipedia, OpenStax (Chemie 2e), PubChem, Nachrechnen. Kein Text von simpleclub übernehmen (dort teils Fehler).
- simpleclub.com und YouTube sind im Cloud-Netz gesperrt: Agenten arbeiten mit Websuche; für Seitenabrufe müsste Gustav die Hosts freigeben.

## Alle Pflicht-Pfade (Katalog)
### Mathe
| Kl. | Pfade (Lernbereich, Ustd.) |
|---|---|
| 7 | ma7-1 Geometrie in der Ebene (24) · ma7-2 Arbeiten mit rationalen Zahlen (56) · ma7-3 Prismen und Pyramiden (20) |
| 8 | ma8-1 Terme und Gleichungen (24) · ma8-2 Zufallsversuche (24) · ma8-3 Funktionen und lineare Gleichungssysteme (32) · ma8-4 Ähnlichkeit (20) |
| 9 | ma9-1 Funktionen und Potenzen (48) · ma9-2 Kreise, Kreiszylinder und Kugeln · ma9-3 Rechtwinklige Dreiecke · ma9-4 Auswerten von Daten |
| 10 | ma10-1 Wachstumsvorgänge und periodische Vorgänge (22) · ma10-2 Diskrete Zufallsgrößen (16) · ma10-3 Algebraisches Lösen geometrischer Probleme (20) · ma10-4 Funktionale Zusammenhänge (42) |
| 11/12 | m1–m9 wie `THEMEN.md` (m7 Normalverteilung nur LK) |

### Chemie
| Kl. | Pfade (Lernbereich, Ustd.) |
|---|---|
| 7 | ch7-1 Untersuchen von Stoffen (10) · ch7-2 Metalle (7) · ch7-3 Umwandlung von Stoffen (8) |
| 8 | ch8-1 Luft (12) · ch8-2 Wasser (15) · ch8-3 Kochsalz und andere Salze (5) · ch8-4 Metalle mit Nichtmetallen (9) · ch8-5 Säuren und saure Lösungen (9) |
| 9 | **ch9-1 Saure, basische und neutrale Lösungen (9) – Testlauf** · ch9-2 Vom Kohlenstoff bis zum Kalkstein (16) · ch9-3 Erdöl und Erdgas (15) · ch9-4 Alkohole (10) |
| 10 | ch10-1 Von der Essigsäure zu den Estern (12) · ch10-2 Zusammensetzung unserer Lebensmittel (14) · ch10-3 Den Stoffen analytisch auf der Spur (15) · ch10-4 Kunststoffe (9) |
| 11/12 | c1–c10 wie `THEMEN.md`, LK-Lernbereiche: Komplexe (c3), Systematisierung (c10, Farbstoffe/Arzneimittel nur Wahlbereich, offen) |

Zusammen: 14 Mathe- und 15 Chemie-Pfade in Kl. 7–10, dazu 9 + 10 Oberstufenpfade.

## Ablauf nach Freigabe
1. Gustav gibt den Testlauf frei oder sagt, was sich ändern soll (Länge, Ton, Rezepte, Animationen, Karten).
2. Agenten parallel, je Agent ein Pfad, Anleitung = dieser Abschnitt „Was ein Pfad enthält“ + `ch9-1` als Vorlage. Reihenfolge: zuerst Grundlagen, die für die Abi-Pfade nötig sind (siehe „Grundlagen, die wir zuerst brauchen“ in den Abgleichen), dann der Rest nach Klassenstufe.
3. Animationen baut ein eigener Durchgang je Fach, damit der Stil einheitlich bleibt; Agenten tragen in den Pfaden nur gewünschte Animationen als Kennung + Kurzbeschreibung ein.
4. Nach jeder Etappe: `tsc`, ESLint, Vorschau-Durchklick, Faktenprüfung, Commit auf den Branch.
