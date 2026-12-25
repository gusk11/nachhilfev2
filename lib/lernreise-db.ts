import { pg } from './pg';

// Eigene, kleine Verbindung nur für die Lernreise (geteilter Zustand für Lehrer und Schüler).
// Die Verbindung wird erst beim ersten Zugriff aufgebaut, nicht beim Build.
function db() {
  return pg();
}

// Sind alle Tabellen schon da (supabase/learnsum-tabellen.sql), wird kein DDL ausgeführt.
const TABLES = ['lernreise_kv', 'lernreise_scene', 'lernreise_files', 'lernreise_laser', 'lernreise_lessons',
  'learnsome_progress', 'learnsome_cards', 'learnsome_reviews', 'tafelbilder'];
let haveAll: Promise<boolean> | null = null;
function allTables() {
  if (!haveAll)
    haveAll = db()`SELECT count(*)::int AS n FROM pg_tables WHERE schemaname = 'public' AND tablename = ANY(${TABLES})`
      .then((r) => r[0].n === TABLES.length)
      .catch(() => false);
  return haveAll;
}

let ready: Promise<void> | null = null;
function ensure() {
  if (!ready) {
    ready = (async () => {
      const sql = db();
      if (await allTables()) return;
      await sql`CREATE TABLE IF NOT EXISTS lernreise_kv (
        room TEXT NOT NULL, key TEXT NOT NULL, v JSONB, t BIGINT NOT NULL,
        PRIMARY KEY (room, key))`;
      await sql`CREATE TABLE IF NOT EXISTS lernreise_scene (
        room TEXT NOT NULL, id TEXT NOT NULL, el JSONB NOT NULL,
        version INTEGER NOT NULL, nonce BIGINT NOT NULL, t BIGINT NOT NULL,
        PRIMARY KEY (room, id))`;
      await sql`CREATE TABLE IF NOT EXISTS lernreise_files (
        room TEXT NOT NULL, id TEXT NOT NULL, data TEXT NOT NULL, t BIGINT NOT NULL,
        PRIMARY KEY (room, id))`;
      await sql`CREATE TABLE IF NOT EXISTS lernreise_laser (
        room TEXT NOT NULL, who TEXT NOT NULL, name TEXT, x DOUBLE PRECISION, y DOUBLE PRECISION, btn TEXT, t BIGINT NOT NULL,
        PRIMARY KEY (room, who))`;
      await sql`CREATE TABLE IF NOT EXISTS lernreise_lessons (
        room TEXT PRIMARY KEY, title TEXT NOT NULL, path TEXT NOT NULL DEFAULT 'tafel',
        student_ids INTEGER[] NOT NULL DEFAULT '{}', status TEXT NOT NULL DEFAULT 'prep',
        created_at BIGINT NOT NULL)`;
    })().catch((e) => {
      ready = null;
      throw e;
    });
  }
  return ready;
}

const NOW = () => Date.now();

/** Wartet höchstens `ms` auf eine Nebensache und nimmt sonst den Ersatzwert (die Seite soll nicht daran hängen). */
export function within<T>(p: Promise<T>, ms: number, fallback: T): Promise<T> {
  return new Promise((res) => {
    const t = setTimeout(() => res(fallback), ms);
    p.then((v) => res(v), () => res(fallback)).finally(() => clearTimeout(t));
  });
}

// Zeitmarken vergibt die App vor dem Schreiben. Schreiben zwei Anfragen gleichzeitig, kann die mit der
// kleineren Marke später fertig werden – ein Leser, der schon weiter ist, würde sie nie sehen.
// Deshalb liefert jede Abfrage die letzten Sekunden noch einmal mit; die Clients erkennen Doppeltes.
const OVERLAP_MS = 4000;

export async function readRoom(room: string, since: number) {
  await ensure();
  const sql = db();
  const from = since > 0 ? since - OVERLAP_MS : 0;
  const [kv, scene, lasers] = await Promise.all([
    sql`SELECT key AS k, v, t FROM lernreise_kv WHERE room = ${room} AND t > ${from}`,
    sql`SELECT el, t FROM lernreise_scene WHERE room = ${room} AND t > ${from}`,
    sql`SELECT who, name, x, y, btn FROM lernreise_laser WHERE room = ${room} AND t > ${NOW() - 2500}`,
  ]);
  let now = since;
  for (const r of kv) now = Math.max(now, Number(r.t));
  for (const r of scene) now = Math.max(now, Number(r.t));
  return {
    kv: kv.map((r) => ({ k: r.k as string, v: r.v, t: Number(r.t) })),
    scene: scene.map((r) => r.el),
    lasers: lasers.map((a) => ({ who: a.who as string, name: (a.name as string) ?? '', x: Number(a.x), y: Number(a.y), btn: (a.btn as string) === 'down' ? 'down' : 'up' })),
    now,
  };
}

