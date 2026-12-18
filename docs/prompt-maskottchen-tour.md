# Prompt: Maskottchen-Tour für LearnSum (Mini-Einführung zum Durchklicken)

> Für einen Coding-Agenten (Claude Code, Codex o. Ä.) oder als Briefing für ChatGPT.
> Erst umsetzen, wenn die Oberfläche fertig ist: Die Tour zeigt auf echte Elemente, jede größere Umgestaltung danach bricht sie.

---

## Auftrag

Baue in die Lernplattform **LearnSum** (Repo `gusk11/nachhilfev2`) eine **geführte Mini-Einführung**, die das Maskottchen selbst erklärt. Das Maskottchen ist das Sigma mit Augen aus dem Logo (`app/components/Logo.tsx`: `LogoMark`, `reactLogo('yes' | 'no' | 'hop' | 'wink')`, blinzelt, Augen folgen dem Zeiger).

Statt Hinweise als graue Fließtexte auf die Seiten zu schreiben, „spawnt“ das Maskottchen an der passenden Stelle, zeigt auf das Element und sagt in einer Sprechblase kurz, was es ist. Man klickt sich mit **Weiter / Zurück / Überspringen** durch. Kein Film, sondern eine klickbare Animation auf der echten Seite.

Lies vor dem Schreiben `AGENTS.md` (Next.js 16, Docs unter `node_modules/next/dist/docs/`). Commits mit Co-Authored-By-Trailer, nie Passwörter eintragen.

## So soll es sich anfühlen

