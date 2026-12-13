import pool from '@/lib/db';

export async function GET() {
  const [rows] = await pool.query('SELECT id, navn FROM kategori');
  return Response.json(rows);
}