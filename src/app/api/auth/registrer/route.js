import bcrypt from 'bcryptjs';
import pool from '@/lib/db';
import { opprettSesjon } from '@/lib/auth';

const DOMENE = (process.env.ALLOWED_EMAIL_DOMAIN || 'innlandetfylke.no').toLowerCase();
const EPOST_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request) {
  const { navn, epost, passord } = await request.json().catch(() => ({}));

  if (typeof navn !== 'string' || typeof epost !== 'string' || typeof passord !== 'string') {
    return Response.json({ feil: 'Ugyldig forespørsel' }, { status: 400 });
  }

  const rensetNavn = navn.trim();
  const rensetEpost = epost.trim().toLowerCase();

  if (rensetNavn.length < 2 || rensetNavn.length > 100) {
    return Response.json({ feil: 'Skriv inn navnet ditt' }, { status: 400 });
  }
  if (!EPOST_REGEX.test(rensetEpost) || !rensetEpost.endsWith(`@${DOMENE}`)) {
    return Response.json({ feil: `Du må bruke en e-postadresse som slutter på @${DOMENE}` }, { status: 400 });
  }
  // bcrypt leser bare de første 72 bytene av et passord
  if (passord.length < 10 || Buffer.byteLength(passord) > 72) {
    return Response.json({ feil: 'Passordet må være minst 10 tegn' }, { status: 400 });
  }

  try {
    const hash = await bcrypt.hash(passord, 10);
    // Rollen settes alltid her på serveren og leses aldri fra forespørselen
    const [res] = await pool.query(
      "INSERT INTO bruker (navn, epost, passord_hash, rolle) VALUES (?, ?, ?, 'elev')",
      [rensetNavn, rensetEpost, hash]
    );
    await opprettSesjon(res.insertId);
    return Response.json({ ok: true, rolle: 'elev' }, { status: 201 });
  } catch (e) {
    if (e.errno === 1062) {
      return Response.json(
        { feil: 'Kunne ikke opprette bruker. Har du allerede en konto, logg inn i stedet.' },
        { status: 409 }
      );
    }
    console.error(e);
    return Response.json({ feil: 'Noe gikk galt' }, { status: 500 });
  }
}