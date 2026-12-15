'use client';

import { useRef } from 'react';
import styles from './Portal.module.css';

function formatStatus(status) {
  const labels = {
    venter: 'Venter på svar',
    godtatt: 'Godkjent',
    avslatt: 'Avslått',
    avlyst: 'Avlyst',
    gjennomfort: 'Gjennomført',
  };
  return labels[status] || status;
}

export default function AvtaleDetaljer({ avtale }) {
  const dialogRef = useRef(null);
  const beskrivelse = avtale.beskrivelse?.split('\n').filter(Boolean) || [];

  return (
    <>
      <button
        className={styles.secondaryButton}
        type="button"
        onClick={() => dialogRef.current?.showModal()}
      >
        Vis detaljer
      </button>
      <dialog ref={dialogRef} className={styles.dialog}>
        <div className={styles.detailHeader}>
          <div>
            <p className={styles.detailLabel}>Timeavtale</p>
            <h2>Detaljer</h2>
          </div>
          <button
            className={styles.dialogClose}
            type="button"
            onClick={() => dialogRef.current?.close()}
          >
            Lukk
          </button>
        </div>
        <dl className={styles.details}>
          <div>
            <dt>Status</dt>
            <dd>{formatStatus(avtale.status)}</dd>
          </div>
          <div>
            <dt>Tidspunkt</dt>
            <dd>
              {new Date(avtale.start_tid).toLocaleString('nb-NO')}–
              {new Date(avtale.slutt_tid).toLocaleTimeString('nb-NO', {
                hour: '2-digit',
                minute: '2-digit',
              })}
            </dd>
          </div>
          {avtale.elev_navn && (
            <div>
              <dt>Elev</dt>
              <dd>{avtale.elev_navn}</dd>
            </div>
          )}
          {avtale.radgiver_navn && (
            <div>
              <dt>Rådgiver</dt>
              <dd>{avtale.radgiver_navn}</dd>
            </div>
          )}
          {avtale.klasse && (
            <div>
              <dt>Klasse</dt>
              <dd>{avtale.klasse}</dd>
            </div>
          )}
          {beskrivelse.length > 0 && (
            <div className={styles.detailDescription}>
              <dt>Fra bestillingsskjema</dt>
              <dd>{beskrivelse.map((line) => <span key={line}>{line}</span>)}</dd>
            </div>
          )}
        </dl>
      </dialog>
    </>
  );
}
