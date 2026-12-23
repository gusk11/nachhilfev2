import postgres from 'postgres';

// Eigene Datenbank der Lernwelt (Supabase-Projekt „LearnSum-Abi“), getrennt von LearnSum.
// Variable: LERNWELT_POSTGRES_URL (Transaction-Pooler-URL aus Supabase, nur in Vercel/.env.local).
const g = globalThis as unknown as { __lw?: ReturnType<typeof postgres> };

export function lw() {
  if (!g.__lw) {
    const url = process.env.LERNWELT_POSTGRES_URL;
    if (!url) throw new Error('LERNWELT_POSTGRES_URL fehlt');
    const local = /localhost|127\.0\.0\.1/.test(url);
    g.__lw = postgres(url, { ssl: local ? false : 'require', max: 3, idle_timeout: 20, connect_timeout: 10, max_lifetime: 60 * 5, prepare: false });
  }
  return g.__lw;
}