/** Nächste Zeitmarke des Raums: mindestens größer als alles bisher Geschriebene. */
async function nextT(room: string) {
  const max = await db()`SELECT GREATEST(COALESCE((SELECT MAX(t) FROM lernreise_kv WHERE room = ${room}), 0),
                                          COALESCE((SELECT MAX(t) FROM lernreise_scene WHERE room = ${room}), 0)) AS m`;
  return Math.max(NOW(), Number(max[0].m) + 1);
}

/** Schreibt alle Einträge in einer Anweisung und liefert die vergebenen Zeitmarken (Schlüssel → t). */
export async function writeKv(room: string, entries: Record<string, unknown>): Promise<Record<string, number>> {
  await ensure();
  const sql = db();
  const keys = Object.keys(entries);
  if (!keys.length) return {};
  const t = await nextT(room);
  const vals = keys.map((k) => JSON.stringify(entries[k] ?? null));
  await sql`INSERT INTO lernreise_kv (room, key, v, t)
            SELECT ${room}, x.k, x.v::jsonb, ${t} + x.ord
            FROM unnest(${keys}::text[], ${vals}::text[]) WITH ORDINALITY AS x(k, v, ord)
            ON CONFLICT (room, key) DO UPDATE SET v = EXCLUDED.v, t = EXCLUDED.t`;
  return Object.fromEntries(keys.map((k, i) => [k, t + i + 1]));
}

type SceneEl = { id: string; version: number; versionNonce: number } & Record<string, unknown>;

export async function writeScene(room: string, elements: SceneEl[]) {
  await ensure();
  const sql = db();
  // je Element nur der neueste Stand (eine Anweisung darf eine Zeile nicht zweimal treffen)
  const byId = new Map<string, SceneEl>();
  for (const el of elements) {
    const o = byId.get(el.id);
    if (!o || o.version < el.version) byId.set(el.id, el);
  }
  const els = [...byId.values()];
  if (!els.length) return;
  const t = await nextT(room);
  // nur überschreiben, wenn die Version neuer ist (bei Gleichstand entscheidet der Nonce)
  await sql`INSERT INTO lernreise_scene (room, id, el, version, nonce, t)
            SELECT ${room}, x.id, x.el::jsonb, x.version, x.nonce, ${t} + x.ord
            FROM unnest(${els.map((e) => e.id)}::text[], ${els.map((e) => JSON.stringify(e))}::text[],
                        ${els.map((e) => Math.round(e.version))}::int[], ${els.map((e) => Math.round(e.versionNonce))}::bigint[])
                 WITH ORDINALITY AS x(id, el, version, nonce, ord)
            ON CONFLICT (room, id) DO UPDATE SET el = EXCLUDED.el, version = EXCLUDED.version,
              nonce = EXCLUDED.nonce, t = EXCLUDED.t
            WHERE lernreise_scene.version < EXCLUDED.version
               OR (lernreise_scene.version = EXCLUDED.version AND lernreise_scene.nonce > EXCLUDED.nonce)`;
}

export async function resetRoom(room: string) {
  await ensure();
  const sql = db();
  await sql`DELETE FROM lernreise_kv WHERE room = ${room}`;
  await sql`DELETE FROM lernreise_scene WHERE room = ${room}`;
  await sql`INSERT INTO lernreise_kv (room, key, v, t) VALUES (${room}, '__reset', ${sql.json({ at: NOW() })}, ${NOW()})`;
}

export async function putFile(room: string, id: string, data: string) {
  await ensure();
  const sql = db();
  await sql`INSERT INTO lernreise_files (room, id, data, t) VALUES (${room}, ${id}, ${data}, ${NOW()})
            ON CONFLICT (room, id) DO NOTHING`;
}

export async function getFile(room: string, id: string) {
  await ensure();
  const r = await db()`SELECT data FROM lernreise_files WHERE room = ${room} AND id = ${id}`;
  return r.length ? (r[0].data as string) : null;
}

export async function putLaser(room: string, who: string, name: string, x: number, y: number, btn: string) {
  await ensure();
  await db()`INSERT INTO lernreise_laser (room, who, name, x, y, btn, t) VALUES (${room}, ${who}, ${name}, ${x}, ${y}, ${btn}, ${NOW()})
             ON CONFLICT (room, who) DO UPDATE SET name = EXCLUDED.name, x = EXCLUDED.x, y = EXCLUDED.y, btn = EXCLUDED.btn, t = EXCLUDED.t`;
}

