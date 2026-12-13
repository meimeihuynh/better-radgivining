'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

const STARTSIDE = {
  elev: '/mine-avtaler',
  radgiver: '/radgiver',
  admin: '/radgiver',
};

export default function LoginForm({ tittel = 'Logg inn' }) {
  const router = useRouter();
  const [feil, setFeil] = useState('');
  const [laster, setLaster] = useState(false);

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
      router.push(STARTSIDE[svar.rolle] || '/');
      router.refresh();
    } else {
      setFeil(svar.feil || 'Noe gikk galt');
    }
  }

  return (
    <form onSubmit={sendInn} className="space-y-4">
      <h1 className="text-2xl font-bold">{tittel}</h1>
      <div>
        <label htmlFor="epost" className="block mb-1">E-post</label>
        <input id="epost" name="epost" type="email" required autoComplete="username"
          className="w-full border rounded px-3 py-2" />
      </div>
      <div>
        <label htmlFor="passord" className="block mb-1">Passord</label>
        <input id="passord" name="passord" type="password" required autoComplete="current-password"
          className="w-full border rounded px-3 py-2" />
      </div>
      {feil && <p role="alert" className="text-red-700">{feil}</p>}
      <button type="submit" disabled={laster}
        className="bg-green-800 text-white px-5 py-2 rounded disabled:opacity-60">
        {laster ? 'Logger inn...' : 'Logg inn'}
      </button>
    </form>
  );
}