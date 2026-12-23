# Lernwelt Klasse 7–12: Bauplan (Stand 23.12.2026)

Auftrag Gustav (23.12.): Lehrplan Gymnasium Sachsen Mathe und Chemie Kl. 7–12 vollständig als Lernpfade, nach dem Schema der bestehenden Pfade, mit Visualisierungen im festgelegten Stil, Rezepten nach Art von „Mathe mit Rick“, Aufgabenpaketen und Wiederholungskarten. Erst ein **Testlauf**, den Gustav absegnet, dann parallel mit Agenten.

**Testlauf:** Chemie Kl. 9, LB 1 „Saure, basische und neutrale Lösungen“ (`ch9-1`). Vorschau ohne Anmeldung: `/lernwelt-vorschau/pfad/ch9-1`. Status: **wartet auf Gustavs Freigabe.**

## Entscheidungen (23.12.)
| Nr | Frage | Entscheidung |
|---|---|---|
| P1 | Umfang | Kl. 7–12, nur Pflicht-Lernbereiche. Ein Lernbereich = ein Pfad (wie Castor S1). LK-Stoff als Zusatzstationen (`lk: true`), LK-only-Lernbereiche als LK-Pfade. Wahlbereiche und Schülerexperimente erst später. |
| P2 | Items | Am Pfadende, aber nicht an jedem Pfad: so verteilt, dass es bei intensiver Vorbereitung (45 min am Tag je Fach) etwa alle 3 Tage eins gibt. Umsetzung: `verteileItems` in `lib/lernwelt/themen.ts`, 10 min je Station geschätzt, Item je 135 min. Grundlagen (7–10) und Abitur (11/12) zählen getrennt. |
| P3 | Karten | drei Arten je Pfad: Definitionen und Formeln, Rezepte (Vorgehen), Mini-Rechnungen (in 30 s lösbar). |
| P4 | Stil | Animationen nach `lernwelt/ANIMATIONEN.md`: heller Grund, 3Blue1Brown-Farben und weiche Bewegung, LaTeX. |

## Was ein Pfad enthält (Schema aus dem Testlauf)
Dateien je Pfad (`<id>` z. B. `ch9-1`, `ma8-1`; Oberstufe behält `m1…m9`, `c1…c10`):
1. `lib/lernwelt/themen.ts`: Eintrag mit `stufe`, `lb`, `std`, Stationen (= Ziele des Lernbereichs in Lehrplan-Reihenfolge). Optional `wunsch`-Item.
2. `lib/lernwelt/inhalte/<id>.ts`: je Station etwa 6–9 Karten:
   - `info` (Merke, 2–4 Sätze, Stoffe immer mit Formel),
   - `animation` (Kennung aus `app/components/animation/register.tsx`), wo Bewegung etwas erklärt,
   - `rezept` (Vorgehen in 3–5 Schritten + Beispiel, das Schritt für Schritt aufgedeckt wird),
   - 4–6 Aufgaben (`mc`, `zuordnung`, `eingabe`, bei Mathe auch `graphwahl`, `tippen`, `anpassen`).
3. `lib/lernwelt/karten/<id>.ts`: 15–25 Karten (P3).
4. `lib/lernwelt/uebungen/<id>.ts`: Aufgabenpaket, 5–8 Aufgaben nach Art von Klassenarbeiten/Abi, Stufe 1–3, mit Lösungsschritten, die den Rezepten folgen.
5. Neue Animationen in `app/components/animation/szenen/`, eingetragen im Register. Prüfen mit Standbildern, Breitenprüfung, ≤ 16 ms/Bild.
6. `lernwelt/pruefung/<id>.md`: Fakten und Rechnungen gegengeprüft.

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