export async function readLasers(room: string) {
  await ensure();
  const r = await db()`SELECT who, name, x, y, btn, t FROM lernreise_laser WHERE room = ${room} AND t > ${NOW() - 2500}`;
  return r.map((a) => ({ who: a.who as string, name: (a.name as string) ?? '', x: Number(a.x), y: Number(a.y), btn: (a.btn as string) === 'down' ? 'down' : 'up', t: Number(a.t) }));
}

export type Lesson = { room: string; title: string; path: string; studentIds: number[]; status: string; createdAt: number; liveSince?: number | null; durationMin?: number | null };
const toLesson = (r: Record<string, unknown>): Lesson => ({
  room: r.room as string,
  title: r.title as string,
  path: r.path as string,
  studentIds: (r.student_ids as number[]) ?? [],
  status: r.status as string,
  createdAt: Number(r.created_at),
  liveSince: r.live_since == null ? null : Number(r.live_since),
  durationMin: r.duration_min == null ? null : Number(r.duration_min),
});

export async function createLesson(room: string, title: string, path: string, studentIds: number[], status: string) {
  await ensure();
  await db()`INSERT INTO lernreise_lessons (room, title, path, student_ids, status, created_at)
             VALUES (${room}, ${title}, ${path}, ${studentIds}, ${status}, ${NOW()})`;
}

export async function setLessonStatus(room: string, status: string) {
  await ensure();
  await db()`UPDATE lernreise_lessons SET status = ${status} WHERE room = ${room}`;
  // Beginn merken (für das automatische Ende). Nach einer kurzen Unterbrechung läuft die alte Zeit weiter,
  // nach mehr als 12 Stunden zählt es als neue Stunde.
  if (status === 'live' && (await hasLiveSince()))
    await db()`UPDATE lernreise_lessons SET live_since = ${NOW()}
               WHERE room = ${room} AND (live_since IS NULL OR live_since < ${NOW() - 12 * 3600e3})`;
}

// Spalte live_since wird von Hand in Supabase angelegt (kein ALTER zur Laufzeit: das sperrt die Tabelle).
// Fehlt sie, rechnet das automatische Ende ab dem Anlegen der Stunde.
let liveSinceCol: Promise<boolean> | null = null;
function hasLiveSince() {
  if (!liveSinceCol)
    liveSinceCol = db()`SELECT 1 FROM information_schema.columns WHERE table_name = 'lernreise_lessons' AND column_name = 'live_since'`
      .then((r) => r.length > 0)
      .catch(() => {
        liveSinceCol = null;
        return false;
      });
  return liveSinceCol;
}

// ---- Automatisches Ende: Stunde schließt sich Dauer + Nachlauf nach dem Start (Lehrer stellt den Nachlauf ein) ----
const SETTINGS_ROOM = '_einstellungen';
export const AUTO_END_DEFAULT = 30;

/** Nachlauf in Minuten nach Stundenende; 0 = nie automatisch beenden */
export async function getAutoEndMin(): Promise<number> {
  const v = await getKvValue(SETTINGS_ROOM, 'autoEndMin');
  const n = Number(v);
  return v === null || !Number.isFinite(n) ? AUTO_END_DEFAULT : Math.max(0, Math.min(600, Math.round(n)));
}
export async function setAutoEndMin(min: number) {
  await writeKv(SETTINGS_ROOM, { autoEndMin: Math.max(0, Math.min(600, Math.round(min))) });
}

let lastSweep = 0;
/** Live-Stunden beenden, deren Dauer + Nachlauf vorbei ist. Läuft höchstens einmal pro Minute. */
export async function endOverdueLessons() {
  if (Date.now() - lastSweep < 60e3) return;
  lastSweep = Date.now();
  try {
    await ensureDays();
    const after = await getAutoEndMin();
    if (!after) return;
    if (await hasLiveSince())
      await db()`UPDATE lernreise_lessons l SET status = 'ended'
                 WHERE l.status = 'live'
                   AND COALESCE(l.live_since, (SELECT max(d.created_at) FROM lesson_days d WHERE d.room = l.room), l.created_at)
                       + (COALESCE(l.duration_min, 60) + ${after}) * 60000 < ${NOW()}`;
    else
      // ohne live_since: Start = erster Live-Eintrag in lesson_days (beim Live-Schalten angelegt)
      await db()`UPDATE lernreise_lessons l SET status = 'ended'
                 WHERE l.status = 'live'
                   AND COALESCE((SELECT max(d.created_at) FROM lesson_days d WHERE d.room = l.room), l.created_at)
                       + (COALESCE(l.duration_min, 60) + ${after}) * 60000 < ${NOW()}`;
  } catch {
    lastSweep = 0;
  }
}

export async function getLesson(room: string): Promise<Lesson | null> {
  await ensure();
  const r = await db()`SELECT * FROM lernreise_lessons WHERE room = ${room}`;
  return r.length ? toLesson(r[0]) : null;
}

