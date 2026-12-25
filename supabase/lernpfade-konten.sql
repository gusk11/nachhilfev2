-- Brücke zur Lernpfade-App: je Schüler (0 = Lehrer-Beispielkonto) Name und verschlüsselte PIN des Kontos dort.
-- Einmal im Supabase SQL Editor des Nachhilfe-Projekts ausführen.
CREATE TABLE IF NOT EXISTS lernpfade_konten (
  student_id INTEGER PRIMARY KEY,
  name       TEXT   NOT NULL,
  pin_enc    TEXT   NOT NULL,
  fehler     TEXT,
  updated    BIGINT NOT NULL
);
ALTER TABLE lernpfade_konten ENABLE ROW LEVEL SECURITY;
