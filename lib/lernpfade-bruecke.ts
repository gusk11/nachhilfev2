import { createCipheriv, createDecipheriv, createHmac, hkdfSync, randomBytes } from 'node:crypto';
import { cookies } from 'next/headers';
import { pg } from './pg';
import { verifyToken } from './auth';

/* Brücke zur zweiten App „LearnSum Lernpfade“ (eigenes Vercel-Projekt, wird über rewrites in next.config.ts
   unter unserer Adresse eingebunden). Hier: hinterlegte Konten (Name + PIN je Schüler, 0 = Lehrer) und die
   automatische Anmeldung. Die PIN liegt verschlüsselt in der Datenbank (AES-256-GCM, Schlüssel aus JWT_SECRET).
   An der Lernpfade-App wird nichts geändert; wir rufen nur ihre vorhandene Anmeldung auf. Konten legen wir dort nie an. */

export const LERNPFADE_URL = (process.env.LERNPFADE_URL || 'https://learnsum-lernpfade.vercel.app').replace(/\/+$/, '');
/** Sitzungs-Cookie der Lernpfade-App (dort: lib/lernwelt/auth.ts). */
export const LW_COOKIE = 'lw_sitzung';
/** Unser Merker: Die Sitzung stammt von der Brücke und gehört zu diesem Nutzer. */
export const BRUECKE_COOKIE = 'lw_bruecke';
export const LEHRER_ID = 0;

// Gleiche Regeln wie in der Lernpfade-App
export const nameOk = (n: string) => /^[\p{L}\p{N}][\p{L}\p{N} ._-]{1,23}$/u.test(n.trim());
export const pinOk = (p: string) => /^\d{4}$/.test(p);
const nameKey = (n: string) => n.trim().replace(/\s+/g, ' ').toLowerCase();

const sql = () => pg();
const secret = () => process.env.JWT_SECRET || 'default-secret-change-in-production';
const key = () => Buffer.from(hkdfSync('sha256', secret(), 'learnsum', 'lernpfade-pin', 32));

function encrypt(text: string) {
  const iv = randomBytes(12);
  const c = createCipheriv('aes-256-gcm', key(), iv);
  const body = Buffer.concat([c.update(text, 'utf8'), c.final()]);
  return `v1.${iv.toString('base64url')}.${c.getAuthTag().toString('base64url')}.${body.toString('base64url')}`;
}
function decrypt(enc: string): string | null {
  try {
    const [v, iv, tag, body] = enc.split('.');
    if (v !== 'v1') return null;
    const d = createDecipheriv('aes-256-gcm', key(), Buffer.from(iv, 'base64url'));
    d.setAuthTag(Buffer.from(tag, 'base64url'));
    return Buffer.concat([d.update(Buffer.from(body, 'base64url')), d.final()]).toString('utf8');
  } catch {
    return null; // z. B. JWT_SECRET wurde geändert
  }
}
const merker = (id: number) => createHmac('sha256', secret()).update(`lernpfade:${id}`).digest('base64url').slice(0, 22);

let ready: Promise<void> | null = null;
function ensure() {
  if (!ready) {
    ready = (async () => {
      const [t] = await sql()`SELECT 1 FROM pg_tables WHERE schemaname = 'public' AND tablename = 'lernpfade_konten'`;
      if (t) return;
      await sql()`CREATE TABLE IF NOT EXISTS lernpfade_konten (
        student_id INTEGER PRIMARY KEY, name TEXT NOT NULL, pin_enc TEXT NOT NULL,
        fehler TEXT, updated BIGINT NOT NULL)`;
    })().catch((e) => {
      ready = null;
      throw e;
    });
  }
  return ready;
}

/** fehler: Grund, warum die letzte Anmeldung scheiterte. Solange er steht, versuchen wir es nicht erneut (sonst sperrt die Lernpfade-App das Konto). */
export type Konto = { studentId: number; name: string; fehler: string | null; updated: number };
const toKonto = (r: Record<string, unknown>): Konto => ({ studentId: Number(r.student_id), name: r.name as string, fehler: (r.fehler as string) ?? null, updated: Number(r.updated) });

