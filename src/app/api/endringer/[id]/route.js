import pool from '@/lib/db';
import { hentBruker } from '@/lib/auth';
import { apiFeil, sjekkTilgjengelighet } from '@/lib/avtale';

export async function PATCH(request, { params }) {
  const bruker = await hentBruker();
  if (!bruker) return Response.json({ feil: 'Du må være logget inn.' }, { status: 401 });

  const { id } = await params;
  const endringId = Number(id);
  const data = await request.json().catch(() => ({}));
  if (!Number.isInteger(endringId) || endringId < 1) {
    return Response.json({ feil: 'Ugyldig endringsforespørsel.' }, { status: 400 });
  }
  if (!['godkjent', 'avslatt', 'trukket'].includes(data.status)) {
    return Response.json({ feil: 'Ugyldig status.' }, { status: 400 });
  }

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const [[endring]] = await connection.query(
      `SELECT e.*, a.elev_id, a.radgiver_id, a.status AS avtale_status,
              r.bruker_id AS radgiver_bruker_id
       FROM endringsforesporsel e
       JOIN timeavtale a ON a.id = e.timeavtale_id
       JOIN radgiver r ON r.id = a.radgiver_id
       WHERE e.id = ? AND e.status = 'venter'
       FOR UPDATE`,
      [endringId]
    );
    if (!endring) throw apiFeil('Endringsforespørselen finnes ikke eller er allerede behandlet.', 404);

    const erForeslattAv = endring.foreslatt_av_id === bruker.id;
    const erMottaker =
      (endring.foreslatt_av === 'elev' && endring.radgiver_bruker_id === bruker.id) ||
      (endring.foreslatt_av === 'radgiver' && endring.elev_id === bruker.id);

    if (data.status === 'trukket') {
      if (!erForeslattAv) throw apiFeil('Bare den som foreslo endringen kan trekke den tilbake.', 403);
    } else if (!erMottaker) {
      throw apiFeil('Bare mottakeren kan svare på endringsforslaget.', 403);
    }

    if (data.status === 'godkjent') {
      if (endring.avtale_status !== 'godtatt') {
        throw apiFeil('Avtalen er ikke lenger aktiv.', 409);
      }
      await sjekkTilgjengelighet(
        connection,
        endring.radgiver_id,
        endring.forslag_start_tid,
        endring.forslag_slutt_tid,
        endring.timeavtale_id
      );
      await connection.query(
        `UPDATE timeavtale
         SET start_tid = ?, slutt_tid = ?
         WHERE id = ?`,
        [endring.forslag_start_tid, endring.forslag_slutt_tid, endring.timeavtale_id]
      );
    }

    await connection.query(
      'UPDATE endringsforesporsel SET status = ?, behandlet = NOW() WHERE id = ?',
      [data.status, endringId]
    );

    const mottakerId = data.status === 'trukket'
      ? (endring.foreslatt_av === 'elev' ? endring.radgiver_bruker_id : endring.elev_id)
      : (endring.foreslatt_av === 'elev' ? endring.elev_id : endring.radgiver_bruker_id);
    const handling = data.status === 'godkjent'
      ? 'endring_godkjent'
      : data.status === 'avslatt'
        ? 'endring_avslatt'
        : 'endring_trukket';
    const hendelse = 'endret';
    const beskrivelse = data.status === 'godkjent'
      ? 'Endringsforslag godkjent og avtalen oppdatert.'
      : data.status === 'avslatt'
        ? 'Endringsforslag avslått. Den opprinnelige avtalen er fortsatt gjeldende.'
        : 'Endringsforslag trukket tilbake.';
    const tittel = data.status === 'godkjent'
      ? 'Endringen er godkjent'
      : data.status === 'avslatt'
        ? 'Endringen er avslått'
        : 'Endringsforslaget er trukket tilbake';

    await connection.query(
      `INSERT INTO melding
        (mottaker_id, avsender_id, timeavtale_id, type, hendelse, tittel, tekst)
       VALUES (?, ?, ?, 'system', ?, ?, ?)`,
      [mottakerId, bruker.id, endring.timeavtale_id, hendelse, tittel, beskrivelse]
    );
    await connection.query(
      `INSERT INTO avtalehistorikk
        (timeavtale_id, bruker_id, handling, beskrivelse)
       VALUES (?, ?, ?, ?)`,
      [endring.timeavtale_id, bruker.id, handling, beskrivelse]
    );

    await connection.commit();
    return Response.json({ ok: true });
  } catch (error) {
    await connection.rollback();
    return Response.json(
      { feil: error.message || 'Kunne ikke behandle endringsforespørselen.' },
      { status: error.statusCode || 500 }
    );
  } finally {
    connection.release();
  }
}
