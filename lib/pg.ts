import postgres from 'postgres';

// Datenbankverbindung für Lernreise, LearnSum und Tafelbilder (lib/db.ts behält seine eigene).
// Supabase vergibt nur wenige Verbindungen; Leerlauf-Verbindungen werden nach 20 s
// freigegeben, damit andere Instanzen nicht warten müssen.
const g = globalThis as unknown as { __pg?: ReturnType<typeof postgres> };

export function pg() {
  if (!g.__pg) {
    const url = process.env.POSTGRES_URL!;
    const local = /localhost|127\.0\.0\.1/.test(url ?? '');
    g.__pg = postgres(url, { ssl: local ? false : 'require', max: 3, idle_timeout: 20, connect_timeout: 10, max_lifetime: 60 * 5, prepare: false });
  }
  return g.__pg;
}
