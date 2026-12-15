'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import styles from '../page.module.css';

const portal = {
  elev: '/mine-avtaler',
  radgiver: '/radgiver',
  admin: '/radgiver',
};

export default function ProfileMenu({ navn, rolle }) {
  const router = useRouter();

  async function loggUt() {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/');
    router.refresh();
  }

  return (
    <details className={styles.profileMenu}>
      <summary>
        <span className={styles.profileAvatar} aria-hidden="true">
          {navn.charAt(0).toUpperCase()}
        </span>
        <span>
          <strong>{navn}</strong>
          <small>{rolle === 'elev' ? 'Elev' : rolle === 'admin' ? 'Administrator' : 'Rådgiver'}</small>
        </span>
      </summary>
      <div className={styles.profilePopover}>
        <Link href={portal[rolle] || '/'}>Min portal</Link>
        <Link href="/inbox">Inbox</Link>
        <button type="button" onClick={loggUt}>Logg ut</button>
      </div>
    </details>
  );
}
