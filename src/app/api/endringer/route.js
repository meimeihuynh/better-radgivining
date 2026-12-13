import pool from '@/lib/db';
import { hentBruker } from '@/lib/auth';
import { apiFeil, sjekkTilgjengelighet, validerDatoOgTid } from '@/lib/avtale';

function tekst(verdi, maks) {
  return typeof verdi === 'string' && verdi.trim()
    ? verdi.trim().slice(0, maks)
    : null;
}

export async function POST(request) {
  const bruker = await hentBruker();
  if (!bruker) return Response.json({ feil: 'Du må være logget inn.' }, { status: 401 });
  if (!['elev', 'radgiver'].includes(bruker.rolle)) {
    return Response.json({ feil: 'Ingen tilgang.' }, { status: 403 });
  }

  const data = await request.json().catch(() => ({}));
  const avtaleId = Number(data.avtaleId);
  const dato = tekst(data.dato, 10);
  const starttid = tekst(data.starttid, 5);
  const begrunnelse = tekst(data.begrunnelse, 1000);

  if (!Number.isInteger(avtaleId) || avtaleId < 1 || !dato || !starttid) {
    return Response.json({ feil: 'Ugyldig endringsforespørsel.' }, { status: 400 });
  }

  let sluttid;
  try {
    sluttid = validerDatoOgTid(dato, starttid);
  } catch (error) {
    return Response.json({ feil: error.message }, { status: error.statusCode || 400 });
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
    if (bruker.rolle === 'elev' && avtale.elev_id !== bruker.id) {
      throw apiFeil('Du har ikke tilgang til denne avtalen.', 403);
    }
    if (bruker.rolle === 'radgiver' && avtale.radgiver_bruker_id !== bruker.id) {
      throw apiFeil('Du har ikke tilgang til denne avtalen.', 403);
    }

    const [[aktivEndring]] = await connection.query(
      `SELECT id FROM endringsforesporsel
       WHERE timeavtale_id = ? AND status = 'venter'
       LIMIT 1
       FOR UPDATE`,
      [avtaleId]
    );
    if (aktivEndring) {
      throw apiFeil('Avtalen har allerede en ventende endringsforespørsel.', 409);
    }

    const startDatoTid = `${dato} ${starttid}:00`;
    await sjekkTilgjengelighet(connection, avtale.radgiver_id, startDatoTid, sluttid, avtaleId);

    const [result] = await connection.query(
      `INSERT INTO endringsforesporsel
        (timeavtale_id, foreslatt_av, foreslatt_av_id, forslag_start_tid,
         forslag_slutt_tid, begrunnelse)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [avtaleId, bruker.rolle, bruker.id, startDatoTid, sluttid, begrunnelse]
    );

    const mottakerId = bruker.rolle === 'elev' ? avtale.radgiver_bruker_id : avtale.elev_id;
    await connection.query(
      `INSERT INTO melding
        (mottaker_id, avsender_id, timeavtale_id, type, hendelse, tittel, tekst)
       VALUES (?, ?, ?, 'system', 'endret', 'Forslag om å endre avtale', ?)`,
      [mottakerId, bruker.id, avtaleId,
        `Det er foreslått en ny tid: ${dato} kl. ${starttid.slice(0, 5)}.`]
    );
    await connection.query(
      `INSERT INTO avtalehistorikk
        (timeavtale_id, bruker_id, handling, beskrivelse)
       VALUES (?, ?, 'endring_foreslatt', ?)`,
      [avtaleId, bruker.id, `Ny tid foreslått: ${dato} kl. ${starttid.slice(0, 5)}.`]
    );

    await connection.commit();
    return Response.json({ ok: true, id: result.insertId }, { status: 201 });
  } catch (error) {
    await connection.rollback();
    return Response.json(
      { feil: error.message || 'Kunne ikke opprette endringsforespørselen.' },
      { status: error.statusCode || 500 }
    );
  } finally {
    connection.release();
  }
}
