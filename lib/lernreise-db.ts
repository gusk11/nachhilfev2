import postgres from 'postgres';

// Eigene, kleine Verbindung nur für die Lernreise (geteilter Zustand für Lehrer und Schüler).
// Die Verbindung wird erst beim ersten Zugriff aufgebaut, nicht beim Build.
let _sql: ReturnType<typeof postgres> | null = null;
function db() {
  if (!_sql) {
    const url = process.env.POSTGRES_URL!;
    const local = /localhost|127\.0\.0\.1/.test(url);
    _sql = postgres(url, { ssl: local ? false : 'require', max: 1, idle_timeout: 20 });
  }
  return _sql;
}

let ready: Promise<void> | null = null;
function ensure() {
  if (!ready) {
    ready = (async () => {
      const sql = db();
      await sql`CREATE TABLE IF NOT EXISTS lernreise_kv (
        room TEXT NOT NULL, key TEXT NOT NULL, v JSONB, t BIGINT NOT NULL,
        PRIMARY KEY (room, key))`;
      await sql`CREATE TABLE IF NOT EXISTS lernreise_scene (
        room TEXT NOT NULL, id TEXT NOT NULL, el JSONB NOT NULL,
        version INTEGER NOT NULL, nonce BIGINT NOT NULL, t BIGINT NOT NULL,
        PRIMARY KEY (room, id))`;
      // Supabase: Tabellen nicht über die öffentliche API freigeben (Zugriff nur über unsere Server-Route)
      await sql`ALTER TABLE lernreise_kv ENABLE ROW LEVEL SECURITY`;
      await sql`ALTER TABLE lernreise_scene ENABLE ROW LEVEL SECURITY`;
    })().catch((e) => {
      ready = null;
      throw e;
    });
  }
  return ready;
}

const NOW = () => Date.now();

export async function readRoom(room: string, since: number) {
  await ensure();
  const sql = db();
  const kv = await sql`SELECT key AS k, v, t FROM lernreise_kv WHERE room = ${room} AND t > ${since}`;
  const scene = await sql`SELECT el, t FROM lernreise_scene WHERE room = ${room} AND t > ${since}`;
  let now = since;
  for (const r of kv) now = Math.max(now, Number(r.t));
  for (const r of scene) now = Math.max(now, Number(r.t));
  return {
    kv: kv.map((r) => ({ k: r.k as string, v: r.v, t: Number(r.t) })),
    scene: scene.map((r) => r.el),
    now,
  };
}

export async function writeKv(room: string, entries: Record<string, unknown>) {
  await ensure();
  const sql = db();
  // Monotone Zeitmarke: mindestens größer als alles bisher Geschriebene in diesem Raum
  const max = await sql`SELECT GREATEST(COALESCE((SELECT MAX(t) FROM lernreise_kv WHERE room = ${room}), 0),
                                         COALESCE((SELECT MAX(t) FROM lernreise_scene WHERE room = ${room}), 0)) AS m`;
  let t = Math.max(NOW(), Number(max[0].m) + 1);
  for (const [key, value] of Object.entries(entries)) {
    await sql`INSERT INTO lernreise_kv (room, key, v, t) VALUES (${room}, ${key}, ${sql.json(value as never)}, ${t})
              ON CONFLICT (room, key) DO UPDATE SET v = EXCLUDED.v, t = EXCLUDED.t`;
    t += 1;
  }
}

type SceneEl = { id: string; version: number; versionNonce: number } & Record<string, unknown>;

export async function writeScene(room: string, elements: SceneEl[]) {
  await ensure();
  const sql = db();
  const max = await sql`SELECT GREATEST(COALESCE((SELECT MAX(t) FROM lernreise_kv WHERE room = ${room}), 0),
                                         COALESCE((SELECT MAX(t) FROM lernreise_scene WHERE room = ${room}), 0)) AS m`;
  let t = Math.max(NOW(), Number(max[0].m) + 1);
  for (const el of elements) {
    // nur überschreiben, wenn die Version neuer ist (bei Gleichstand entscheidet der Nonce)
    await sql`INSERT INTO lernreise_scene (room, id, el, version, nonce, t)
              VALUES (${room}, ${el.id}, ${sql.json(el as never)}, ${el.version}, ${el.versionNonce}, ${t})
              ON CONFLICT (room, id) DO UPDATE SET el = EXCLUDED.el, version = EXCLUDED.version,
                nonce = EXCLUDED.nonce, t = EXCLUDED.t
              WHERE lernreise_scene.version < EXCLUDED.version
                 OR (lernreise_scene.version = EXCLUDED.version AND lernreise_scene.nonce > EXCLUDED.nonce)`;
    t += 1;
  }
}

export async function resetRoom(room: string) {
  await ensure();
  const sql = db();
  await sql`DELETE FROM lernreise_kv WHERE room = ${room}`;
  await sql`DELETE FROM lernreise_scene WHERE room = ${room}`;
  await sql`INSERT INTO lernreise_kv (room, key, v, t) VALUES (${room}, '__reset', ${sql.json({ at: NOW() })}, ${NOW()})`;
}
