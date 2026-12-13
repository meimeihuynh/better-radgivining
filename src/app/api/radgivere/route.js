import pool from '@/lib/db';

export async function GET() {
  const [rows] = await pool.query(
    `SELECT r.id, b.navn, r.tittel, r.beskrivelse, r.kontor
     FROM radgiver r
     JOIN bruker b ON b.id = r.bruker_id
     WHERE r.aktiv = TRUE`
  );
  return Response.json(rows);
}