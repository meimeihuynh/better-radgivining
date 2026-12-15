'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import styles from './Portal.module.css';

export default function InboxActions({ meldingId }) {
  const router = useRouter();
  const [laster, setLaster] = useState(false);
  const [feil, setFeil] = useState('');

  async function markerSomLest() {
    setLaster(true);
    setFeil('');
    const response = await fetch(`/api/inbox/${meldingId}`, {
      method: 'PATCH',
    });
    const result = await response.json().catch(() => ({}));
    setLaster(false);
    if (!response.ok) {
      setFeil(result.feil || 'Kunne ikke oppdatere meldingen.');
      return;
    }
    router.refresh();
  }

  return (
    <div>
      <button
        className={styles.secondaryButton}
        type="button"
        disabled={laster}
        onClick={markerSomLest}
      >
        {laster ? 'Markerer...' : 'Marker som lest'}
      </button>
      {feil && <p className={styles.errorText} role="alert">{feil}</p>}
    </div>
  );
}

export function MarkAllInboxActions({ antallUleste = 0 }) {
  const router = useRouter();
  const [laster, setLaster] = useState(false);
  const [feil, setFeil] = useState('');

  async function markerAltSomLest() {
    setLaster(true);
    setFeil('');
    const response = await fetch('/api/inbox', { method: 'PATCH' });
    const result = await response.json().catch(() => ({}));
    setLaster(false);
    if (!response.ok) {
      setFeil(result.feil || 'Kunne ikke oppdatere meldingene.');
      return;
    }
    router.refresh();
  }

  if (antallUleste < 1) return null;

  return (
    <div className={styles.markAllRow}>
      <button
        className={styles.secondaryButton}
        type="button"
        disabled={laster}
        onClick={markerAltSomLest}
      >
        {laster ? 'Markerer...' : `Marker alle som lest (${antallUleste})`}
      </button>
      {feil && <p className={styles.errorText} role="alert">{feil}</p>}
    </div>
  );
}
