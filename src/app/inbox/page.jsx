import { krevRolle } from '@/lib/auth';
import pool from '@/lib/db';
import LogoutButton from '../components/LogoutButton';
import InboxActions, { MarkAllInboxActions } from '../components/InboxActions';
import styles from '../components/Portal.module.css';

export const dynamic = 'force-dynamic';

export default async function Inbox() {
  const bruker = await krevRolle(['elev', 'radgiver', 'admin'], '/logg-inn');
  const [meldinger] = await pool.query(
    `SELECT id, type, hendelse, tittel, tekst, lest, opprettet
     FROM melding
     WHERE mottaker_id = ?
     ORDER BY lest ASC, opprettet DESC
     LIMIT 100`,
    [bruker.id]
  );

  return (
    <main className={styles.portal}>
      <div className={styles.portalHeader}>
        <div>
          <h1>Inbox</h1>
          <p>Varsler for {bruker.navn}</p>
        </div>
        <LogoutButton redirectTil="/logg-inn" />
      </div>
      <MarkAllInboxActions
        antallUleste={meldinger.filter((melding) => !melding.lest).length}
      />

      {meldinger.length ? (
        <div className={styles.messages}>
          {meldinger.map((melding) => (
            <article
              className={`${styles.messageCard} ${melding.lest ? '' : styles.unread}`}
              key={melding.id}
            >
              <p className={styles.messageMeta}>
                {melding.hendelse || melding.type}
              </p>
              <h2>{melding.tittel}</h2>
              <p>{melding.tekst}</p>
              <time>{new Date(melding.opprettet).toLocaleString('nb-NO')}</time>
              {!melding.lest && <InboxActions meldingId={melding.id} />}
            </article>
          ))}
        </div>
      ) : (
        <p className={styles.empty}>Inboxen er tom.</p>
      )}
    </main>
  );
}
