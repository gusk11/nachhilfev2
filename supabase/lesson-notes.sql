-- LearnSum: Notizen des Lehrers während der Stunde ("Was muss ich vertiefen?").
-- Einmal im Supabase SQL Editor ausführen. Mehrfach ausführen schadet nicht.
CREATE TABLE IF NOT EXISTS lesson_notes (
  id SERIAL PRIMARY KEY, room TEXT NOT NULL, student_ids INTEGER[] NOT NULL DEFAULT '{}',
  lesson_title TEXT, station TEXT, text TEXT NOT NULL, done BOOLEAN NOT NULL DEFAULT false,
  created_at BIGINT NOT NULL, done_at BIGINT);
CREATE INDEX IF NOT EXISTS lesson_notes_room ON lesson_notes (room);
