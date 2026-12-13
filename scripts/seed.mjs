import mysql from 'mysql2/promise';
import bcrypt from 'bcryptjs';

const db = await mysql.createConnection({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT || 3306,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
});

if (!process.env.SEED_PASSWORD) {
  console.error('Sett SEED_PASSWORD i .env.local');
  process.exit(1);
}
const hash = await bcrypt.hash(process.env.SEED_PASSWORD, 10);

// Testkontoer (ikke ekte personer)
const testBrukere = [
  ['Admin Bruker', 'admin@skole.test', 'admin'],
  ['Elev Eksempel', 'elev@skole.test', 'elev'],
];

// Fra skolens side: Utdannings- og yrkesrådgiver (hamar-katedral.vgs.no)
const radgivere = [
  {
    navn: 'Thomas Borthne-Skattum',
    epost: 'thmbor@innlandetfylke.no',
    telefon: '901 19 941',
    fagomrade: 'Elektro, informasjonsteknologi vg2, teknologi- og industrifag, salg, service og reiseliv vg2',
    klasser: '1ELA-C, 2DELA+B, 3DATA+B, 2INF, 1TIA-C, 2KJTA+B, 2PINA+B, 2SALA+B',
  },
  {
    navn: 'Liv Brox Nyvold',
    epost: 'livnyv@innlandetfylke.no',
    telefon: '990 24 880',
    fagomrade: 'Kunst, design og arkitektur, medier og kommunikasjon, medieproduksjon vg2, STS',
    klasser: '1ME, 3MOK, 1KDA+B, 2KDA, 2MED, 1STS',
  },
  {
    navn: 'Marit Engdal',
    epost: 'mateng@innlandetfylke.no',
    telefon: '907 98 281',
    fagomrade: 'Studiespesialisering, medier og kommunikasjon, informasjonsteknologi og medieproduksjon',
    klasser: '1STD-F, 2STE-H, 3STD-F, 2MOK, 1IMC',
  },
  {
    navn: 'Margrethe Nilsen',
    epost: 'magnil@innlandetfylke.no',
    telefon: '484 80 901',
    fagomrade: 'Studiespesialiserende, salg, service og reiseliv',
    klasser: '1STA-C, 2STA-D, 3STA-C, 1SRA+B',
  },
  {
    navn: 'Guro Leifson',
    epost: 'gurlei@innlandetfylke.no',
    telefon: '488 64 063',
    fagomrade: 'Frisør, blomster, interiør og eksponeringsdesign, søm og tekstilhåndverk med studiekompetanse, informasjonsteknologi og medieproduksjon, kunst, design og arkitektur',
    klasser: '1FDA-C, 2FRI, 2IED, 3INT, 1DTA, 2SØT, 3SØT, 3KDA, 1IMA+B',
  },
];

for (const [navn, epost, rolle] of testBrukere) {
  await db.query(
    'INSERT IGNORE INTO bruker (navn, epost, passord_hash, rolle) VALUES (?, ?, ?, ?)',
    [navn, epost, hash, rolle]
  );
}

for (const r of radgivere) {
  await db.query(
    "INSERT IGNORE INTO bruker (navn, epost, passord_hash, rolle) VALUES (?, ?, ?, 'radgiver')",
    [r.navn, r.epost, hash]
  );
  const [[u]] = await db.query('SELECT id FROM bruker WHERE epost = ?', [r.epost]);

  await db.query(
    `INSERT INTO radgiver (bruker_id, tittel, fagomrade, klasser, telefon)
     VALUES (?, 'Rådgiver', ?, ?, ?)
     ON DUPLICATE KEY UPDATE fagomrade = VALUES(fagomrade), klasser = VALUES(klasser), telefon = VALUES(telefon)`,
    [u.id, r.fagomrade, r.klasser, r.telefon]
  );
  const [[rad]] = await db.query('SELECT id FROM radgiver WHERE bruker_id = ?', [u.id]);

  // Plassholder-timeplan: mandag–fredag 09:00–15:00 (skolens side oppgir ikke tider)
  const [[{ antall }]] = await db.query(
    'SELECT COUNT(*) AS antall FROM tilgjengelighet WHERE radgiver_id = ?', [rad.id]
  );
  if (antall === 0) {
    for (let dag = 1; dag <= 5; dag++) {
      await db.query(
        'INSERT INTO tilgjengelighet (radgiver_id, ukedag, fra_tid, til_tid) VALUES (?, ?, ?, ?)',
        [rad.id, dag, '09:00', '15:00']
      );
    }
  }
}

console.log('Seed ferdig');
await db.end();