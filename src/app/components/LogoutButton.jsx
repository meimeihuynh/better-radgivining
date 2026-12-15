'use client';

import { useRouter } from 'next/navigation';
import styles from './Portal.module.css';

export default function LogoutButton({ redirectTil }) {
  const router = useRouter();

  async function loggUt() {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push(redirectTil);
    router.refresh();
  }

  return (
    <button type="button" onClick={loggUt} className={styles.portalLogout}>
      Logg ut
    </button>
  );
}