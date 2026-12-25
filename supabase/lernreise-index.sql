-- LearnSum Live-Stunde: Index für die schnelle Abfrage (optional, macht lange Stunden mit voller Tafel flotter).
-- Einmal im Supabase SQL Editor ausführen. Mehrfach ausführen schadet nicht.
CREATE INDEX IF NOT EXISTS lernreise_scene_room_t ON lernreise_scene (room, t);
CREATE INDEX IF NOT EXISTS lernreise_kv_room_t ON lernreise_kv (room, t);
