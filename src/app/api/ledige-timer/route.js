import pool from '@/lib/db';
import { ledigeSlotter, gyldigDato } from '@/lib/timer';

function addMinutes(time, minutes) {
  const [hour, minute] = time.split(':').map(Number);
  const total = hour * 60 + minute + minutes;
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
}

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const radgiverId = Number(searchParams.get('radgiver_id'));
  const dato = searchParams.get('dato');

  if (!Number.isInteger(radgiverId) || radgiverId < 1 || !gyldigDato(dato)) {
    return Response.json({ feil: 'Ugyldig radgiver_id eller dato (YYYY-MM-DD)' }, { status: 400 });
  }

  const ledige = await ledigeSlotter(pool, radgiverId, dato);
  const ukedag = new Date(`${dato}T12:00:00Z`).getUTCDay() || 7;
  const [regler] = await pool.query(
    `SELECT TIME_FORMAT(fra_tid, '%H:%i') AS fra, TIME_FORMAT(til_tid, '%H:%i') AS til
     FROM tilgjengelighet WHERE radgiver_id = ? AND ukedag = ?`,
    [radgiverId, ukedag]
  );
  const slotter = [];
  for (const regel of regler) {
    for (let start = regel.fra; addMinutes(start, 60) <= regel.til; start = addMinutes(start, 60)) {
      const slutt = addMinutes(start, 60);
      const ledig = ledige.some((slot) => slot.start === start);
      slotter.push({ start, slutt, tilgjengelig: ledig });
    }
  }
  return Response.json(slotter);
}