export async function listLessons(): Promise<Lesson[]> {
  await ensure();
  await endOverdueLessons();
  const r = await db()`SELECT * FROM lernreise_lessons WHERE status <> 'ended' ORDER BY created_at DESC LIMIT 30`;
  return r.map(toLesson);
}

export async function liveLessonsFor(studentId: number): Promise<Lesson[]> {
  await ensure();
  // Aufräumen nicht abwarten: hängt die UPDATE-Abfrage, soll die Schülerseite trotzdem laden
  endOverdueLessons().catch(() => {});
  const r = await db()`SELECT * FROM lernreise_lessons WHERE status = 'live' AND ${studentId} = ANY(student_ids) ORDER BY created_at DESC`;
  return r.map(toLesson);
}

export async function getProgress(studentId: number) {
  await ensure();
  const sql = db();
  if (!(await allTables()))
    await sql`CREATE TABLE IF NOT EXISTS learnsome_progress (
      student_id INTEGER NOT NULL, deck TEXT NOT NULL, state JSONB NOT NULL, updated BIGINT NOT NULL,
      PRIMARY KEY (student_id, deck))`;
  const r = await sql`SELECT deck, state FROM learnsome_progress WHERE student_id = ${studentId}`;
  return Object.fromEntries(r.map((x) => [x.deck as string, x.state]));
}

export async function putProgress(studentId: number, deck: string, state: unknown) {
  await getProgress(studentId);
  const sql = db();
  await sql`INSERT INTO learnsome_progress (student_id, deck, state, updated) VALUES (${studentId}, ${deck}, ${sql.json(state as never)}, ${NOW()})
            ON CONFLICT (student_id, deck) DO UPDATE SET state = EXCLUDED.state, updated = EXCLUDED.updated`;
}

// ---- LearnSum: Wiederholplan (FSRS-Stand pro Schüler und Karte, plus Protokoll) ----
let srsReady: Promise<void> | null = null;
function ensureSrs() {
  if (!srsReady) {
    srsReady = (async () => {
      await ensure();
      if (await allTables()) return;
      const sql = db();
      await sql`CREATE TABLE IF NOT EXISTS learnsome_cards (
        student_id INTEGER NOT NULL, key TEXT NOT NULL, state JSONB NOT NULL, due BIGINT NOT NULL, updated BIGINT NOT NULL,
        PRIMARY KEY (student_id, key))`;
      await sql`CREATE TABLE IF NOT EXISTS learnsome_reviews (
        student_id INTEGER NOT NULL, key TEXT NOT NULL, rating SMALLINT NOT NULL, t BIGINT NOT NULL)`;
      await sql`CREATE INDEX IF NOT EXISTS learnsome_reviews_st ON learnsome_reviews (student_id, t)`;
    })().catch((e) => {
      srsReady = null;
      throw e;
    });
  }
  return srsReady;
}

export async function getCardStates(studentId: number): Promise<Record<string, unknown>> {
  await ensureSrs();
  const r = await db()`SELECT key, state FROM learnsome_cards WHERE student_id = ${studentId}`;
  return Object.fromEntries(r.map((x) => [x.key as string, x.state]));
}

export async function getCardState(studentId: number, key: string) {
  await ensureSrs();
  const r = await db()`SELECT state FROM learnsome_cards WHERE student_id = ${studentId} AND key = ${key}`;
  return r.length ? r[0].state : null;
}

export async function saveReview(studentId: number, key: string, rating: number, state: { due: number }, now: number) {
  await ensureSrs();
  const sql = db();
  await sql`INSERT INTO learnsome_cards (student_id, key, state, due, updated)
            VALUES (${studentId}, ${key}, ${sql.json(state as never)}, ${state.due}, ${now})
            ON CONFLICT (student_id, key) DO UPDATE SET state = EXCLUDED.state, due = EXCLUDED.due, updated = EXCLUDED.updated`;
  await sql`INSERT INTO learnsome_reviews (student_id, key, rating, t) VALUES (${studentId}, ${key}, ${rating}, ${now})`;
}

/** Zeitpunkte der Wiederholungen der letzten 120 Tage (für die Serie). */
export async function getReviewTimes(studentId: number): Promise<number[]> {
  await ensureSrs();
  const r = await db()`SELECT t FROM learnsome_reviews WHERE student_id = ${studentId} AND t > ${NOW() - 120 * 86400e3} ORDER BY t`;
  return r.map((x) => Number(x.t));
}

