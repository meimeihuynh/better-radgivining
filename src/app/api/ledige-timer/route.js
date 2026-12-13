import pool from '@/lib/db';
import { ledigeSlotter, gyldigDato } from '@/lib/timer';

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const radgiverId = Number(searchParams.get('radgiver_id'));
  const dato = searchParams.get('dato');

  if (!Number.isInteger(radgiverId) || radgiverId < 1 || !gyldigDato(dato)) {
    return Response.json({ feil: 'Ugyldig radgiver_id eller dato (YYYY-MM-DD)' }, { status: 400 });
  }

  const slotter = await ledigeSlotter(pool, radgiverId, dato);
  return Response.json(slotter);
}