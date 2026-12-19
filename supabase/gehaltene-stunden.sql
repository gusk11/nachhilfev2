-- LearnSum: gehaltene Stunden pro Tag (Grundlage für die automatische Abrechnung durch Claude).
-- Einmal im Supabase SQL Editor ausführen. Mehrfach ausführen schadet nicht.
-- (Die App legt beides bei Bedarf auch selbst an.)
CREATE TABLE IF NOT EXISTS lesson_days (
  room TEXT NOT NULL, day DATE NOT NULL, minutes INTEGER NOT NULL, student_ids INTEGER[] NOT NULL DEFAULT '{}',
  title TEXT, created_at BIGINT NOT NULL, PRIMARY KEY (room, day));
ALTER TABLE lernreise_lessons ADD COLUMN IF NOT EXISTS duration_min INTEGER;
