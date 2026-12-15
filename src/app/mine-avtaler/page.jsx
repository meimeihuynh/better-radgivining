import { krevRolle } from '@/lib/auth';
import LogoutButton from '../components/LogoutButton';
import { AvbestillAvtale, Endringsforslag, EndringsSvar } from '../components/AvtaleHandlinger';
import AvtaleCrudActions from '../components/AvtaleCrudActions';
import AvtaleDetaljer from '../components/AvtaleDetaljer';
import PortalTabs from '../components/PortalTabs';
import pool from '@/lib/db';
import styles from '../components/Portal.module.css';

export const dynamic = 'force-dynamic';

export default async function MineAvtaler() {
  const bruker = await krevRolle(['elev'], '/logg-inn');
  const [foresporsler] = await pool.query(
    `SELECT f.id, f.beskrivelse, f.start_tid, f.slutt_tid, f.status, f.opprettet,
            rb.navn AS radgiver_navn
     FROM timeavtale f
     JOIN radgiver r ON r.id = f.radgiver_id
     JOIN bruker rb ON rb.id = r.bruker_id
     WHERE f.elev_id = ?
     ORDER BY f.opprettet DESC`,
    [bruker.id]
  );
  const [avtaler] = await pool.query(
    `SELECT a.id, a.start_tid, a.slutt_tid, a.status, a.beskrivelse,
            rb.navn AS radgiver_navn
     FROM timeavtale a
     JOIN radgiver r ON r.id = a.radgiver_id
     JOIN bruker rb ON rb.id = r.bruker_id
     WHERE a.elev_id = ? AND a.status = 'godtatt'
     ORDER BY a.start_tid DESC`,
    [bruker.id]
  );
  const [[nesteAvtale]] = await pool.query(
    `SELECT a.id, a.start_tid, a.slutt_tid, a.beskrivelse, a.status,
            rb.navn AS radgiver_navn
     FROM timeavtale a
     JOIN radgiver r ON r.id = a.radgiver_id
     JOIN bruker rb ON rb.id = r.bruker_id
     WHERE a.elev_id = ? AND a.status = 'godtatt' AND a.start_tid >= NOW()
     ORDER BY a.start_tid ASC
     LIMIT 1`,
    [bruker.id]
  );
  const [meldinger] = await pool.query(
    `SELECT id, type, tittel, tekst, lest, opprettet
     FROM melding
     WHERE mottaker_id = ?
     ORDER BY opprettet DESC
     LIMIT 20`,
    [bruker.id]
  );
  const [endringer] = await pool.query(
    `SELECT e.id, e.timeavtale_id, e.foreslatt_av, e.foreslatt_av_id,
            e.forslag_start_tid, e.forslag_slutt_tid,
            e.begrunnelse, e.opprettet,
            rb.navn AS radgiver_navn
     FROM endringsforesporsel e
     JOIN timeavtale a ON a.id = e.timeavtale_id
     JOIN radgiver r ON r.id = a.radgiver_id
     JOIN bruker rb ON rb.id = r.bruker_id
     WHERE a.elev_id = ? AND e.status = 'venter'
     ORDER BY e.opprettet DESC`,
    [bruker.id]
  );
  const [historikk] = await pool.query(
    `SELECT h.id, h.handling, h.beskrivelse, h.opprettet
     FROM avtalehistorikk h
     LEFT JOIN timeavtale a ON a.id = h.timeavtale_id
     WHERE a.elev_id = ?
     ORDER BY h.opprettet DESC
     LIMIT 50`,
    [bruker.id]
  );

  return (
    <main className={styles.portal}>
      <div className={styles.portalHeader}>
        <div>
          <h1>Mine avtaler</h1>
          <p>Innlogget som {bruker.navn}</p>
        </div>
        <LogoutButton redirectTil="/logg-inn" />
      </div>

      <div className={styles.summaryGrid} aria-label="Oversikt over avtaler">
        <article className={styles.summaryCard}>
          <strong>{nesteAvtale ? '1' : '0'}</strong>
          <span>Kommende avtaler</span>
        </article>
        <article className={styles.summaryCard}>
          <strong>{foresporsler.filter((item) => item.status === 'venter').length}</strong>
          <span>Ventende forespørsler</span>
        </article>
        <article className={styles.summaryCard}>
          <strong>{meldinger.filter((item) => !item.lest).length}</strong>
          <span>Uleste varsler</span>
        </article>
      </div>

      <PortalTabs items={[
        { id: 'oversikt', label: 'Oversikt' },
        { id: 'avtaler', label: 'Avtaler' },
        { id: 'foresporsler', label: 'Forespørsler' },
        { id: 'endringer', label: 'Endringer' },
        { id: 'inbox', label: 'Inbox' },
        { id: 'historikk', label: 'Historikk' },
      ]}>
      <section id="oversikt" className={styles.section}>
        <h2 className={styles.sectionTitle}>Neste avtale</h2>
        {nesteAvtale ? (
          <article className={styles.nextAppointment}>
            <p>Neste time hos</p>
            <h2>{nesteAvtale.radgiver_navn}</h2>
            <strong>{new Date(nesteAvtale.start_tid).toLocaleString('nb-NO')}</strong>
            <span>til {new Date(nesteAvtale.slutt_tid).toLocaleTimeString('nb-NO', { hour: '2-digit', minute: '2-digit' })}</span>
            <div className={styles.actionRow}>
              <AvtaleDetaljer avtale={nesteAvtale} />
            </div>
          </article>
        ) : <p className={styles.empty}>Du har ingen kommende avtaler.</p>}
      </section>

      <section id="avtaler" className={styles.section}>
      <h2 className={styles.sectionTitle}>Mine avtaler</h2>
      {avtaler.length ? (
        <div className={styles.grid}>
          {avtaler.map((avtale) => (
            <article className={styles.card} key={avtale.id}>
              <h2>{avtale.radgiver_navn}</h2>
              <p>{new Date(avtale.start_tid).toLocaleString('nb-NO')}–{new Date(avtale.slutt_tid).toLocaleTimeString('nb-NO', { hour: '2-digit', minute: '2-digit' })}</p>
              <span className={styles.status}>{avtale.status}</span>
              <div className={styles.actionRow}>
                <AvtaleDetaljer avtale={avtale} />
              </div>
              {avtale.status === 'godtatt' && (
                <div className={styles.actionRow}>
                  <Endringsforslag avtaleId={avtale.id} />
                  <AvbestillAvtale avtaleId={avtale.id} />
                </div>
              )}
            </article>
          ))}
        </div>
      ) : <p className={styles.empty}>Du har ingen godkjente avtaler ennå.</p>}
      </section>

      <section id="endringer" className={styles.section}>
      <h2 className={styles.sectionTitle}>Ventende endringsforslag</h2>
      {endringer.length ? (
        <div className={styles.grid}>
          {endringer.map((endring) => (
            <article className={styles.card} key={endring.id}>
              <h2>{endring.radgiver_navn}</h2>
              <p>Foreslått tidspunkt: {new Date(endring.forslag_start_tid).toLocaleString('nb-NO')}–{new Date(endring.forslag_slutt_tid).toLocaleTimeString('nb-NO', { hour: '2-digit', minute: '2-digit' })}</p>
              {endring.begrunnelse && <p>{endring.begrunnelse}</p>}
              <EndringsSvar
                endringId={endring.id}
                erForeslattAv={endring.foreslatt_av_id === bruker.id}
              />
            </article>
          ))}
        </div>
      ) : <p className={styles.empty}>Det er ingen ventende endringsforslag.</p>}
      </section>

      <section id="foresporsler" className={styles.section}>
      <h2 className={styles.sectionTitle}>Forespørsler</h2>
      {foresporsler.length ? (
        <div className={styles.grid}>
          {foresporsler.map((foresporsel) => (
            <article className={styles.card} key={foresporsel.id}>
              <h2>{foresporsel.beskrivelse?.split('\n')[0]?.replace('Emne: ', '') || 'Timeforespørsel'}</h2>
              <p>Rådgiver: {foresporsel.radgiver_navn}</p>
              <p>Ønsket tidspunkt: {new Date(foresporsel.start_tid).toLocaleString('nb-NO')}</p>
              <span className={styles.status}>{foresporsel.status}</span>
              <div className={styles.actionRow}>
                <AvtaleDetaljer avtale={foresporsel} />
              </div>
              {foresporsel.status === 'venter' && (
                <AvtaleCrudActions avtale={foresporsel} />
              )}
            </article>
          ))}
        </div>
      ) : <p className={styles.empty}>Du har ingen timeforespørsler.</p>}
      </section>

      <section id="inbox" className={styles.section}>
      <h2 className={styles.sectionTitle}>Inbox og varsler</h2>
      {meldinger.length ? (
        <div className={styles.messages}>
          {meldinger.map((melding) => (
            <article className={`${styles.messageCard} ${melding.lest ? '' : styles.unread}`} key={melding.id}>
              <h2>{melding.tittel}</h2>
              <p>{melding.tekst}</p>
              <p>{new Date(melding.opprettet).toLocaleString('nb-NO')}</p>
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