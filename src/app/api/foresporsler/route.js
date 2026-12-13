import pool from '@/lib/db';
import { hentBruker } from '@/lib/auth';
import { apiFeil, sjekkTilgjengelighet, validerDatoOgTid } from '@/lib/avtale';

function text(value, maxLength) {
  return typeof value === 'string' && value.trim().length > 0
    ? value.trim().slice(0, maxLength)
    : null;
}

export async function POST(request) {
  const bruker = await hentBruker();
  if (!bruker) return Response.json({ feil: 'Du må være logget inn.' }, { status: 401 });
  if (bruker.rolle !== 'elev') {
    return Response.json({ feil: 'Kun elever kan sende forespørsel.' }, { status: 403 });
  }

  const data = await request.json().catch(() => ({}));
  const navn = text(data.navn, 120);
  const klasse = text(data.klasse, 50);
  const emne = text(data.emne, 160);
  const melding = text(data.melding, 3000);
  const radgiverEpost = text(data.radgiverEpost, 190)?.toLowerCase();
  const dato = text(data.dato, 10);
  const tid = text(data.tid, 8);

  if (!navn || !klasse || !emne || !radgiverEpost || !dato || !tid) {
    return Response.json({ feil: 'Fyll ut alle obligatoriske felter.' }, { status: 400 });
  }

  let sluttid;
  try {
    const sluttDatoTid = validerDatoOgTid(dato, tid);
    sluttid = sluttDatoTid;
  } catch (error) {
    return Response.json({ feil: error.message }, { status: error.statusCode || 400 });
  }

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const [[radgiver]] = await connection.query(
      `SELECT r.id, b.id AS bruker_id
       FROM radgiver r JOIN bruker b ON b.id = r.bruker_id
       WHERE b.epost = ? AND r.aktiv = TRUE
       FOR UPDATE`,
      [radgiverEpost]
    );
    if (!radgiver) throw apiFeil('Fant ikke valgt rådgiver.', 404);

    const startDatoTid = `${dato} ${tid}:00`;
    await sjekkTilgjengelighet(connection, radgiver.id, startDatoTid, sluttid);

    const [[elev]] = await connection.query(
      'SELECT navn, klassetrinn FROM bruker WHERE id = ?',
      [bruker.id]
    );
    const beskrivelse = [
      `Emne: ${emne}`,
      elev?.klassetrinn ? `Klasse: ${elev.klassetrinn}` : null,
      melding,
    ].filter(Boolean).join('\n');

    const [result] = await connection.query(
      `INSERT INTO timeavtale
        (elev_id, radgiver_id, kategori_id, start_tid, slutt_tid, beskrivelse)
       VALUES (?, ?, 1, ?, ?, ?)`,
      [bruker.id, radgiver.id, startDatoTid, sluttid, beskrivelse]
    );

    await connection.query(
      `INSERT INTO melding
        (mottaker_id, avsender_id, timeavtale_id, type, hendelse, tittel, tekst)
       VALUES (?, ?, ?, 'system', 'mottatt', 'Ny timeforespørsel', ?)`,
      [radgiver.bruker_id, bruker.id, result.insertId, `${navn} ønsker en samtale om ${emne}.`]
    );
    await connection.query(
      `INSERT INTO avtalehistorikk
        (timeavtale_id, bruker_id, handling, beskrivelse)
       VALUES (?, ?, 'foresporsel_opprettet', ?)`,
      [result.insertId, bruker.id, 'Elevsendt timeforespørsel opprettet.']
    );

    await connection.commit();
    return Response.json({ ok: true, id: result.insertId }, { status: 201 });
  } catch (error) {
    await connection.rollback();
    return Response.json(
      { feil: error.message || 'Kunne ikke sende forespørselen.' },
      { status: error.statusCode || 500 }
    );
  } finally {
    connection.release();
  }
}

export async function GET() {
  const bruker = await hentBruker();
  if (!bruker) return Response.json({ feil: 'Du må være logget inn.' }, { status: 401 });

  if (['radgiver', 'admin'].includes(bruker.rolle)) {
    const [rows] = await pool.query(
      `SELECT f.id, f.beskrivelse, f.start_tid, f.slutt_tid, f.status, f.opprettet,
              elev.navn AS elev_navn
       FROM timeavtale f
       JOIN bruker elev ON elev.id = f.elev_id
       JOIN radgiver r ON r.id = f.radgiver_id
       JOIN bruker rb ON rb.id = r.bruker_id
       WHERE ? = 'admin' OR rb.id = ?
       ORDER BY f.opprettet DESC`,
      [bruker.rolle, bruker.id]
    );
    return Response.json(rows);
  }

  const [rows] = await pool.query(
    `SELECT f.id, f.beskrivelse, f.start_tid, f.slutt_tid, f.status, f.opprettet,
            rb.navn AS radgiver_navn
     FROM timeavtale f
     JOIN radgiver r ON r.id = f.radgiver_id
     JOIN bruker rb ON rb.id = r.bruker_id
     WHERE f.elev_id = ?
     ORDER BY f.opprettet DESC`,
    [bruker.id]
  );
  return Response.json(rows);
}