- Das Maskottchen hüpft (`reactLogo('hop')`) an den Rand des erklärten Elements, das Element wird hervorgehoben (Rest der Seite leicht abgedunkelt, Ausschnitt um das Element frei, weiche Ecken).
- Sprechblase neben dem Maskottchen, **höchstens zwei kurze Sätze**, du-Ansprache, locker, wie ein Nachhilfelehrer. Beispiel Stundenplan: „Hier siehst du deine nächsten Stunden. Tipp drauf, dann siehst du, was du bis dahin vorbereiten sollst.“
- Wo es passt, macht das Maskottchen die Aktion vor: öffnet den Stundenplan-Tab, dreht eine Karteikarte um, tippt auf „Gewusst“ (`reactLogo('yes')`) bzw. „Nochmal“ (`reactLogo('no')`).
- Unten ein Fortschritt (Punkte, z. B. 3 / 8), Tastatur: → / ← / Esc.
- Mobil: Sprechblase unten als Leiste, Maskottchen klein daneben; nichts darf über den Bildschirmrand ragen.
- `prefers-reduced-motion`: keine Hüpfer, nur Einblenden.
- Stil wie der Rest: Schrift `var(--f-head)` für Überschriften, Farben aus dem Logo (Sigma #4f95aa, Umriss #161719, Akzent #2f6f84), schlichte Strich-Icons aus `app/components/Icons.tsx`, keine Emojis. Animationen mit `framer-motion` (ist schon installiert).

## Technischer Rahmen

1. **Eine Komponente** `app/components/Tour.tsx` mit `<Tour id="schueler-dashboard" steps={[...]} />`. Ein Schritt:
   ```ts
   type Step = {
     target: string;           // CSS-Selektor, z. B. '[data-tour="stundenplan"]'
     text: string;             // 1–2 Sätze
     title?: string;
     do?: () => void | Promise<void>; // Aktion vormachen (Tab öffnen, Karte umdrehen)
     reaction?: 'yes' | 'no' | 'hop' | 'wink';
     placement?: 'auto' | 'top' | 'bottom' | 'left' | 'right';
   };
   ```
   Ziele bekommen feste Anker `data-tour="..."` statt fragiler Klassen-Selektoren. Fehlt ein Ziel, wird der Schritt übersprungen, nicht abgestürzt.
2. **Start der Tour:** beim ersten Besuch automatisch (gemerkt pro Nutzer und Tour, z. B. in `localStorage` und optional serverseitig), danach jederzeit über ein kleines Maskottchen-Symbol unten rechts („Zeig’s mir nochmal“).
3. **Keine echten Daten verändern:** Aktionen in der Tour nur lesend oder auf dem Demo-Nutzer (siehe unten). „Gewusst“ in der Tour darf keinen FSRS-Stand echter Schüler schreiben.
4. **Texte zentral** in `content/tour/*.json`, damit Gustav sie ohne Code ändern kann.

## Demo-Nutzer

- Für Vorführungen ein Schüler **„Demo“** mit plausiblen Beispieldaten: zwei kommende Stunden im Stundenplan, zwei Dokumente, drei Tafelbilder, ein LearnSum-Deck mit ca. 20 Karten (ein Teil fällig, ein Teil neu, Serie 4 Tage), eine besuchte Lernpfad-Stunde mit einer schwachen Station.
- Seed-Skript `scripts/seed-demo.ts`, idempotent (mehrfach ausführbar), legt nur den Demo-Schüler an und berührt keine anderen Schüler.
- Auf der Startseite optional ein Knopf **„Rundgang ansehen“**, der ohne Passwort als Demo-Schüler einloggt und die Tour startet. Dieser Login darf nur den Demo-Schüler öffnen, nie andere Schüler oder den Lehrerbereich.
- Für die Lehrer-Tour eine eigene Demo-Ansicht mit Platzhalterschülern (keine echten Namen sichtbar), z. B. über `?demo=1`, das nur Demo-Daten lädt.

## Touren und Schritte (Vorschlag, Texte gern verbessern)

**1. Start / Login** (`/`, `/schueler`, `/lehrer`)
- Maskottchen begrüßt: „Hi, ich bin Sigma. Ich zeig dir kurz, wie LearnSum funktioniert.“
- Zeigt auf Schüler / Lehrer: wer was wählt. Beim Schüler-Login: „Dein Name und deine PIN, mehr brauchst du nicht.“

**2. Schüler-Dashboard** (`/student/[id]`)
- „Nächste Stunde“-Kasten: wann, und was bis dahin zu tun ist.
- „LearnSum · Heute“: „Hier sind deine Karten für heute. Ein paar Minuten am Tag reichen.“
- Tab-Leiste, jeder Tab einmal: Stundenplan (öffnet ihn und zeigt eine Stunde), Dokumente, Hochladen („Fotos von Tests oder Hausaufgaben hier rein“), Tafelbilder („Alles, was wir an der Tafel gemacht haben“), LearnSum.

**3. LearnSum** (`/student/[id]/learnsome`)
- „Heute“-Leiste: fällig / neu / aus der letzten Stunde, Serie.
- Wiederholen: Karte umdrehen, „Gewusst“ (Maskottchen nickt) und „Nochmal“ (schüttelt den Kopf), Erklärung in einem Satz: „Was du weißt, kommt später wieder, was nicht, gleich nochmal.“
- Feed und Karteikarten: „Hier lernst du neue Karten kennen.“

**4. Lernreise / Tafel in der Stunde** (`/lernreise?raum=...`)
- Lernpfad links: Stationen, Weiter / Zurück, Punkte.
- Tafel rechts: zeichnen, Bild hochladen, Laserpointer, Raster, 1:1, (Lehrer) Kamera fürs Tafelbild.
- Pause und Unterbrechen (Lehrer).

**5. Lehrer-Dashboard** (`/lehrer/dashboard`)
- Kalender, Schüler (Profil öffnen), Rechnungen, Tafelbilder-Archiv mit Filtern, „Stunde starten“ (Lernpfad wählen, Schüler anhaken, Jetzt starten / Nur vorbereiten).

## Fertig ist es, wenn

- Jede Tour auf Desktop (1280 × 800) und Handy (390 × 844) ohne abgeschnittene Blasen durchläuft. Mit Playwright prüfen und Screenshots je Schritt ablegen.
- Fehlende Ziele die Tour nicht stoppen, Esc sie jederzeit beendet und der Zustand „gesehen“ gemerkt wird.
- Keine Tour-Aktion echte Schülerdaten ändert.
- `npx tsc --noEmit` und ESLint für die neuen Dateien fehlerfrei sind.
- Eine kurze Anleitung in `UEBERGABE.md` steht: wie man Schritte ergänzt, Texte ändert und den Demo-Schüler neu anlegt.