/** Stunden, an denen der Schüler teilgenommen hat (gestartet oder beendet), neueste zuerst. */
export async function attendedLessons(studentId: number): Promise<Lesson[]> {
  await ensure();
  const r = await db()`SELECT * FROM lernreise_lessons WHERE status IN ('live', 'paused', 'ended') AND ${studentId} = ANY(student_ids) ORDER BY created_at DESC LIMIT 50`;
  return r.map(toLesson);
}

/** Ergebnisse pro Station für mehrere Stunden in einer Abfrage (Raum → Titel → 0/1). */
export async function stationResultsMany(rooms: string[]): Promise<Record<string, Record<string, number>>> {
  const out: Record<string, Record<string, number>> = {};
  if (!rooms.length) return out;
  await ensure();
  const r = await db()`SELECT room, key, v FROM lernreise_kv WHERE room = ANY(${rooms}) AND key LIKE 'res:%'`;
  for (const x of r) (out[x.room as string] ||= {})[(x.key as string).slice(4)] = Number(x.v);
  return out;
}

// ---- Tafelbild-Archiv: gespeicherte Bilder der Tafel, mit Stunde, Station und Schülern ----
let tbReady: Promise<void> | null = null;
function ensureTb() {
  if (!tbReady) {
    tbReady = (async () => {
      await ensure();
      if (await allTables()) return;
      const sql = db();
      await sql`CREATE TABLE IF NOT EXISTS tafelbilder (
        id SERIAL PRIMARY KEY, room TEXT NOT NULL, lesson_title TEXT NOT NULL, path TEXT NOT NULL,
        station TEXT, note TEXT, student_ids INTEGER[] NOT NULL DEFAULT '{}',
        width INTEGER, height INTEGER, thumb TEXT NOT NULL, image TEXT NOT NULL, created_at BIGINT NOT NULL)`;
      await sql`CREATE INDEX IF NOT EXISTS tafelbilder_created ON tafelbilder (created_at DESC)`;
    })().catch((e) => {
      tbReady = null;
      throw e;
    });
  }
  return tbReady;
}

export type Tafelbild = {
  id: number;
  room: string;
  lessonTitle: string;
  path: string;
  station: string | null;
  note: string | null;
  studentIds: number[];
  width: number | null;
  height: number | null;
  createdAt: number;
};
const toTb = (r: Record<string, unknown>): Tafelbild => ({
  id: Number(r.id),
  room: r.room as string,
  lessonTitle: r.lesson_title as string,
  path: r.path as string,
  station: (r.station as string) ?? null,
  note: (r.note as string) ?? null,
  studentIds: (r.student_ids as number[]) ?? [],
  width: r.width == null ? null : Number(r.width),
  height: r.height == null ? null : Number(r.height),
  createdAt: Number(r.created_at),
});

export async function saveTafelbild(t: Omit<Tafelbild, 'id' | 'createdAt'> & { thumb: string; image: string }) {
  await ensureTb();
  const r = await db()`INSERT INTO tafelbilder (room, lesson_title, path, station, note, student_ids, width, height, thumb, image, created_at)
    VALUES (${t.room}, ${t.lessonTitle}, ${t.path}, ${t.station}, ${t.note}, ${t.studentIds}, ${t.width}, ${t.height}, ${t.thumb}, ${t.image}, ${NOW()})
    RETURNING id, room, lesson_title, path, station, note, student_ids, width, height, created_at`;
  return toTb(r[0]);
}

/** Liste ohne Bilddaten. Mit studentId nur die Bilder aus Stunden dieses Schülers. */
export async function listTafelbilder(studentId?: number): Promise<Tafelbild[]> {
  await ensureTb();
  const sql = db();
  const r =
    studentId === undefined
      ? await sql`SELECT id, room, lesson_title, path, station, note, student_ids, width, height, created_at FROM tafelbilder ORDER BY created_at DESC LIMIT 1000`
      : await sql`SELECT id, room, lesson_title, path, station, note, student_ids, width, height, created_at FROM tafelbilder
                  WHERE ${studentId} = ANY(student_ids) ORDER BY created_at DESC LIMIT 1000`;
  return r.map(toTb);
}

export async function getTafelbildData(id: number, size: 'thumb' | 'full') {
  await ensureTb();
  const sql = db();
  const r = size === 'thumb'
    ? await sql`SELECT student_ids, thumb AS data FROM tafelbilder WHERE id = ${id}`
    : await sql`SELECT student_ids, image AS data FROM tafelbilder WHERE id = ${id}`;
  return r.length ? { studentIds: (r[0].student_ids as number[]) ?? [], data: r[0].data as string } : null;
}

export async function updateTafelbildNote(id: number, note: string | null) {
  await ensureTb();
  await db()`UPDATE tafelbilder SET note = ${note} WHERE id = ${id}`;
}

export async function deleteTafelbild(id: number) {
  await ensureTb();
  await db()`DELETE FROM tafelbilder WHERE id = ${id}`;
}

