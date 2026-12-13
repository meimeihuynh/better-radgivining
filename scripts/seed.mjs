import mysql from 'mysql2/promise';
import bcrypt from 'bcryptjs';

const db = await mysql.createConnection({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT || 3306,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
});

const hash = await bcrypt.hash('Test1234!', 10);

const users = [
  ['Admin Bruker', 'admin@skole.test', 'admin'],
  ['Kari Nordmann', 'kari@skole.test', 'radgiver'],
  ['Ola Hansen', 'ola@skole.test', 'radgiver'],
  ['Elev Eksempel', 'elev@skole.test', 'elev'],
];

for (const [navn, epost, rolle] of users) {
  await db.query(
    'INSERT IGNORE INTO bruker (navn, epost, passord_hash, rolle) VALUES (?, ?, ?, ?)',
    [navn, epost, hash, rolle]
  );
}

const advisors = [
  ['kari@skole.test', 'Utdannings- og yrkesrådgiver', 'Hjelper med valg av videregående og studier.', 'Kontor A12'],
  ['ola@skole.test', 'Karriereveileder', 'Hjelper med yrkesvalg og arbeidsliv.', 'Kontor B03'],
];

for (const [epost, tittel, beskrivelse, kontor] of advisors) {
  const [[u]] = await db.query('SELECT id FROM bruker WHERE epost = ?', [epost]);
  const [[finnes]] = await db.query('SELECT id FROM radgiver WHERE bruker_id = ?', [u.id]);
  if (!finnes) {
    const [r] = await db.query(
      'INSERT INTO radgiver (bruker_id, tittel, beskrivelse, kontor) VALUES (?, ?, ?, ?)',
      [u.id, tittel, beskrivelse, kontor]
    );
    // Mandag–fredag 09:00–15:00
    for (let dag = 1; dag <= 5; dag++) {
      await db.query(
        'INSERT INTO tilgjengelighet (radgiver_id, ukedag, fra_tid, til_tid) VALUES (?, ?, ?, ?)',
        [r.insertId, dag, '09:00', '15:00']
      );
    }
  }
}

console.log('Seed ferdig');
await db.end();