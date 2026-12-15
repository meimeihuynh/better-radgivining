import pool from '@/lib/db';
import { hentBruker } from '@/lib/auth';
import { gyldigDato } from '@/lib/timer';

async function hentRådgiver(bruker) {
  if (bruker.rolle === 'admin') return null;
  const [[radgiver]] = await pool.query(
    'SELECT id FROM radgiver WHERE bruker_id = ?',
    [bruker.id]
  );
  return radgiver;
}

export async function GET(request) {
  const bruker = await hentBruker();
  if (!bruker) return Response.json({ feil: 'Du må være logget inn.' }, { status: 401 });
  if (!['radgiver', 'admin'].includes(bruker.rolle)) {
    return Response.json({ feil: 'Kun rådgivere kan administrere tilgjengelighet.' }, { status: 403 });
  }

  const { searchParams } = new URL(request.url);
  const dato = searchParams.get('dato');
  if (!gyldigDato(dato)) {
    return Response.json({ feil: 'Ugyldig dato.' }, { status: 400 });
  }

  const radgiver = await hentRådgiver(bruker);
  if (!radgiver) return Response.json({ feil: 'Administrator må velge rådgiver.' }, { status: 400 });

  const ukedag = new Date(`${dato}T12:00:00Z`).getUTCDay() || 7;
  const [regler] = await pool.query(
    `SELECT TIME_FORMAT(fra_tid, '%H:%i') AS fra, TIME_FORMAT(til_tid, '%H:%i') AS til
     FROM tilgjengelighet WHERE radgiver_id = ? AND ukedag = ?`,
    [radgiver.id, ukedag]
  );
  const [blokkerte] = await pool.query(
    `SELECT DATE_FORMAT(start_tid, '%H:%i') AS start,
            DATE_FORMAT(slutt_tid, '%H:%i') AS slutt
     FROM blokkert_tid
     WHERE radgiver_id = ? AND DATE(start_tid) = ?`,
    [radgiver.id, dato]
  );
  const [avtaler] = await pool.query(
    `SELECT DATE_FORMAT(start_tid, '%H:%i') AS start,
            DATE_FORMAT(slutt_tid, '%H:%i') AS slutt
     FROM timeavtale
     WHERE radgiver_id = ? AND DATE(start_tid) = ?
       AND status IN ('venter', 'godtatt')`,
    [radgiver.id, dato]
  );

  const slots = [];
  for (const regel of regler) {
    let start = regel.fra;
    while (start < regel.til) {
      const [hour, minute] = start.split(':').map(Number);
      const sluttMinutter = hour * 60 + minute + 60;
      const slutt = `${String(Math.floor(sluttMinutter / 60)).padStart(2, '0')}:${String(sluttMinutter % 60).padStart(2, '0')}`;
      const erBlokkert = blokkerte.some((item) => item.start === start && item.slutt === slutt);
      const erOpptatt = avtaler.some((item) => item.start < slutt && item.slutt > start);
      slots.push({
        start,
        slutt,
        tilgjengelig: !erBlokkert && !erOpptatt,
        opptatt: erOpptatt,
      });
      start = slutt;
    }
  }

  return Response.json(slots);
}

export async function POST(request) {
  const bruker = await hentBruker();
  if (!bruker) return Response.json({ feil: 'Du må være logget inn.' }, { status: 401 });
  if (!['radgiver', 'admin'].includes(bruker.rolle)) {
    return Response.json({ feil: 'Kun rådgivere kan administrere tilgjengelighet.' }, { status: 403 });
  }

  const data = await request.json().catch(() => ({}));
  const dato = typeof data.dato === 'string' ? data.dato : '';
  const start = typeof data.start === 'string' ? data.start : '';
  const tilgjengelig = data.tilgjengelig === true;
  if (!gyldigDato(dato) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(start)) {
    return Response.json({ feil: 'Ugyldig dato eller tid.' }, { status: 400 });
  }

  const radgiver = await hentRådgiver(bruker);
  if (!radgiver) return Response.json({ feil: 'Administrator må velge rådgiver.' }, { status: 400 });
  const [hour, minute] = start.split(':').map(Number);
  const slutt = `${String(hour + Math.floor((minute + 60) / 60)).padStart(2, '0')}:${String((minute + 60) % 60).padStart(2, '0')}:00`;
  const startTid = `${dato} ${start}:00`;
  const sluttTid = `${dato} ${slutt}`;

  if (tilgjengelig) {
    await pool.query(
      `DELETE FROM blokkert_tid
       WHERE radgiver_id = ? AND start_tid = ? AND slutt_tid = ?`,
      [radgiver.id, startTid, sluttTid]
    );
  } else {
    const [[eksisterendeBlokkering]] = await pool.query(
      `SELECT id FROM blokkert_tid
       WHERE radgiver_id = ? AND start_tid = ? AND slutt_tid = ?
       LIMIT 1`,
      [radgiver.id, startTid, sluttTid]
    );
    const [[avtale]] = await pool.query(
      `SELECT id FROM timeavtale
       WHERE radgiver_id = ? AND status IN ('venter', 'godtatt')
         AND start_tid < ? AND slutt_tid > ?
       LIMIT 1`,
      [radgiver.id, sluttTid, startTid]
    );
    if (avtale) {
      return Response.json({ feil: 'Kan ikke blokkere en tid som allerede har en avtale.' }, { status: 409 });
    }
    if (!eksisterendeBlokkering) {
      await pool.query(
        `INSERT INTO blokkert_tid (radgiver_id, start_tid, slutt_tid, arsak)
         VALUES (?, ?, ?, 'Manuelt blokkert')`,
        [radgiver.id, startTid, sluttTid]
      );
    }
  }

  return Response.json({ ok: true });
}
