# Learn Some – Inhalte pro Schüler

Ordner = Schülername klein geschrieben (ä→ae, ö→oe, ü→ue, ß→ss), z. B. `hannes/`.
Jede `*.json` darin ist ein Deck. Claude legt hier nach der Stunde neue Decks ab (Commit/Push genügt).

```json
{
  "title": "Titel",
  "subject": "Chemie",
  "date": "2026-12-18",
  "items": [
    { "type": "note", "kicker": "Merke", "title": "…", "body": "Text mit $LaTeX$" },
    { "type": "mc", "key": "kettenregel-1", "q": "Frage?", "options": ["A", "B", "C"], "answer": 1, "explain": "Warum" },
    { "type": "card", "key": "potenzregel", "front": "Vorderseite", "back": "Rückseite" }
  ]
}
```

Mathe/Chemie in `$…$` (KaTeX). Zeilenumbruch mit `\n`. Dateiname = Deck-ID, Sortierung nach `date` (neueste zuerst).

## Wiederholung (FSRS)

`card` und `mc` werden zu Wiederholkarten, `note` nicht. Schüler lernen eine Karte im Feed oder in
den Karteikarten kennen (erste Bewertung), danach plant FSRS sie in „Heute“ ein (Ziel 90 % Behalten,
max. 15 neue Karten pro Tag, Tageswechsel 04:00). Logik: `lib/srs.ts`, Stände in `learnsome_cards`,
jede Bewertung in `learnsome_reviews`.

- `key` (optional, `[a-zA-Z0-9_-]`, stabil lassen!): Der Lernstand hängt an `<Deckdatei>/<key>`.
  Ohne `key` wird er aus Vorderseite bzw. Frage berechnet: Wer den Text ändert, macht daraus eine
  neue Karte. Für Karten, die später noch überarbeitet werden, also lieber einen `key` setzen.
- Karten sind Abfragen: Vorderseite = eine Frage, Rückseite = kurze Antwort. Erklärungen gehören in `note`.