export async function listKonten(): Promise<Konto[]> {
  await ensure();
  return (await sql()`SELECT student_id, name, fehler, updated FROM lernpfade_konten ORDER BY student_id`).map(toKonto);
}
export async function getKonto(id: number): Promise<Konto | null> {
  await ensure();
  const r = await sql()`SELECT student_id, name, fehler, updated FROM lernpfade_konten WHERE student_id = ${id}`;
  return r.length ? toKonto(r[0]) : null;
}
export async function setKonto(id: number, name: string, pin: string) {
  await ensure();
  await sql()`INSERT INTO lernpfade_konten (student_id, name, pin_enc, fehler, updated) VALUES (${id}, ${name.trim().replace(/\s+/g, ' ')}, ${encrypt(pin)}, NULL, ${Date.now()})
              ON CONFLICT (student_id) DO UPDATE SET name = EXCLUDED.name, pin_enc = EXCLUDED.pin_enc, fehler = NULL, updated = EXCLUDED.updated`;
}
export async function deleteKonto(id: number) {
  await ensure();
  await sql()`DELETE FROM lernpfade_konten WHERE student_id = ${id}`;
}
async function setFehler(id: number, fehler: string | null) {
  await sql()`UPDATE lernpfade_konten SET fehler = ${fehler} WHERE student_id = ${id}`;
}

/** Wer ist bei uns angemeldet? Lehrer → Konto 0, Schüler → seine ID. */
export async function ich(): Promise<{ id: number; teacher: boolean } | null> {
  const token = (await cookies()).get('auth_token')?.value;
  const me = token && verifyToken(token);
  if (!me) return null;
  if (me.role === 'teacher') return { id: LEHRER_ID, teacher: true };
  const id = Number(me.studentId);
  return me.role === 'student' && Number.isInteger(id) && id > 0 ? { id, teacher: false } : null;
}

const opts = (expires?: Date) => ({ httpOnly: true, sameSite: 'lax' as const, secure: process.env.NODE_ENV === 'production', path: '/', ...(expires && { expires }) });

async function remote(path: string, init: RequestInit) {
  return fetch(LERNPFADE_URL + path, { ...init, cache: 'no-store', redirect: 'manual', signal: AbortSignal.timeout(8000) });
}

/** Sitzung der Lernpfade-App in diesem Browser beenden (Cookie weg, dort abmelden). */
async function sitzungWeg(dortAbmelden = true) {
  const c = await cookies();
  const t = c.get(LW_COOKIE)?.value;
  if (t && dortAbmelden) await remote('/api/abi/abmelden', { method: 'POST', headers: { cookie: `${LW_COOKIE}=${t}` } }).catch(() => {});
  c.delete(LW_COOKIE);
  c.delete(BRUECKE_COOKIE);
}

/** Bei unserem Abmelden: eine von der Brücke gesetzte Lernpfade-Sitzung mit beenden. */
export async function lernpfadeAbmelden() {
  const c = await cookies();
  if (c.get(BRUECKE_COOKIE)) await sitzungWeg();
}

/** Gehört eine von der Brücke gesetzte Sitzung zu jemand anderem (Nutzerwechsel am selben Gerät), wird sie entfernt. */
export async function fremdeSitzungWeg(id: number) {
  const c = await cookies();
  const m = c.get(BRUECKE_COOKIE)?.value;
  if (m && m !== merker(id)) await sitzungWeg();
}

type Profil = { name: string; abi_jahr: number | null; faecher: Record<string, string> };
export type Anmeldung =
  | { ok: true; konto: true; name: string; faecher: Record<string, string>; eingerichtet: boolean }
  | { ok: true; konto: false }
  | { ok: false; konto: true; fehler: string };

const FEHLER = {
  pin: 'Name oder PIN stimmen nicht mit dem Konto in den Lernpfaden überein.',
  frei: 'Dieses Konto gibt es in den Lernpfaden noch nicht.',
  schluessel: 'Die PIN lässt sich nicht mehr lesen. Bitte neu eintragen.',
};

/**
 * Sorgt dafür, dass dieser Browser in der Lernpfade-App als der bei uns angemeldete Nutzer angemeldet ist.
 * Ohne hinterlegtes Konto: eine Sitzung, die von der Brücke stammt, wird entfernt (sonst bliebe der Vorgänger angemeldet).
 */