export async function getKvValue(room: string, key: string): Promise<unknown> {
  await ensure();
  const r = await db()`SELECT v FROM lernreise_kv WHERE room = ${room} AND key = ${key}`;
  return r.length ? r[0].v : null;
}

// ---- Notizen des Lehrers während der Stunde ("Was muss ich vertiefen?") ----
// Nur für den Lehrer, deshalb nicht im geteilten Raumzustand (den lesen auch Schüler).
let notesReady: Promise<void> | null = null;
function ensureNotes() {
  if (!notesReady) {
    notesReady = (async () => {
      await ensure();
      const sql = db();
      const r = await sql`SELECT 1 FROM pg_tables WHERE schemaname = 'public' AND tablename = 'lesson_notes'`;
      if (r.length) return;
      await sql`CREATE TABLE IF NOT EXISTS lesson_notes (
        id SERIAL PRIMARY KEY, room TEXT NOT NULL, student_ids INTEGER[] NOT NULL DEFAULT '{}',
        lesson_title TEXT, station TEXT, text TEXT NOT NULL, done BOOLEAN NOT NULL DEFAULT false,
        created_at BIGINT NOT NULL, done_at BIGINT)`;
      await sql`CREATE INDEX IF NOT EXISTS lesson_notes_room ON lesson_notes (room)`;
    })().catch((e) => {
      notesReady = null;
      throw e;
    });
  }
  return notesReady;
}

export type LessonNote = {
  id: number;
  room: string;
  studentIds: number[];
  lessonTitle: string | null;
  station: string | null;
  text: string;
  done: boolean;
  createdAt: number;
};
const toNote = (r: Record<string, unknown>): LessonNote => ({
  id: Number(r.id),
  room: r.room as string,
  studentIds: (r.student_ids as number[]) ?? [],
  lessonTitle: (r.lesson_title as string) ?? null,
  station: (r.station as string) ?? null,
  text: r.text as string,
  done: !!r.done,
  createdAt: Number(r.created_at),
});

/**
 * Notizen dieser Stunde plus offene (und kürzlich abgehakte) Notizen aus früheren Stunden
 * mit denselben Schülern – so sieht man in der nächsten Stunde, was zu vertiefen ist.
 */
export async function listNotes(room: string) {
  await ensureNotes();
  const sql = db();
  const lesson = await getLesson(room);
  const ids = lesson?.studentIds ?? [];
  const here = await sql`SELECT * FROM lesson_notes WHERE room = ${room} ORDER BY created_at`;
  const earlier = ids.length
    ? await sql`SELECT * FROM lesson_notes WHERE room <> ${room} AND student_ids && ${ids}
                AND (done = false OR done_at > ${NOW() - 7 * 86400e3}) ORDER BY created_at DESC LIMIT 100`
    : [];
  const students = ids.length ? await sql`SELECT id, name FROM students WHERE id = ANY(${ids}) ORDER BY name` : [];
  return {
    here: here.map(toNote),
    earlier: earlier.map(toNote),
    students: students.map((r) => ({ id: Number(r.id), name: r.name as string })),
  };
}

export async function addNote(room: string, text: string, station: string | null) {
  await ensureNotes();
  const lesson = await getLesson(room);
  const r = await db()`INSERT INTO lesson_notes (room, student_ids, lesson_title, station, text, created_at)
    VALUES (${room}, ${lesson?.studentIds ?? []}, ${lesson?.title ?? null}, ${station}, ${text}, ${NOW()}) RETURNING *`;
  return toNote(r[0]);
}

export async function updateNote(id: number, patch: { done?: boolean; text?: string }) {
  await ensureNotes();
  const sql = db();
  if (typeof patch.done === 'boolean')
    await sql`UPDATE lesson_notes SET done = ${patch.done}, done_at = ${patch.done ? NOW() : null} WHERE id = ${id}`;
  if (typeof patch.text === 'string') await sql`UPDATE lesson_notes SET text = ${patch.text} WHERE id = ${id}`;
}

export async function deleteNote(id: number) {
  await ensureNotes();
  await db()`DELETE FROM lesson_notes WHERE id = ${id}`;
}

// ---- Übersicht vergangener Stunden (Lehrer) ----
export type LessonOverview = Lesson & { tafelbilder: number; notes: number; notesOpen: number; pausedAt: unknown };

