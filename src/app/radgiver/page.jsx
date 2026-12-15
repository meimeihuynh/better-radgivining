import { krevRolle } from '@/lib/auth';
import LogoutButton from '../components/LogoutButton';
import AvtaleHandlinger, {
  AvbestillAvtale,
  Endringsforslag,
  EndringsSvar,
} from '../components/AvtaleHandlinger';
import AvtaleCrudActions from '../components/AvtaleCrudActions';
import AvtaleDetaljer from '../components/AvtaleDetaljer';
import PortalTabs from '../components/PortalTabs';
import Tilgjengelighetskalender from '../components/Tilgjengelighetskalender';
import pool from '@/lib/db';
import styles from '../components/Portal.module.css';

export const dynamic = 'force-dynamic';

export default async function Radgiverportal() {
  const bruker = await krevRolle(['radgiver', 'admin'], '/logg-inn');
  let foresporsler;
  if (bruker.rolle === 'admin') {
    [foresporsler] = await pool.query(
      `SELECT f.id, f.beskrivelse, f.start_tid, f.slutt_tid, f.status, f.opprettet,
              elev.navn AS elev_navn, elev.klassetrinn AS klasse,
              rb.navn AS radgiver_navn
       FROM timeavtale f
       JOIN bruker elev ON elev.id = f.elev_id
       JOIN radgiver r ON r.id = f.radgiver_id
       JOIN bruker rb ON rb.id = r.bruker_id
       WHERE f.status = 'venter'
       ORDER BY f.opprettet DESC`
    );
  } else {
    [foresporsler] = await pool.query(
      `SELECT f.id, f.beskrivelse, f.start_tid, f.slutt_tid, f.status, f.opprettet,
              elev.navn AS elev_navn, elev.klassetrinn AS klasse
       FROM timeavtale f
       JOIN bruker elev ON elev.id = f.elev_id
       JOIN radgiver r ON r.id = f.radgiver_id
       WHERE r.bruker_id = ? AND f.status = 'venter'
       ORDER BY f.opprettet DESC`,
      [bruker.id]
    );
  }

  let avtaler;
  let endringer;
  let historikk;
  let meldinger;
  if (bruker.rolle === 'admin') {
    [avtaler] = await pool.query(
      `SELECT a.id, a.start_tid, a.slutt_tid, a.status, a.beskrivelse,
              elev.navn AS elev_navn, elev.klassetrinn AS klasse,
              rb.navn AS radgiver_navn
       FROM timeavtale a
       JOIN bruker elev ON elev.id = a.elev_id
       JOIN radgiver r ON r.id = a.radgiver_id
       JOIN bruker rb ON rb.id = r.bruker_id
       ORDER BY a.start_tid DESC`
    );
    [endringer] = await pool.query(
      `SELECT e.id, e.timeavtale_id, e.foreslatt_av, e.foreslatt_av_id,
              e.forslag_start_tid, e.forslag_slutt_tid,
              e.begrunnelse, elev.navn AS elev_navn, rb.navn AS radgiver_navn
       FROM endringsforesporsel e
       JOIN timeavtale a ON a.id = e.timeavtale_id
       JOIN bruker elev ON elev.id = a.elev_id
       JOIN radgiver r ON r.id = a.radgiver_id
       JOIN bruker rb ON rb.id = r.bruker_id
       WHERE e.status = 'venter'
       ORDER BY e.opprettet DESC`
    );
    [historikk] = await pool.query(
      `SELECT h.id, h.handling, h.beskrivelse, h.opprettet
       FROM avtalehistorikk h
       ORDER BY h.opprettet DESC
       LIMIT 50`
    );
  } else {
    [avtaler] = await pool.query(
      `SELECT a.id, a.start_tid, a.slutt_tid, a.status, a.beskrivelse,
              elev.navn AS elev_navn, elev.klassetrinn AS klasse
       FROM timeavtale a
       JOIN bruker elev ON elev.id = a.elev_id
       JOIN radgiver r ON r.id = a.radgiver_id
       WHERE r.bruker_id = ?
       ORDER BY a.start_tid DESC`,
      [bruker.id]
    );
    [endringer] = await pool.query(
      `SELECT e.id, e.timeavtale_id, e.foreslatt_av, e.foreslatt_av_id,
              e.forslag_start_tid, e.forslag_slutt_tid,
              e.begrunnelse, elev.navn AS elev_navn
       FROM endringsforesporsel e
       JOIN timeavtale a ON a.id = e.timeavtale_id
       JOIN bruker elev ON elev.id = a.elev_id
       JOIN radgiver r ON r.id = a.radgiver_id
       WHERE r.bruker_id = ? AND e.status = 'venter'
       ORDER BY e.opprettet DESC`,
      [bruker.id]
    );
    [historikk] = await pool.query(
      `SELECT h.id, h.handling, h.beskrivelse, h.opprettet
       FROM avtalehistorikk h
       LEFT JOIN timeavtale a ON a.id = h.timeavtale_id
       WHERE EXISTS (
               SELECT 1 FROM radgiver r WHERE r.id = a.radgiver_id AND r.bruker_id = ?
             )
       ORDER BY h.opprettet DESC
       LIMIT 50`,
      [bruker.id]
    );
  }
  const [[nesteAvtale]] = await pool.query(
    bruker.rolle === 'admin'
      ? `SELECT a.id, a.start_tid, a.slutt_tid, a.beskrivelse, a.status,
                elev.navn AS elev_navn, rb.navn AS radgiver_navn
         FROM timeavtale a
         JOIN bruker elev ON elev.id = a.elev_id
         JOIN radgiver r ON r.id = a.radgiver_id
         JOIN bruker rb ON rb.id = r.bruker_id
         WHERE a.status = 'godtatt' AND a.start_tid >= NOW()
         ORDER BY a.start_tid ASC
         LIMIT 1`
      : `SELECT a.id, a.start_tid, a.slutt_tid, a.beskrivelse, a.status,
                elev.navn AS elev_navn, elev.klassetrinn AS klasse
         FROM timeavtale a
         JOIN bruker elev ON elev.id = a.elev_id
         JOIN radgiver r ON r.id = a.radgiver_id
         WHERE r.bruker_id = ? AND a.status = 'godtatt' AND a.start_tid >= NOW()
         ORDER BY a.start_tid ASC
         LIMIT 1`,
    bruker.rolle === 'admin' ? [] : [bruker.id]
  );
  [meldinger] = await pool.query(
    `SELECT id, type, tittel, tekst, lest, opprettet
     FROM melding
     WHERE mottaker_id = ?
     ORDER BY opprettet DESC
     LIMIT 20`,
    [bruker.id]
  );

  return (
    <main className={styles.portal}>
      <div className={styles.portalHeader}>
        <div>
          <h1>Rådgiverportal</h1>
          <p>Innlogget som {bruker.navn} ({bruker.rolle})</p>
        </div>
        <LogoutButton redirectTil="/logg-inn" />
      </div>

      <div className={styles.summaryGrid} aria-label="Oversikt over portalen">
        <article className={styles.summaryCard}>
          <strong>{nesteAvtale ? '1' : '0'}</strong>
          <span>Kommende avtaler</span>
        </article>
        <article className={styles.summaryCard}>
          <strong>{foresporsler.length}</strong>
          <span>Ventende forespørsler</span>
        </article>
        <article className={styles.summaryCard}>
          <strong>{meldinger.filter((item) => !item.lest).length}</strong>
          <span>Uleste varsler</span>
        </article>
      </div>

      <PortalTabs items={[
        { id: 'oversikt', label: 'Oversikt' },
        { id: 'foresporsler', label: 'Forespørsler' },
        { id: 'avtaler', label: 'Avtaler' },
        { id: 'endringer', label: 'Endringer' },
        ...(bruker.rolle === 'admin' ? [] : [{ id: 'kalender', label: 'Kalender' }]),
        { id: 'inbox', label: 'Inbox' },
        { id: 'historikk', label: 'Historikk' },
      ]}>

      <section id="oversikt" className={styles.section}>
        <h2 className={styles.sectionTitle}>Neste avtale</h2>
        {nesteAvtale ? (
          <article className={styles.nextAppointment}>
            <p>Neste time med</p>
            <h2>{nesteAvtale.elev_navn}</h2>
            {nesteAvtale.radgiver_navn && <p>Rådgiver: {nesteAvtale.radgiver_navn}</p>}
            <strong>{new Date(nesteAvtale.start_tid).toLocaleString('nb-NO')}</strong>
            <span>til {new Date(nesteAvtale.slutt_tid).toLocaleTimeString('nb-NO', { hour: '2-digit', minute: '2-digit' })}</span>
            <div className={styles.actionRow}>
              <AvtaleDetaljer avtale={nesteAvtale} />
            </div>
          </article>
        ) : <p className={styles.empty}>Det er ingen kommende avtaler.</p>}
      </section>

      <section id="foresporsler" className={styles.section}>
      <h2 className={styles.sectionTitle}>Ventende forespørsler</h2>
      {foresporsler.length ? (
        <div className={styles.grid}>
          {foresporsler.map((foresporsel) => (
            <article className={styles.card} key={foresporsel.id}>
              <h2>{foresporsel.beskrivelse?.split('\n')[0]?.replace('Emne: ', '') || 'Timeforespørsel'}</h2>
              <p>{foresporsel.beskrivelse}</p>
              <p>Ønsket: {new Date(foresporsel.start_tid).toLocaleString('nb-NO')}</p>
              {foresporsel.radgiver_navn && <p>Rådgiver: {foresporsel.radgiver_navn}</p>}
              <div className={styles.actionRow}>
                <AvtaleDetaljer avtale={foresporsel} />
              </div>
              <AvtaleHandlinger foresporselId={foresporsel.id} />
              {bruker.rolle !== 'admin' && (
                <AvtaleCrudActions avtale={foresporsel} />
              )}
            </article>
          ))}
        </div>
      ) : <p className={styles.empty}>Det er ingen ventende forespørsler.</p>}
      </section>

      <section id="avtaler" className={styles.section}>
      <h2 className={styles.sectionTitle}>Avtaler</h2>
      {avtaler.length ? (
        <div className={styles.grid}>
          {avtaler.map((avtale) => (
            <article className={styles.card} key={avtale.id}>
              <h2>{avtale.elev_navn}</h2>
              {avtale.radgiver_navn && <p>Rådgiver: {avtale.radgiver_navn}</p>}
              <p>{new Date(avtale.start_tid).toLocaleString('nb-NO')}–{new Date(avtale.slutt_tid).toLocaleTimeString('nb-NO', { hour: '2-digit', minute: '2-digit' })}</p>
              <span className={styles.status}>{avtale.status}</span>
              <div className={styles.actionRow}>
                <AvtaleDetaljer avtale={avtale} />
              </div>
              {avtale.status === 'godtatt' && bruker.rolle !== 'admin' && (
                <div className={styles.actionRow}>
                  <Endringsforslag avtaleId={avtale.id} />
                  <AvbestillAvtale avtaleId={avtale.id} />
                </div>
              )}
            </article>
          ))}
        </div>
      ) : <p className={styles.empty}>Det er ingen avtaler.</p>}
      </section>

      <section id="endringer" className={styles.section}>
      <h2 className={styles.sectionTitle}>Ventende endringsforslag</h2>
      {endringer.length ? (
        <div className={styles.grid}>
          {endringer.map((endring) => (
            <article className={styles.card} key={endring.id}>
              <h2>{endring.elev_navn}</h2>
              {endring.radgiver_navn && <p>Rådgiver: {endring.radgiver_navn}</p>}
              <p>Foreslått tidspunkt: {new Date(endring.forslag_start_tid).toLocaleString('nb-NO')}–{new Date(endring.forslag_slutt_tid).toLocaleTimeString('nb-NO', { hour: '2-digit', minute: '2-digit' })}</p>
              {endring.begrunnelse && <p>{endring.begrunnelse}</p>}
              {bruker.rolle !== 'admin' && (
                <EndringsSvar
                  endringId={endring.id}
                  erForeslattAv={endring.foreslatt_av_id === bruker.id}
                />
              )}
            </article>
          ))}
        </div>
      ) : <p className={styles.empty}>Det er ingen ventende endringsforslag.</p>}
      </section>

      {bruker.rolle !== 'admin' && (
        <section id="kalender" className={styles.section}>
          <h2 className={styles.sectionTitle}>Tilgjengelighet</h2>
          <p className={styles.sectionIntro}>
            Klikk på en tilgjengelig time for å blokkere den. Klikk på en grå time for å åpne den igjen.
          </p>
          <Tilgjengelighetskalender />
        </section>
      )}

      <section id="inbox" className={styles.section}>
      <h2 className={styles.sectionTitle}>Inbox og varsler</h2>
      {meldinger.length ? (
        <div className={styles.messages}>
          {meldinger.map((melding) => (
            <article className={`${styles.messageCard} ${melding.lest ? '' : styles.unread}`} key={melding.id}>
              <h2>{melding.tittel}</h2>
              <p>{melding.tekst}</p>
              <time>{new Date(melding.opprettet).toLocaleString('nb-NO')}</time>
            </article>
          ))}
        </div>
      ) : <p className={styles.empty}>Inboxen er tom.</p>}
      </section>

      <section id="historikk" className={styles.section}>
      <h2 className={styles.sectionTitle}>Avtalehistorikk</h2>
      {historikk.length ? (
        <div className={styles.history}>
          {historikk.map((hendelse) => (
            <article className={styles.historyItem} key={hendelse.id}>
              <strong>{hendelse.handling.replaceAll('_', ' ')}</strong>
              {hendelse.beskrivelse && <p>{hendelse.beskrivelse}</p>}
              <time>{new Date(hendelse.opprettet).toLocaleString('nb-NO')}</time>
            </article>
          ))}
        </div>
      ) : <p className={styles.empty}>Ingen historikk er registrert.</p>}
      </section>
      </PortalTabs>
    </main>
  );
}