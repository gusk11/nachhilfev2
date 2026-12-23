import { createHash, randomBytes, randomInt, scrypt as scryptCb, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { cookies } from 'next/headers';
import { lw } from './db';

const scrypt = promisify(scryptCb) as (p: string, s: Buffer, n: number) => Promise<Buffer>;
export const COOKIE = 'lw_sitzung';
const TAGE = 180;
export const MAX_FEHLER = 5;
export const SPERRE_MIN = 15;

export type Spieler = {
  id: number;
  name: string;
  abi_jahr: number | null;
  faecher: Record<string, 'GK' | 'LK'>;
  sums: number;
  deko: Record<string, string>;
  freundes_code: string;
};

export const nameKey = (n: string) => n.trim().replace(/\s+/g, ' ').toLowerCase();
export const nameOk = (n: string) => /^[\p{L}\p{N}][\p{L}\p{N} ._-]{1,23}$/u.test(n.trim());
export const pinOk = (p: string) => /^\d{4}$/.test(p);

export async function pinHash(pin: string) {
  const salz = randomBytes(16);
  const h = await scrypt(pin, salz, 32);
  return `s1$${salz.toString('base64')}$${h.toString('base64')}`;
}

export async function pinPruefen(pin: string, gespeichert: string) {
  const [, s, h] = gespeichert.split('$');
  const soll = Buffer.from(h, 'base64');
  const ist = await scrypt(pin, Buffer.from(s, 'base64'), soll.length);
  return timingSafeEqual(soll, ist);
}

const sha = (t: string) => createHash('sha256').update(t).digest('hex');

export async function neuerFreundesCode(name: string) {
  const basis = (name.normalize('NFD').replace(/[^A-Za-z]/g, '').toUpperCase() + 'SUMI').slice(0, 4);
  for (;;) {
    const code = `${basis}-${randomInt(1000, 10000)}`;
    const [da] = await lw()`select 1 from lw_spieler where freundes_code = ${code}`;
    if (!da) return code;
  }
}

export async function sitzungStarten(spielerId: number) {
  const token = randomBytes(32).toString('base64url');
  const ablauf = new Date(Date.now() + TAGE * 864e5);
  await lw()`insert into lw_sitzung (token_hash, spieler_id, ablauf) values (${sha(token)}, ${spielerId}, ${ablauf})`;
  (await cookies()).set(COOKIE, token, { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/', expires: ablauf });
}

/** Eigenes Konto ohne Anmeldung. Die zufällige PIN kennt niemand, der Stand hängt also am Cookie dieses Browsers. */
export async function gastAnlegen() {
  for (;;) {
    const name = `Gast ${randomInt(100000, 1000000)}`;
    const [neu] = await lw()<{ id: number }[]>`
      insert into lw_spieler (name, name_key, pin_hash, freundes_code)
      values (${name}, ${nameKey(name)}, ${await pinHash(randomBytes(32).toString('hex'))}, ${await neuerFreundesCode(name)})
      on conflict (name_key) do nothing returning id::int as id`;
    if (neu) return sitzungStarten(neu.id);
  }
}

export async function sitzungBeenden() {
  const c = await cookies();
  const t = c.get(COOKIE)?.value;
  if (t) await lw()`delete from lw_sitzung where token_hash = ${sha(t)}`;
  c.delete(COOKIE);
}

/** Angemeldeter Spieler oder null. */
export async function aktuellerSpieler(): Promise<Spieler | null> {
  const t = (await cookies()).get(COOKIE)?.value;
  if (!t) return null;
  const [s] = await lw()<Spieler[]>`
    select s.id::int as id, s.name, s.abi_jahr, s.faecher, s.sums, s.deko, s.freundes_code
    from lw_sitzung z join lw_spieler s on s.id = z.spieler_id
    where z.token_hash = ${sha(t)} and z.ablauf > now()`;
  return s ?? null;
}