/** Alle Stunden (auch beendete), neueste zuerst, mit Anzahl Tafelbilder und Notizen. */
export async function lessonHistory(limit = 300): Promise<LessonOverview[]> {
  await ensureTb();
  await ensureNotes();
  const r = await db()`
    SELECT l.*,
      (SELECT count(*)::int FROM tafelbilder t WHERE t.room = l.room) AS tb,
      (SELECT count(*)::int FROM lesson_notes n WHERE n.room = l.room) AS nn,
      (SELECT count(*)::int FROM lesson_notes n WHERE n.room = l.room AND n.done = false) AS no,
      (SELECT v FROM lernreise_kv k WHERE k.room = l.room AND k.key = 'pausedAt') AS pa
    FROM lernreise_lessons l ORDER BY l.created_at DESC LIMIT ${limit}`;
  return r.map((x) => ({ ...toLesson(x), tafelbilder: Number(x.tb), notes: Number(x.nn), notesOpen: Number(x.no), pausedAt: x.pa ?? null }));
}

/** Stunde samt geteiltem Zustand, Tafel, Dateien und Notizen löschen. Tafelbilder bleiben im Archiv. */
export async function deleteLesson(room: string) {
  await ensureNotes();
  const sql = db();
  await sql`DELETE FROM lernreise_kv WHERE room = ${room}`;
  await sql`DELETE FROM lernreise_scene WHERE room = ${room}`;
  await sql`DELETE FROM lernreise_files WHERE room = ${room}`;
  await sql`DELETE FROM lernreise_laser WHERE room = ${room}`;
  await sql`DELETE FROM lesson_notes WHERE room = ${room}`;
  await sql`DELETE FROM lernreise_lessons WHERE room = ${room}`;
}

export async function deleteTafelbilder(ids: number[]) {
  await ensureTb();
  if (!ids.length) return 0;
  const r = await db()`DELETE FROM tafelbilder WHERE id = ANY(${ids}) RETURNING id`;
  return r.length;
}

// ── Gehaltene Stunden pro Tag (Grundlage für die Abrechnung durch Claude) ────────────────
// Ein Eintrag je Stunde und Kalendertag (Europe/Berlin), angelegt beim Live-Schalten.
// Schüler und Titel werden mitkopiert, damit der Eintrag auch nach dem Löschen der Stunde bleibt.
// Keine Geldbeträge, keine Adressen: die Rechnungsdaten liegen nur bei Claude.
let daysReady: Promise<void> | null = null;
function ensureDays() {
  if (!daysReady) {
    daysReady = (async () => {
      await ensure();
      const sql = db();
      const t = await sql`SELECT 1 FROM pg_tables WHERE schemaname = 'public' AND tablename = 'lesson_days'`;
      if (!t.length)
        await sql`CREATE TABLE IF NOT EXISTS lesson_days (
          room TEXT NOT NULL, day DATE NOT NULL, minutes INTEGER NOT NULL, student_ids INTEGER[] NOT NULL DEFAULT '{}',
          title TEXT, created_at BIGINT NOT NULL, PRIMARY KEY (room, day))`;
      const c = await sql`SELECT 1 FROM information_schema.columns WHERE table_name = 'lernreise_lessons' AND column_name = 'duration_min'`;
      if (!c.length) await sql`ALTER TABLE lernreise_lessons ADD COLUMN IF NOT EXISTS duration_min INTEGER`;
    })().catch((e) => {
      daysReady = null;
      throw e;
    });
  }
  return daysReady;
}

/** Heutiges Datum in Deutschland als YYYY-MM-DD. */
export function berlinDay(t = Date.now()) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Berlin' }).format(new Date(t));
}

export async function setLessonDuration(room: string, minutes: number) {
  await ensureDays();
  await db()`UPDATE lernreise_lessons SET duration_min = ${minutes} WHERE room = ${room}`;
}

/** Stunde ist heute live gegangen: Tageseintrag anlegen (bleibt unverändert, wenn es ihn schon gibt). */
export async function markLessonHeld(room: string) {
  await ensureDays();
  const sql = db();
  const r = await sql`SELECT title, student_ids, duration_min FROM lernreise_lessons WHERE room = ${room}`;
  if (!r.length) return;
  const l = r[0];
  await sql`INSERT INTO lesson_days (room, day, minutes, student_ids, title, created_at)
            VALUES (${room}, ${berlinDay()}, ${Number(l.duration_min) || 60}, ${(l.student_ids as number[]) ?? []}, ${l.title as string}, ${NOW()})
            ON CONFLICT (room, day) DO NOTHING`;
}

export type LessonDay = { room: string; day: string; minutes: number; studentIds: number[]; title: string | null };
const toDay = (r: Record<string, unknown>): LessonDay => ({
  room: r.room as string,
  day: typeof r.day === 'string' ? r.day.slice(0, 10) : berlinDay(new Date(r.day as Date).getTime() + 12 * 3600e3),
  minutes: Number(r.minutes),
  studentIds: (r.student_ids as number[]) ?? [],
  title: (r.title as string) ?? null,
});

