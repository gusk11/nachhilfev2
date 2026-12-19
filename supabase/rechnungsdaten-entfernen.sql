-- LearnSum: Rechnungs-Stammdaten (Empfänger, Adresse, Klasse, Stundensatz) aller Schüler
-- endgültig aus der Datenbank löschen. Die Webseite nutzt sie nicht mehr.
ALTER TABLE students
  DROP COLUMN IF EXISTS recipient_name,
  DROP COLUMN IF EXISTS recipient_address,
  DROP COLUMN IF EXISTS grade,
  DROP COLUMN IF EXISTS hourly_rate_cents;
