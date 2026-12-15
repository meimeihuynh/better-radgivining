import pool from '@/lib/db';
import { hentBruker } from '@/lib/auth';
import { ledigeSlotter, gyldigDato } from '@/lib/timer';

export async function POST(request) {
  const bruker = await hentBruker();
  if (!bruker || bruker.rolle !== 'elev') {
    return Response.json({ feil: 'Du må være logget inn som elev' }, { status: 401 });
  }

  const { radgiver_id, kategori_id, dato, start, beskrivelse } = await request.json().catch(() => ({}));
  const radgiverId = Number(radgiver_id);
  const kategoriId = kategori_id ? Number(kategori_id) : null;

  if (
    !Number.isInteger(radgiverId) || radgiverId < 1 ||
    (kategoriId !== null && !Number.isInteger(kategoriId)) ||
    !gyldigDato(dato) ||
    typeof start !== 'string' || !/^\d{2}:\d{2}$/.test(start)
  ) {
    return Response.json({ feil: 'Ugyldig forespørsel' }, { status: 400 });
  }

  const tekst = typeof beskrivelse === 'string' ? beskrivelse.trim().slice(0, 2000) : '';

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    // Låser rådgiveren, så to elever ikke kan booke samme tid samtidig
    const [[radgiver]] = await conn.query(
      'SELECT id, bruker_id FROM radgiver WHERE id = ? AND aktiv = TRUE FOR UPDATE',
      [radgiverId]
    );
    if (!radgiver) {
      await conn.rollback();
      return Response.json({ feil: 'Rådgiver finnes ikke' }, { status: 404 });
    }

    const slotter = await ledigeSlotter(conn, radgiverId, dato);
    const valgt = slotter.find((s) => s.start === start);
    if (!valgt) {
      await conn.rollback();
      return Response.json({ feil: 'Tidspunktet er ikke ledig' }, { status: 409 });
    }

    const [[elev]] = await conn.query(
      'SELECT navn, klassetrinn FROM bruker WHERE id = ?',
      [bruker.id]
    );
    const detaljtekst = [
      `Elev: ${elev?.navn || bruker.navn}`,
      elev?.klassetrinn ? `Klasse: ${elev.klassetrinn}` : null,
      tekst,
    ].filter(Boolean).join('\n');

    const [res] = await conn.query(
      `INSERT INTO timeavtale (elev_id, radgiver_id, kategori_id, start_tid, slutt_tid, beskrivelse)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [bruker.id, radgiverId, kategoriId, `${dato} ${valgt.start}:00`, `${dato} ${valgt.slutt}:00`, detaljtekst || null]
    );

    // Varsler til Inbox: bekreftelse til eleven og beskjed til rådgiveren
    await conn.query(
      `INSERT INTO melding (mottaker_id, timeavtale_id, type, hendelse, tittel, tekst)
       VALUES (?, ?, 'system', 'mottatt', 'Forespørsel sendt', ?),
              (?, ?, 'system', 'mottatt', 'Ny timeforespørsel', ?)`,
      [
        bruker.id, res.insertId, `Forespørselen din for ${dato} kl. ${valgt.start} er sendt og venter på svar.`,
        radgiver.bruker_id, res.insertId, `${bruker.navn} har bedt om en time ${dato} kl. ${valgt.start}.`,
      ]
    );

    await conn.commit();
    return Response.json({ id: res.insertId, status: 'venter' }, { status: 201 });
  } catch (e) {
    await conn.rollback();
    if (e.errno === 1452) {
      return Response.json({ feil: 'Ugyldig kategori' }, { status: 400 });
    }
    console.error(e);
    return Response.json({ feil: 'Noe gikk galt' }, { status: 500 });
  } finally {
    conn.release();
  }
}