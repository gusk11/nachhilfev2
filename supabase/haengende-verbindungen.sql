-- 1) Anschauen: Welche Verbindungen laufen gerade, welche warten?
--    Verdächtig: state = 'idle in transaction' oder wait_event_type = 'Lock' mit langer Dauer.
SELECT pid, usename, state, wait_event_type, wait_event,
       now() - xact_start AS dauer, left(query, 100) AS abfrage
FROM pg_stat_activity
WHERE datname = current_database() AND pid <> pg_backend_pid()
ORDER BY xact_start NULLS LAST;

-- 2) Aufräumen: hängende Transaktionen und auf Sperren wartende Abfragen beenden,
--    die länger als 1 Minute laufen. Die App baut die Verbindungen danach neu auf.
SELECT pid, pg_terminate_backend(pid) AS beendet
FROM pg_stat_activity
WHERE datname = current_database() AND pid <> pg_backend_pid()
  AND (state = 'idle in transaction' OR wait_event_type = 'Lock')
  AND now() - coalesce(xact_start, query_start) > interval '1 minute';
