import crypto from 'crypto';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import pool from '@/lib/db';

const COOKIE = 'sesjon';
const TIMER = 8;

const hash = (token) => crypto.createHash('sha256').update(token).digest('hex');

export async function opprettSesjon(brukerId) {
  const token = crypto.randomBytes(32).toString('hex');
  await pool.query(
    'INSERT INTO sesjon (token_hash, bruker_id, utloper) VALUES (?, ?, DATE_ADD(NOW(), INTERVAL ? HOUR))',
    [hash(token), brukerId, TIMER]
  );
  const store = await cookies();
  store.set(COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.COOKIE_SECURE === 'true',
    path: '/',
    maxAge: TIMER * 3600,
  });
}

export async function hentBruker() {
  const store = await cookies();
  const token = store.get(COOKIE)?.value;
  if (!token) return null;
  const [rows] = await pool.query(
    `SELECT b.id, b.navn, b.epost, b.rolle
     FROM sesjon s JOIN bruker b ON b.id = s.bruker_id
     WHERE s.token_hash = ? AND s.utloper > NOW()`,
    [hash(token)]
  );
  return rows[0] || null;
}

export async function avsluttSesjon() {
  const store = await cookies();
  const token = store.get(COOKIE)?.value;
  if (token) await pool.query('DELETE FROM sesjon WHERE token_hash = ?', [hash(token)]);
  store.delete(COOKIE);
}

export async function krevRolle(roller, loginSti) {
  const bruker = await hentBruker();
  if (!bruker || !roller.includes(bruker.rolle)) redirect(loginSti);
  return bruker;
}