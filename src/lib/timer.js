const SLOTT_MIN = 60;

const pad = (n) => String(n).padStart(2, '0');

function plussMinutter(hhmm, min) {
  const [h, m] = hhmm.split(':').map(Number);
  const t = h * 60 + m + min;
  return `${pad(Math.floor(t / 60))}:${pad(t % 60)}`;
}

function osloNa() {
  const d = new Date();
  return {
    dato: d.toLocaleDateString('sv-SE', { timeZone: 'Europe/Oslo' }),
    tid: d.toLocaleTimeString('sv-SE', { timeZone: 'Europe/Oslo', hour: '2-digit', minute: '2-digit' }),
  };
}

export function gyldigDato(dato) {
  return typeof dato === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(dato) && !Number.isNaN(Date.parse(dato));
}

// db kan være pool eller en tilkobling (brukes i transaksjon)
export async function ledigeSlotter(db, radgiverId, dato) {
  const na = osloNa();
  if (dato < na.dato) return [];

  const ukedag = new Date(`${dato}T12:00:00Z`).getUTCDay() || 7; // 1 = mandag ... 7 = søndag

  const [regler] = await db.query(
    `SELECT TIME_FORMAT(fra_tid, '%H:%i') AS fra, TIME_FORMAT(til_tid, '%H:%i') AS til
     FROM tilgjengelighet WHERE radgiver_id = ? AND ukedag = ?`,
    [radgiverId, ukedag]
  );

  const dagStart = `${dato} 00:00:00`;
  const dagSlutt = `${dato} 23:59:59`;
  const [opptatt] = await db.query(
    `SELECT DATE_FORMAT(start_tid, '%Y-%m-%d %H:%i') AS fra, DATE_FORMAT(slutt_tid, '%Y-%m-%d %H:%i') AS til
     FROM timeavtale
     WHERE radgiver_id = ? AND status IN ('venter', 'godtatt') AND start_tid < ? AND slutt_tid > ?
     UNION ALL
     SELECT DATE_FORMAT(start_tid, '%Y-%m-%d %H:%i'), DATE_FORMAT(slutt_tid, '%Y-%m-%d %H:%i')
     FROM blokkert_tid
     WHERE radgiver_id = ? AND start_tid < ? AND slutt_tid > ?`,
    [radgiverId, dagSlutt, dagStart, radgiverId, dagSlutt, dagStart]
  );

  const slotter = [];
  for (const r of regler) {
    for (let t = r.fra; plussMinutter(t, SLOTT_MIN) <= r.til; t = plussMinutter(t, SLOTT_MIN)) {
      const slutt = plussMinutter(t, SLOTT_MIN);
      if (dato === na.dato && t <= na.tid) continue; // allerede passert i dag
      const start = `${dato} ${t}`;
      const sluttTid = `${dato} ${slutt}`;
      const kollisjon = opptatt.some((o) => o.fra < sluttTid && o.til > start);
      if (!kollisjon) slotter.push({ start: t, slutt });
    }
  }
  return slotter;
}