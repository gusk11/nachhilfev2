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
    { "type": "mc", "q": "Frage?", "options": ["A", "B", "C"], "answer": 1, "explain": "Warum" },
    { "type": "card", "front": "Vorderseite", "back": "Rückseite" }
  ]
}
```

Mathe/Chemie in `$…$` (KaTeX). Zeilenumbruch mit `\n`. Dateiname = Deck-ID, Sortierung nach `date` (neueste zuerst).
