'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import styles from './RegisterForm.module.css';

export default function RegisterForm() {
  const router = useRouter();
  const [feil, setFeil] = useState('');
  const [laster, setLaster] = useState(false);

  async function sendInn(e) {
    e.preventDefault();
    setFeil('');
    setLaster(true);
    const data = new FormData(e.currentTarget);
    const res = await fetch('/api/auth/registrer', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        navn: data.get('navn'),
        epost: data.get('epost'),
        passord: data.get('passord'),
      }),
    });
    const svar = await res.json().catch(() => ({}));
    setLaster(false);

    if (res.ok) {
      router.push('/mine-avtaler');
      router.refresh();
    } else {
      setFeil(svar.feil || 'Noe gikk galt');
    }
  }

  return (
    <form onSubmit={sendInn} className={styles.form}>
      <div className={styles.heading}>
        <p>Hamar katedralskole</p>
        <h1>Opprett bruker</h1>
        <span>Opprett en elevkonto for å bruke skolens digitale tjenester.</span>
      </div>
      <div className={styles.field}>
        <label htmlFor="navn">Navn</label>
        <input id="navn" name="navn" type="text" required autoComplete="name"
          placeholder="Ditt fulle navn" />
      </div>
      <div className={styles.field}>
        <label htmlFor="epost">E-post</label>
        <input id="epost" name="epost" type="email" required autoComplete="username"
          placeholder="navn@innlandetfylke.no" />
        <span className={styles.hint}>Bruk en adresse som slutter på @innlandetfylke.no.</span>
      </div>
      <div className={styles.field}>
        <label htmlFor="passord">Passord</label>
        <input id="passord" name="passord" type="password" required minLength={10}
          autoComplete="new-password" placeholder="Minst 10 tegn" />
        <span className={styles.hint}>Velg et unikt passord som du ikke bruker andre steder.</span>
      </div>
      {feil && <p role="alert" className={styles.error}>{feil}</p>}
      <button type="submit" disabled={laster} className={styles.submit}>
        {laster ? 'Oppretter...' : 'Opprett bruker'}
      </button>
    </form>
  );
}