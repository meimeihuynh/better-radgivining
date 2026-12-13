import pool from '@/lib/db';
import { hentBruker } from '@/lib/auth';
import { sjekkTilgjengelighet } from '@/lib/avtale';

export async function PATCH(request, { params }) {
  const bruker = await hentBruker();
  if (!bruker) return Response.json({ feil: 'Du må være logget inn.' }, { status: 401 });
  if (!['radgiver', 'admin'].includes(bruker.rolle)) {
    return Response.json({ feil: 'Ingen tilgang.' }, { status: 403 });
  }

  const { id } = await params;
  const data = await request.json().catch(() => ({}));
  if (!['godkjent', 'avslatt'].includes(data.status)) {
    return Response.json({ feil: 'Ugyldig status.' }, { status: 400 });
  }

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const [[requestRow]] = await connection.query(
      `SELECT f.*, r.bruker_id AS radgiver_bruker_id
       FROM timeavtale f
       JOIN radgiver r ON r.id = f.radgiver_id
       WHERE f.id = ? AND f.status = 'venter'
       FOR UPDATE`,
      [id]
    );
    if (!requestRow) throw Object.assign(new Error('Forespørselen finnes ikke eller er allerede behandlet.'), { statusCode: 404 });

    if (bruker.rolle !== 'admin' && requestRow.radgiver_bruker_id !== bruker.id) {
      throw Object.assign(new Error('Du har ikke tilgang til denne forespørselen.'), { statusCode: 403 });
    }

    await connection.query(
      `UPDATE timeavtale
       SET status = ?, svar_melding = ?
       WHERE id = ?`,
      [data.status === 'godkjent' ? 'godtatt' : 'avslatt', data.melding || null, id]
    );

    if (data.status === 'godkjent') {
      await sjekkTilgjengelighet(
        connection,
        requestRow.radgiver_id,
        requestRow.start_tid,
        requestRow.slutt_tid,
        id
      );

      await connection.query(
        `INSERT INTO melding
          (mottaker_id, avsender_id, timeavtale_id, type, hendelse, tittel, tekst)
         VALUES (?, ?, ?, 'system', 'godtatt', 'Timeforespørselen er godkjent', ?)`,
        [requestRow.elev_id, bruker.id, id, 'Timeforespørselen er godkjent.']
      );
      await connection.query(
        `INSERT INTO avtalehistorikk
          (timeavtale_id, bruker_id, handling, beskrivelse)
         VALUES (?, ?, 'godkjent', 'Timeforespørsel godkjent.')`,
        [id, bruker.id]
      );
    } else {
      await connection.query(
        `INSERT INTO melding
          (mottaker_id, avsender_id, timeavtale_id, type, hendelse, tittel, tekst)
         VALUES (?, ?, ?, 'system', 'avslatt', 'Timeforespørselen er avslått', 'Rådgiveren kunne ikke godkjenne forespørselen.')`,
        [requestRow.elev_id, bruker.id, id]
      );
      await connection.query(
        `INSERT INTO avtalehistorikk
          (timeavtale_id, bruker_id, handling, beskrivelse)
         VALUES (?, ?, 'avslatt', 'Timeforespørsel avslått.')`,
        [id, bruker.id]
      );
    }

    await connection.commit();
    return Response.json({ ok: true });
  } catch (error) {
    await connection.rollback();
    return Response.json(
      { feil: error.message || 'Kunne ikke behandle forespørselen.' },
      { status: error.statusCode || 500 }
    );
  } finally {
    connection.release();
  }
}
