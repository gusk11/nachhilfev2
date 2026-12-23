# Lernwelt Mathe & Chemie (Abi Sachsen) – Konzept

Stand 23.12.2026, Antworten von Gustav auf die Rückfragen. Eigenes Unterprojekt im Ordner `lernwelt/`, eigenes Hosting, eigene Domain, eigenes Supabase-Projekt (legt Gustav an). Stil, Sumi, Shop wie LearnSum. Ziel: Werbung für die Nachhilfeagentur.
**Termin:** erste Version bis 31.12.2026 (Werbeaktion).

## Entscheidungen
| # | Thema | Entscheidung |
|---|---|---|
| 1 | Zugang | öffentlich, kostenlos |
| 2 | Anmeldung | Name + PIN, keine E-Mail (vorerst). Stand serverseitig, nutzbar auf mehreren Geräten |
| 3 | Werbung | Inhalte der Landingpage (nachhilfev2 `/landing`) erscheinen bei der Anmeldung; im Verlauf immer wieder subtil, aber klar. Keine Preise |
| 4 | Hosting | Läuft in dieser App unter `/abi` (Code in `app/abi`, `app/api/abi`, `lib/lernwelt`, `app/components/lernwelt`), damit Sumi, Lernpfad-Bausteine, Items und Shop geteilt werden. Eigene Domain zeigt später auf `/abi` |
| 5 | Datenbank | eigenes Supabase-Projekt **LearnSum-Abi**, per GitHub verbunden. Migrationen in `lernwelt/supabase/migrations`. Verbindung über `LERNWELT_POSTGRES_URL` (nie die LearnSum-Datenbank) |
| 6 | Startauswahl | Abi-Jahr; Fächer (Mathe, Chemie); GK oder LK **je Fach**. Inhalte: gesamter Lehrplan der Oberstufe (11/12), GK und LK getrennt |
| 7 | Sums | wie vorgeschlagen: Station 5 (+Bonus bei 100 %), Übungsaufgabe 1–3 je Schwierigkeit, Karteikarten pro Minute |
| 8 | Shop | erstmal dieselben 48 Items und Kisten |
| 9 | Artefakt | ein Item am Ende jedes Pfads (Belohnung) |
| 10 | Freunde | Freundesliste (hinzufügen) |
| 11 | Reiter | 3 Hauptreiter: **Pfade** · **Übungskatalog** · **Karteikarten-Feed** |
| 12 | Pfade | Visualisierung im Mittelpunkt; erklären → leicht → schwer → kombinieren. Chemie u. a. Titrationskurven, Animationen (z. B. Elektrolyse) |
| 13 | Übungskatalog | Grundlage IQB-Abituraufgabenpool + Lehrplan Sachsen; **nachgebaut**, nicht 1:1, ohne Quellenangabe. Hilfsmittelfreier Teil und Teil mit Hilfsmitteln getrennt. Lösungen Schritt für Schritt |
| 14 | Prüfung | Jede Aufgabe rechnet ein anderer Agent unabhängig nach (zusätzlich Skript-Rechnung wo möglich) |
| 15 | Fortschritt | Einschätzung pro Thema; Einstufungstest „Wo stehst du?“, auch für einzelne Themen |
| 16 | Karteikarten | FSRS wie LearnSum; Karten aus Übungsaufgaben und aus dem Theoriewissen |
| 17 | Vorgehen | 1. Themenliste aus den Lehrplänen → Gustav segnet ab. 2. Gerüst (Reiter, Anmeldung, Sums, Shop). 3. Durchstich je Fach. 4. Ausbau |

## Grundlagen aus Castor (nur lesen)
- Lernbereiche 11/12 GK/LK Mathe und Chemie: `castor/LEHRPLAN.md`, `castor/lernbereiche.csv`.
- Quellen- und Prüfregeln: `castor/QUELLEN.md` (Q1–Q5, A1–A8): Fakten selbst formulieren, keine Lehrplantexte wörtlich.

## Offen
- Name: Arbeitsname „LearnSum Abi“. Domain offen.

## Anmeldung (Stand Gerüst)
- Name + 4-stellige PIN. PIN nur als scrypt-Hash, Sitzung als zufälliges Token im Cookie `lw_sitzung` (180 Tage), in der DB nur als SHA-256.
- Neuer Name: erst Rückfrage „Konto anlegen?“, damit Tippfehler kein zweites Konto erzeugen.
- 5 falsche PINs → 15 Minuten Sperre für diesen Namen. Bekannte Schwäche: Fremde können so einen Namen kurz sperren. Später ggf. zusätzlich pro IP begrenzen.
- Freundescode aus Namensanfang + 4 Ziffern (z. B. LENA-1859), Freundschaft gilt in beide Richtungen.

## Lokal testen
`LERNWELT_POSTGRES_URL` in `.env.local` auf eine lokale Postgres-Datenbank setzen, Migration einspielen, dann `/abi` öffnen.
