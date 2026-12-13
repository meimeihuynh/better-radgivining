import mysql from 'mysql2/promise';

if (!process.env.DB_HOST || !process.env.DB_NAME) {
  console.error('Mangler databaseoppsett i miljovariabler.');
  process.exit(1);
}

const db = await mysql.createConnection({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT || 3306,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
});

const requiredTables = [
  'bruker',
  'radgiver',
  'sesjon',
  'kategori',
  'timeavtale',
  'melding',
  'tilgjengelighet',
  'blokkert_tid',
  'endringsforesporsel',
  'avtalehistorikk',
];

const [tables] = await db.query(
  'SELECT TABLE_NAME FROM information_schema.tables WHERE table_schema = ?',
  [process.env.DB_NAME]
);
const existing = new Set(tables.map((row) => row.TABLE_NAME));
const missing = requiredTables.filter((table) => !existing.has(table));

if (missing.length) {
  console.error(`Manglende tabeller: ${missing.join(', ')}`);
  console.error('Kjør scripts/database-migration.sql som MariaDB-administrator.');
  process.exitCode = 1;
} else {
  console.log('Databaseskjema er kompatibelt.');
}

await db.end();