export async function lernpfadeAnmelden(id: number): Promise<Anmeldung> {
  const c = await cookies();
  await ensure();
  const [row] = await sql()`SELECT name, pin_enc, fehler FROM lernpfade_konten WHERE student_id = ${id}`;
  if (!row) {
    if (c.get(BRUECKE_COOKIE)) await sitzungWeg();
    return { ok: true, konto: false };
  }
  const name = row.name as string;
  const profil = async (token: string): Promise<Profil | null> => {
    const r = await remote('/api/abi/profil', { headers: { cookie: `${LW_COOKIE}=${token}` } });
    return r.ok ? ((await r.json()) as Profil) : null;
  };
  const fertig = (p: Profil): Anmeldung => ({ ok: true, konto: true, name: p.name, faecher: p.faecher ?? {}, eingerichtet: p.abi_jahr != null });

  // Schon als der Richtige angemeldet? Dann keine neue Sitzung anlegen.
  const have = c.get(LW_COOKIE)?.value;
  if (have && c.get(BRUECKE_COOKIE)?.value === merker(id)) {
    const p = await profil(have).catch(() => null);
    if (p && nameKey(p.name) === nameKey(name)) return fertig(p);
  }
  if (have) await sitzungWeg(!!c.get(BRUECKE_COOKIE)); // fremde oder abgelaufene Sitzung

  if (row.fehler) return { ok: false, konto: true, fehler: row.fehler as string };
  const pin = decrypt(row.pin_enc as string);
  if (!pin) {
    await setFehler(id, FEHLER.schluessel);
    return { ok: false, konto: true, fehler: FEHLER.schluessel };
  }
  let res: Response;
  try {
    // nie { anlegen: true }: Konten legt Gustav in der Lernpfade-App selbst an
    res = await remote('/api/abi/anmelden', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name, pin }) });
  } catch {
    return { ok: false, konto: true, fehler: 'Die Lernpfade sind gerade nicht erreichbar.' };
  }
  const j: { ok?: boolean; frei?: boolean; fehler?: string } = await res.json().catch(() => ({}));
  if (res.status === 400 || res.status === 401 || j.frei) {
    // nicht wiederholen: nach einigen Fehlversuchen sperrt die Lernpfade-App das Konto
    const f = j.frei ? FEHLER.frei : FEHLER.pin;
    await setFehler(id, f);
    return { ok: false, konto: true, fehler: f };
  }
  if (!res.ok || !j.ok) return { ok: false, konto: true, fehler: res.status === 429 ? 'Das Konto ist in den Lernpfaden kurz gesperrt (zu viele Fehlversuche). Bitte später noch einmal.' : 'Die Anmeldung in den Lernpfaden hat nicht geklappt.' };

  // Set-Cookie der Lernpfade-App übernehmen und auf unserer Adresse setzen
  const set = res.headers.getSetCookie().find((s) => s.startsWith(LW_COOKIE + '='));
  const token = set?.split(';')[0].slice(LW_COOKIE.length + 1);
  if (!token) return { ok: false, konto: true, fehler: 'Die Anmeldung in den Lernpfaden hat nicht geklappt.' };
  const exp = set!.match(/;\s*expires=([^;]+)/i)?.[1];
  const bis = exp && !isNaN(Date.parse(exp)) ? new Date(exp) : new Date(Date.now() + 180 * 864e5);
  c.set(LW_COOKIE, decodeURIComponent(token), opts(bis));
  c.set(BRUECKE_COOKIE, merker(id), opts(bis));
  const p = await profil(decodeURIComponent(token)).catch(() => null);
  return p ? fertig(p) : { ok: true, konto: true, name, faecher: {}, eingerichtet: false };
}

/** Nach dem Speichern eines Kontos: einmal prüfen, ob Name und PIN dort stimmen (ohne Cookie, Sitzung gleich wieder beenden). */
export async function kontoPruefen(id: number): Promise<{ ok: boolean; fehler?: string }> {
  await ensure();
  const [row] = await sql()`SELECT name, pin_enc FROM lernpfade_konten WHERE student_id = ${id}`;
  const pin = row && decrypt(row.pin_enc as string);
  if (!row || !pin) return { ok: false, fehler: FEHLER.schluessel };
  try {
    const res = await remote('/api/abi/anmelden', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: row.name, pin }) });
    const j: { ok?: boolean; frei?: boolean } = await res.json().catch(() => ({}));
    if (res.ok && j.ok) {
      const token = res.headers.getSetCookie().find((s) => s.startsWith(LW_COOKIE + '='))?.split(';')[0].slice(LW_COOKIE.length + 1);
      if (token) await remote('/api/abi/abmelden', { method: 'POST', headers: { cookie: `${LW_COOKIE}=${token}` } }).catch(() => {});
      return { ok: true };
    }
    if (res.status === 400 || res.status === 401 || j.frei) {
      const f = j.frei ? FEHLER.frei : FEHLER.pin;
      await setFehler(id, f);
      return { ok: false, fehler: f };
    }
    return { ok: false, fehler: res.status === 429 ? 'Das Konto ist dort kurz gesperrt (zu viele Fehlversuche). Gespeichert ist es trotzdem.' : 'Gespeichert, aber die Prüfung hat nicht geklappt.' };
  } catch {
    return { ok: false, fehler: 'Gespeichert, aber die Lernpfade sind gerade nicht erreichbar.' };
  }
}

/** Nur Pfade der eingebundenen App, nur relativ (kein Weiterleiten nach außen). */
export function zielOk(weiter: string | null | undefined): string | null {
  if (!weiter || !/^\/(abi|labor|lernwelt-vorschau)(\/|\?|$)/.test(weiter) || /[\\\s]|\/\//.test(weiter.split('?')[0])) return null;
  return weiter;
}
