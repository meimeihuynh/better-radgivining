'use client';

import { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import styles from './Portal.module.css';

function toDateValue(value) {
  return new Date(value).toISOString().slice(0, 10);
}

function toTimeValue(value) {
  return new Date(value).toISOString().slice(11, 16);
}

export default function AvtaleCrudActions({ avtale }) {
  const router = useRouter();
  const dialogRef = useRef(null);
  const [laster, setLaster] = useState(false);
  const [feil, setFeil] = useState('');

  async function lagre(event) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setLaster(true);
    setFeil('');
    const response = await fetch(`/api/time-avtaler/${avtale.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        dato: data.get('dato'),
        starttid: data.get('starttid'),
        beskrivelse: data.get('beskrivelse'),
      }),
    });
    const result = await response.json().catch(() => ({}));
    setLaster(false);
    if (!response.ok) {
      setFeil(result.feil || 'Kunne ikke lagre endringen.');
      return;
    }
    dialogRef.current?.close();
    router.refresh();
  }

  async function slett() {
    if (!window.confirm('Vil du avbestille denne timeforespørselen?')) return;
    setLaster(true);
    setFeil('');
    const response = await fetch(`/api/time-avtaler/${avtale.id}`, {
      method: 'DELETE',
    });
    const result = await response.json().catch(() => ({}));
    setLaster(false);
    if (!response.ok) {
      setFeil(result.feil || 'Kunne ikke avbestille forespørselen.');
      return;
    }
    router.refresh();
  }

  return (
    <div>
      <div className={styles.actionRow}>
        <button
          className={styles.secondaryButton}
          type="button"
          onClick={() => dialogRef.current?.showModal()}
        >
          Rediger
        </button>
        <button
          className={styles.rejectButton}
          type="button"
          disabled={laster}
          onClick={slett}
        >
          {laster ? 'Avbestiller...' : 'Avbestill'}
        </button>
      </div>
      {feil && <p className={styles.errorText} role="alert">{feil}</p>}
      <dialog ref={dialogRef} className={styles.dialog}>
        <form onSubmit={lagre}>
          <h2>Rediger timeforespørsel</h2>
          <p>Endringer på ventende forespørsler kan redigeres før rådgiveren svarer.</p>
          <label>
            Dato
            <input name="dato" type="date" defaultValue={toDateValue(avtale.start_tid)} required />
          </label>
          <label>
            Starttid
            <input name="starttid" type="time" min="08:00" max="15:30" defaultValue={toTimeValue(avtale.start_tid)} required />
          </label>
          <label>
            Beskrivelse
            <textarea name="beskrivelse" rows={4} maxLength={2000} defaultValue={avtale.beskrivelse || ''} />
          </label>
          {feil && <p className={styles.errorText} role="alert">{feil}</p>}
          <div className={styles.actionRow}>
            <button className={styles.approveButton} type="submit" disabled={laster}>
              {laster ? 'Lagrer...' : 'Lagre'}
            </button>
            <button
              className={styles.rejectButton}
              type="button"
              onClick={() => dialogRef.current?.close()}
            >
              Avbryt
            </button>
          </div>
        </form>
      </dialog>
    </div>
  );
}
