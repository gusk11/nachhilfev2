-- LearnSum: alle Tabellen der Lernreise, des Wiederholplans (FSRS) und des Tafelbild-Archivs.
-- Einmal im Supabase SQL Editor ausführen. Mehrfach ausführen schadet nicht (IF NOT EXISTS),
-- bestehende Daten bleiben erhalten.

CREATE TABLE IF NOT EXISTS lernreise_kv (
  room TEXT NOT NULL, key TEXT NOT NULL, v JSONB, t BIGINT NOT NULL,
  PRIMARY KEY (room, key));

CREATE TABLE IF NOT EXISTS lernreise_scene (
  room TEXT NOT NULL, id TEXT NOT NULL, el JSONB NOT NULL,
  version INTEGER NOT NULL, nonce BIGINT NOT NULL, t BIGINT NOT NULL,
  PRIMARY KEY (room, id));

CREATE TABLE IF NOT EXISTS lernreise_files (
  room TEXT NOT NULL, id TEXT NOT NULL, data TEXT NOT NULL, t BIGINT NOT NULL,
  PRIMARY KEY (room, id));

CREATE TABLE IF NOT EXISTS lernreise_laser (
  room TEXT NOT NULL, who TEXT NOT NULL, name TEXT, x DOUBLE PRECISION, y DOUBLE PRECISION, btn TEXT, t BIGINT NOT NULL,
  PRIMARY KEY (room, who));

CREATE TABLE IF NOT EXISTS lernreise_lessons (
  room TEXT PRIMARY KEY, title TEXT NOT NULL, path TEXT NOT NULL DEFAULT 'tafel',
  student_ids INTEGER[] NOT NULL DEFAULT '{}', status TEXT NOT NULL DEFAULT 'prep',
  created_at BIGINT NOT NULL);

CREATE TABLE IF NOT EXISTS learnsome_progress (
  student_id INTEGER NOT NULL, deck TEXT NOT NULL, state JSONB NOT NULL, updated BIGINT NOT NULL,
  PRIMARY KEY (student_id, deck));

CREATE TABLE IF NOT EXISTS learnsome_cards (
  student_id INTEGER NOT NULL, key TEXT NOT NULL, state JSONB NOT NULL, due BIGINT NOT NULL, updated BIGINT NOT NULL,
  PRIMARY KEY (student_id, key));

CREATE TABLE IF NOT EXISTS learnsome_reviews (
  student_id INTEGER NOT NULL, key TEXT NOT NULL, rating SMALLINT NOT NULL, t BIGINT NOT NULL);
CREATE INDEX IF NOT EXISTS learnsome_reviews_st ON learnsome_reviews (student_id, t);

CREATE TABLE IF NOT EXISTS tafelbilder (
  id SERIAL PRIMARY KEY, room TEXT NOT NULL, lesson_title TEXT NOT NULL, path TEXT NOT NULL,
  station TEXT, note TEXT, student_ids INTEGER[] NOT NULL DEFAULT '{}',
  width INTEGER, height INTEGER, thumb TEXT NOT NULL, image TEXT NOT NULL, created_at BIGINT NOT NULL);
CREATE INDEX IF NOT EXISTS tafelbilder_created ON tafelbilder (created_at DESC);

-- Kontrolle: sollte 9 Zeilen zeigen
SELECT table_name FROM information_schema.tables
WHERE table_schema = 'public' AND table_name IN
 ('lernreise_kv','lernreise_scene','lernreise_files','lernreise_laser','lernreise_lessons',
  'learnsome_progress','learnsome_cards','learnsome_reviews','tafelbilder')
ORDER BY table_name;
