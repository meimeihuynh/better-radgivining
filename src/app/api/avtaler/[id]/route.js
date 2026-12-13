import pool from '@/lib/db';
import { hentBruker } from '@/lib/auth';
import { apiFeil } from '@/lib/avtale';

export async function PATCH(request, { params }) {
  const bruker = await hentBruker();
  if (!bruker) return Response.json({ feil: 'Du må være logget inn.' }, { status: 401 });
  if (!['elev', 'radgiver'].includes(bruker.rolle)) {
    return Response.json({ feil: 'Ingen tilgang.' }, { status: 403 });
  }

  const { id } = await params;
  const avtaleId = Number(id);
  const data = await request.json().catch(() => ({}));
  if (!Number.isInteger(avtaleId) || avtaleId < 1 || data.status !== 'avlyst') {
    return Response.json({ feil: 'Ugyldig forespørsel.' }, { status: 400 });
  }

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const [[avtale]] = await connection.query(
      `SELECT a.*, r.bruker_id AS radgiver_bruker_id
       FROM timeavtale a
       JOIN radgiver r ON r.id = a.radgiver_id
       WHERE a.id = ? AND a.status = 'godtatt'
       FOR UPDATE`,
      [avtaleId]
    );
    if (!avtale) throw apiFeil('Avtalen finnes ikke eller er ikke aktiv.', 404);
    if (
      (bruker.rolle === 'elev' && avtale.elev_id !== bruker.id) ||
      (bruker.rolle === 'radgiver' && avtale.radgiver_bruker_id !== bruker.id)
    ) {
      throw apiFeil('Du har ikke tilgang til denne avtalen.', 403);
    }

    const [[ventendeEndring]] = await connection.query(
      `SELECT id FROM endringsforesporsel
       WHERE timeavtale_id = ? AND status = 'venter'
       LIMIT 1
       FOR UPDATE`,
      [avtaleId]
    );
    if (ventendeEndring) {
      throw apiFeil('Behandle den ventende endringsforespørselen før avtalen avbestilles.', 409);
    }

    await connection.query(
      `UPDATE timeavtale SET status = 'avlyst' WHERE id = ?`,
      [avtaleId]
    );
    const mottakerId = bruker.rolle === 'elev' ? avtale.radgiver_bruker_id : avtale.elev_id;
    await connection.query(
      `INSERT INTO melding
        (mottaker_id, avsender_id, timeavtale_id, type, hendelse, tittel, tekst)
       VALUES (?, ?, ?, 'system', 'avlyst', 'Avtalen er avbestilt', ?)`,
      [mottakerId, bruker.id, avtaleId, 'Avtalen er avbestilt. Tidspunktet er igjen tilgjengelig.']
    );
    await connection.query(
      `INSERT INTO avtalehistorikk
        (timeavtale_id, bruker_id, handling, beskrivelse)
       VALUES (?, ?, 'avbestilt', 'Avtalen ble avbestilt.')`,
      [avtaleId, bruker.id]
    );

    await connection.commit();
    return Response.json({ ok: true });
  } catch (error) {
    await connection.rollback();
    return Response.json(
      { feil: error.message || 'Kunne ikke avbestille avtalen.' },
      { status: error.statusCode || 500 }
    );
  } finally {
    connection.release();
  }
}
