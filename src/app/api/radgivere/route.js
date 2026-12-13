import pool from '@/lib/db';

export async function GET() {
  const [rows] = await pool.query(
    `SELECT r.id, b.navn, r.tittel, r.fagomrade, r.klasser, r.telefon, b.epost, r.bilde_url
     FROM radgiver r
     JOIN bruker b ON b.id = r.bruker_id
     WHERE r.aktiv = TRUE
     ORDER BY b.navn`
  );
  return Response.json(rows);
}