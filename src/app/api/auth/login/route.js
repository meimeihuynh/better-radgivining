import bcrypt from 'bcryptjs';
import pool from '@/lib/db';
import { opprettSesjon } from '@/lib/auth';

const DUMMY_HASH = bcrypt.hashSync('dummy', 10);

export async function POST(request) {
  const { epost, passord } = await request.json().catch(() => ({}));

  if (typeof epost !== 'string' || typeof passord !== 'string') {
    return Response.json({ feil: 'Ugyldig forespørsel' }, { status: 400 });
  }

  const [rows] = await pool.query(
    'SELECT id, passord_hash, rolle FROM bruker WHERE epost = ?',
    [epost.trim().toLowerCase()]
  );
  const bruker = rows[0];

  // Sammenligner alltid, så svartiden ikke avslører om e-posten finnes
  const ok = await bcrypt.compare(passord, bruker ? bruker.passord_hash : DUMMY_HASH);

  if (!bruker || !ok) {
    return Response.json({ feil: 'Feil e-post eller passord' }, { status: 401 });
  }

  await opprettSesjon(bruker.id);
  return Response.json({ ok: true, rolle: bruker.rolle });
}