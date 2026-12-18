import postgres from 'postgres';

// Eine gemeinsame Datenbankverbindung für die ganze App (statt eigener Pools pro Modul).
// Supabase vergibt nur wenige Verbindungen; Leerlauf-Verbindungen werden nach 20 s
// freigegeben, damit andere Instanzen nicht warten müssen.
const g = globalThis as unknown as { __pg?: ReturnType<typeof postgres> };

export function pg() {
  if (!g.__pg) {
    const url = process.env.POSTGRES_URL!;
    const local = /localhost|127\.0\.0\.1/.test(url ?? '');
    g.__pg = postgres(url, { ssl: local ? false : 'require', max: 3, idle_timeout: 20, connect_timeout: 10, prepare: false });
  }
  return g.__pg;
}
