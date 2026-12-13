-- Kjør som MariaDB-administrator:
-- sudo mariadb radgivning < scripts/database-migration.sql

CREATE TABLE IF NOT EXISTS endringsforesporsel (
  id INT NOT NULL AUTO_INCREMENT,
  timeavtale_id INT NOT NULL,
  foreslatt_av ENUM('elev', 'radgiver') NOT NULL,
  foreslatt_av_id INT NOT NULL,
  forslag_start_tid DATETIME NOT NULL,
  forslag_slutt_tid DATETIME NOT NULL,
  begrunnelse TEXT NULL,
  status ENUM('venter', 'godkjent', 'avslatt', 'trukket') NOT NULL DEFAULT 'venter',
  opprettet TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  behandlet TIMESTAMP NULL,
  PRIMARY KEY (id),
  KEY endring_avtale_status (timeavtale_id, status),
  CONSTRAINT endring_avtale_fk FOREIGN KEY (timeavtale_id)
    REFERENCES timeavtale(id),
  CONSTRAINT endring_bruker_fk FOREIGN KEY (foreslatt_av_id)
    REFERENCES bruker(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS avtalehistorikk (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  timeavtale_id INT NULL,
  bruker_id INT NULL,
  handling VARCHAR(80) NOT NULL,
  beskrivelse TEXT NULL,
  opprettet TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY historikk_avtale (timeavtale_id),
  CONSTRAINT historikk_avtale_fk FOREIGN KEY (timeavtale_id)
    REFERENCES timeavtale(id),
  CONSTRAINT historikk_bruker_fk FOREIGN KEY (bruker_id)
    REFERENCES bruker(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
