export function apiFeil(melding, statusCode) {
  return Object.assign(new Error(melding), { statusCode });
}

export function leggTilMinutter(dato, tid, minutter) {
  const [aar, maaned, dag] = dato.split('-').map(Number);
  const [timer, minutt] = tid.split(':').map(Number);
  const verdi = new Date(Date.UTC(aar, maaned - 1, dag, timer, minutt + minutter));
  return `${verdi.getUTCFullYear()}-${String(verdi.getUTCMonth() + 1).padStart(2, '0')}-${String(verdi.getUTCDate()).padStart(2, '0')} ${String(verdi.getUTCHours()).padStart(2, '0')}:${String(verdi.getUTCMinutes()).padStart(2, '0')}:00`;
}

export function validerDatoOgTid(dato, starttid) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dato) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(starttid)) {
    throw apiFeil('Dato og tidspunkt må være gyldige.', 400);
  }

  const [aar, maaned, dag] = dato.split('-').map(Number);
  const datoVerdi = new Date(Date.UTC(aar, maaned - 1, dag));
  if (
    datoVerdi.getUTCFullYear() !== aar ||
    datoVerdi.getUTCMonth() !== maaned - 1 ||
    datoVerdi.getUTCDate() !== dag
  ) {
    throw apiFeil('Dato og tidspunkt må være gyldige.', 400);
  }

  const iDag = new Date().toISOString().slice(0, 10);
  if (dato < iDag) {
    throw apiFeil('Tidspunktet kan ikke ligge i fortiden.', 400);
  }

  const sluttid = leggTilMinutter(dato, starttid, 30);
  if (starttid < '08:00' || sluttid.slice(11, 19) > '16:00:00') {
    throw apiFeil('Samtaler må være mellom kl. 08:00 og 16:00.', 400);
  }

  return sluttid;
}

export async function sjekkTilgjengelighet(connection, radgiverId, starttid, sluttid, avtaleId = null) {
  const [[tilgjengelighet]] = await connection.query(
    `SELECT id FROM tilgjengelighet
     WHERE radgiver_id = ? AND ukedag = DAYOFWEEK(?)
       AND fra_tid <= TIME(?) AND til_tid >= TIME(?)
     LIMIT 1
     FOR UPDATE`,
    [radgiverId, starttid, starttid, sluttid]
  );
  if (!tilgjengelighet) {
    throw apiFeil('Rådgiveren er ikke tilgjengelig på dette tidspunktet.', 409);
  }

  const params = [radgiverId, starttid, sluttid];
  let avtaleFilter = '';
  if (avtaleId) {
    avtaleFilter = 'AND id <> ?';
    params.push(avtaleId);
  }

  const [[kollisjon]] = await connection.query(
    `SELECT id FROM timeavtale
     WHERE radgiver_id = ? AND status IN ('venter', 'godtatt')
       AND ? < slutt_tid AND ? > start_tid
       ${avtaleFilter}
     LIMIT 1
     FOR UPDATE`,
    params
  );
  if (kollisjon) {
    throw apiFeil('Tidspunktet er ikke lenger tilgjengelig.', 409);
  }

  const [[blokkert]] = await connection.query(
    `SELECT id FROM blokkert_tid
     WHERE radgiver_id = ? AND ? < slutt_tid AND ? > start_tid
     LIMIT 1
     FOR UPDATE`,
    [radgiverId, starttid, sluttid]
  );
  if (blokkert) {
    throw apiFeil('Tidspunktet er blokkert for rådgiveren.', 409);
  }
}
