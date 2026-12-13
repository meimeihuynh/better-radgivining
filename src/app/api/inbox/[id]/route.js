import pool from '@/lib/db';
import { hentBruker } from '@/lib/auth';

export async function PATCH(request, { params }) {
  const bruker = await hentBruker();
  if (!bruker) return Response.json({ feil: 'Du må være logget inn.' }, { status: 401 });

  const { id } = await params;
  const meldingId = Number(id);
  if (!Number.isInteger(meldingId) || meldingId < 1) {
    return Response.json({ feil: 'Ugyldig melding.' }, { status: 400 });
  }

  const [result] = await pool.query(
    'UPDATE melding SET lest = TRUE WHERE id = ? AND mottaker_id = ?',
    [meldingId, bruker.id]
  );
  if (result.affectedRows === 0) {
    return Response.json({ feil: 'Meldingen finnes ikke eller tilhører en annen bruker.' }, { status: 404 });
  }

  return Response.json({ ok: true });
}