export async function listLessonDays(from: string, to: string): Promise<LessonDay[]> {
  await ensureDays();
  const r = await db()`SELECT room, to_char(day, 'YYYY-MM-DD') AS day, minutes, student_ids, title FROM lesson_days
                       WHERE day BETWEEN ${from}::date AND ${to}::date ORDER BY day DESC, created_at DESC`;
  return r.map(toDay);
}

export async function updateLessonDay(room: string, day: string, minutes: number) {
  await ensureDays();
  await db()`UPDATE lesson_days SET minutes = ${minutes} WHERE room = ${room} AND day = ${day}::date`;
}

/** Einen Schüler aus einer gehaltenen Stunde nehmen (nicht abrechnen); ist danach niemand mehr drin, fällt der Eintrag weg. */
export async function removeStudentFromLessonDay(room: string, day: string, studentId: number) {
  await ensureDays();
  const sql = db();
  await sql`UPDATE lesson_days SET student_ids = array_remove(student_ids, ${studentId}) WHERE room = ${room} AND day = ${day}::date`;
  await sql`DELETE FROM lesson_days WHERE room = ${room} AND day = ${day}::date AND cardinality(student_ids) = 0`;
}

export async function deleteLessonDay(room: string, day: string) {
  await ensureDays();
  await db()`DELETE FROM lesson_days WHERE room = ${room} AND day = ${day}::date`;
}

// ---- LearnSum: Einstellungen je Schüler (Tagesziel, Beta-Shop), Lernzeit und Shop ----
let lsReady: Promise<void> | null = null;
function ensureLs() {
  if (!lsReady) {
    lsReady = (async () => {
      const sql = db();
      const r = await sql`SELECT count(*)::int AS n FROM pg_tables WHERE schemaname = 'public' AND tablename IN ('learnsome_student', 'learnsome_time')`;
      if (r[0].n === 2) return;
      await sql`CREATE TABLE IF NOT EXISTS learnsome_student (
        student_id INTEGER PRIMARY KEY, cfg JSONB NOT NULL DEFAULT '{}', shop JSONB NOT NULL DEFAULT '{}')`;
      await sql`CREATE TABLE IF NOT EXISTS learnsome_time (
        student_id INTEGER NOT NULL, day TEXT NOT NULL, sec INTEGER NOT NULL DEFAULT 0, t BIGINT NOT NULL,
        PRIMARY KEY (student_id, day))`;
    })().catch((e) => {
      lsReady = null;
      throw e;
    });
  }
  return lsReady;
}

export async function getLsStudent(studentId: number): Promise<{ cfg: unknown; shop: unknown }> {
  await ensureLs();
  const r = await db()`SELECT cfg, shop FROM learnsome_student WHERE student_id = ${studentId}`;
  return r.length ? { cfg: r[0].cfg, shop: r[0].shop } : { cfg: {}, shop: {} };
}

export async function putLsCfg(studentId: number, cfg: unknown) {
  await ensureLs();
  const sql = db();
  await sql`INSERT INTO learnsome_student (student_id, cfg) VALUES (${studentId}, ${sql.json(cfg as never)})
            ON CONFLICT (student_id) DO UPDATE SET cfg = EXCLUDED.cfg`;
}

export async function putLsShop(studentId: number, shop: unknown) {
  await ensureLs();
  const sql = db();
  await sql`INSERT INTO learnsome_student (student_id, shop) VALUES (${studentId}, ${sql.json(shop as never)})
            ON CONFLICT (student_id) DO UPDATE SET shop = EXCLUDED.shop`;
}

/** Lernzeit gutschreiben; höchstens so viel, wie seit der letzten Meldung vergangen ist. */
export async function addLsTime(studentId: number, day: string, sec: number) {
  await ensureLs();
  const sql = db();
  const now = NOW();
  const r = await sql`SELECT t FROM learnsome_time WHERE student_id = ${studentId} ORDER BY t DESC LIMIT 1`;
  const gap = r.length ? Math.floor((now - Number(r[0].t)) / 1000) + 2 : sec;
  const add = Math.max(0, Math.min(sec, gap, 60));
  await sql`INSERT INTO learnsome_time (student_id, day, sec, t) VALUES (${studentId}, ${day}, ${add}, ${now})
            ON CONFLICT (student_id, day) DO UPDATE SET sec = learnsome_time.sec + ${add}, t = ${now}`;
}

export async function getLsTime(studentId: number, day: string) {
  await ensureLs();
  const r = await db()`SELECT COALESCE(SUM(sec), 0)::int AS total, COALESCE(SUM(sec) FILTER (WHERE day = ${day}), 0)::int AS today
                       FROM learnsome_time WHERE student_id = ${studentId}`;
  return { total: Number(r[0].total), today: Number(r[0].today) };
}
