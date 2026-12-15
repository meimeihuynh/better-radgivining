'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import styles from './LoginForm.module.css';

const STARTSIDE = {
  elev: '/mine-avtaler',
  radgiver: '/radgiver',
  admin: '/radgiver',
};

export default function LoginForm({ tittel = 'Logg inn', redirectTo = '/' }) {
  const router = useRouter();
  const [feil, setFeil] = useState('');
  const [laster, setLaster] = useState(false);
  const [visPassord, setVisPassord] = useState(false);

  async function sendInn(e) {
    e.preventDefault();
    setFeil('');
    setLaster(true);
    const data = new FormData(e.currentTarget);
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        epost: data.get('epost'),
        passord: data.get('passord'),
      }),
    });
    const svar = await res.json().catch(() => ({}));
    setLaster(false);

    if (res.ok) {
      const isLocal = redirectTo.startsWith('/') && !redirectTo.startsWith('//');
      router.push(isLocal ? redirectTo : STARTSIDE[svar.rolle] || '/');
      router.refresh();
    } else {
      setFeil(svar.feil || 'Noe gikk galt');
    }
  }

  return (
    <form onSubmit={sendInn} className={styles.form}>
      <div className={styles.heading}>
        <p>Hamar katedralskole</p>
        <h1>{tittel}</h1>
        <span>Bruk din skolekonto for å logge inn.</span>
      </div>
      <div className={styles.field}>
        <label htmlFor="epost">E-post</label>
        <input id="epost" name="epost" type="email" required autoComplete="username"
          placeholder="navn@innlandetfylke.no" />
      </div>
      <div className={styles.field}>
        <label htmlFor="passord">Passord</label>
        <div className={styles.passwordField}>
          <input id="passord" name="passord"
            type={visPassord ? 'text' : 'password'}
            required autoComplete="current-password"
            placeholder="Ditt passord" />
          <button
            type="button"
            className={styles.passwordToggle}
            aria-label={visPassord ? 'Skjul passord' : 'Vis passord'}
            aria-pressed={visPassord}
            onClick={() => setVisPassord((forrige) => !forrige)}
          >
            {visPassord ? 'Skjul' : 'Vis'}
          </button>
        </div>
      </div>
      {feil && <p role="alert" className={styles.error}>{feil}</p>}
      <button type="submit" disabled={laster} className={styles.submit}>
        {laster ? 'Logger inn...' : 'Logg inn'}
      </button>
    </form>
  );
}