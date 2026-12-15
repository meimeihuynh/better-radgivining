import pool from '@/lib/db';
import { hentBruker } from '@/lib/auth';
import { apiFeil, sjekkTilgjengelighet, validerDatoOgTid } from '@/lib/avtale';

async function hentAvtale(connection, id) {
  const [[avtale]] = await connection.query(
    `SELECT a.*, r.bruker_id AS radgiver_bruker_id
     FROM timeavtale a
     JOIN radgiver r ON r.id = a.radgiver_id
     WHERE a.id = ?
     FOR UPDATE`,
    [id]
  );
  return avtale;
}

function harTilgang(bruker, avtale) {
  return bruker.rolle === 'admin' ||
    (bruker.rolle === 'elev' && avtale.elev_id === bruker.id) ||
    (bruker.rolle === 'radgiver' && avtale.radgiver_bruker_id === bruker.id);
}

export async function GET(_request, { params }) {
  const bruker = await hentBruker();
  if (!bruker) return Response.json({ feil: 'Du må være logget inn.' }, { status: 401 });
  const { id } = await params;
  const avtaleId = Number(id);
  if (!Number.isInteger(avtaleId) || avtaleId < 1) {
    return Response.json({ feil: 'Ugyldig avtale.' }, { status: 400 });
  }

  const [[avtale]] = await pool.query(
    `SELECT a.id, a.elev_id, a.radgiver_id, a.kategori_id,
            a.start_tid, a.slutt_tid, a.beskrivelse, a.status,
            a.opprettet, a.oppdatert,
            elev.navn AS elev_navn, rb.navn AS radgiver_navn
     FROM timeavtale a
     JOIN bruker elev ON elev.id = a.elev_id
     JOIN radgiver r ON r.id = a.radgiver_id
     JOIN bruker rb ON rb.id = r.bruker_id
     WHERE a.id = ?`,
    [avtaleId]
  );
  if (!avtale) return Response.json({ feil: 'Avtalen finnes ikke.' }, { status: 404 });
  if (!harTilgang(bruker, avtale)) {
    return Response.json({ feil: 'Du har ikke tilgang til denne avtalen.' }, { status: 403 });
  }

  return Response.json(avtale);
}

export async function PATCH(request, { params }) {
  const bruker = await hentBruker();
  if (!bruker) return Response.json({ feil: 'Du må være logget inn.' }, { status: 401 });
  const { id } = await params;
  const avtaleId = Number(id);
  const data = await request.json().catch(() => ({}));
  if (!Number.isInteger(avtaleId) || avtaleId < 1) {
    return Response.json({ feil: 'Ugyldig avtale.' }, { status: 400 });
  }

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const avtale = await hentAvtale(connection, avtaleId);
    if (!avtale) throw apiFeil('Avtalen finnes ikke.', 404);
    if (!harTilgang(bruker, avtale)) throw apiFeil('Du har ikke tilgang til denne avtalen.', 403);
    if (bruker.rolle !== 'admin' && avtale.status !== 'venter') {
      throw apiFeil('Godkjente avtaler må endres gjennom godkjenningsflyten.', 409);
    }

    const dato = typeof data.dato === 'string' ? data.dato : '';
    const starttid = typeof data.starttid === 'string' ? data.starttid : '';
    const sluttid = validerDatoOgTid(dato, starttid);
    const startDatoTid = `${dato} ${starttid}:00`;
    const beskrivelse = typeof data.beskrivelse === 'string'
      ? data.beskrivelse.trim().slice(0, 2000)
      : avtale.beskrivelse;
    const kategoriId = data.kategori_id === undefined
      ? avtale.kategori_id
      : Number(data.kategori_id);
    if (kategoriId !== null && (!Number.isInteger(kategoriId) || kategoriId < 1)) {
      throw apiFeil('Ugyldig kategori.', 400);
    }

    await sjekkTilgjengelighet(connection, avtale.radgiver_id, startDatoTid, sluttid, avtaleId);
    await connection.query(
      `UPDATE timeavtale
       SET kategori_id = ?, start_tid = ?, slutt_tid = ?, beskrivelse = ?
       WHERE id = ?`,
      [kategoriId, startDatoTid, sluttid, beskrivelse || null, avtaleId]
    );
    await connection.query(
      `INSERT INTO avtalehistorikk
        (timeavtale_id, bruker_id, handling, beskrivelse)
       VALUES (?, ?, 'avtale_redigert', 'Avtalen ble redigert.')`,
      [avtaleId, bruker.id]
    );

    await connection.commit();
    return Response.json({ ok: true });
  } catch (error) {
    await connection.rollback();
    return Response.json(
      { feil: error.message || 'Kunne ikke redigere avtalen.' },
      { status: error.statusCode || 500 }
    );
  } finally {
    connection.release();
  }
}

export async function DELETE(_request, { params }) {
  const bruker = await hentBruker();
  if (!bruker) return Response.json({ feil: 'Du må være logget inn.' }, { status: 401 });
  const { id } = await params;
  const avtaleId = Number(id);
  if (!Number.isInteger(avtaleId) || avtaleId < 1) {
    return Response.json({ feil: 'Ugyldig avtale.' }, { status: 400 });
  }

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const avtale = await hentAvtale(connection, avtaleId);
    if (!avtale) throw apiFeil('Avtalen finnes ikke.', 404);
    if (!harTilgang(bruker, avtale)) throw apiFeil('Du har ikke tilgang til denne avtalen.', 403);
    if (!['venter', 'godtatt'].includes(avtale.status)) {
      throw apiFeil('Avtalen kan ikke slettes eller avbestilles i denne statusen.', 409);
    }

    await connection.query(
      `UPDATE timeavtale SET status = 'avlyst' WHERE id = ?`,
      [avtaleId]
    );
    const mottakerId = bruker.rolle === 'elev'
      ? avtale.radgiver_bruker_id
      : avtale.elev_id;
    await connection.query(
      `INSERT INTO melding
        (mottaker_id, avsender_id, timeavtale_id, type, hendelse, tittel, tekst)
       VALUES (?, ?, ?, 'system', 'avlyst', 'Avtalen er avbestilt', ?)`,
      [mottakerId, bruker.id, avtaleId, 'Avtalen er avbestilt og tidspunktet er frigjort.']
    );
    await connection.query(
      `INSERT INTO avtalehistorikk
        (timeavtale_id, bruker_id, handling, beskrivelse)
       VALUES (?, ?, 'avtale_avlyst', 'Avtalen ble avlyst.')`,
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
