import pool from '@/lib/db';
import { hentBruker } from '@/lib/auth';

export async function PATCH() {
  const bruker = await hentBruker();
  if (!bruker) return Response.json({ feil: 'Du må være logget inn.' }, { status: 401 });

  await pool.query(
    'UPDATE melding SET lest = TRUE WHERE mottaker_id = ? AND lest = FALSE',
    [bruker.id]
  );

  return Response.json({ ok: true });
}
