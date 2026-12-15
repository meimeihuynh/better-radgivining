'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import styles from '../page.module.css';

export default function BackToHome() {
  const pathname = usePathname();
  if (pathname === '/') return null;

  return (
    <Link className={styles.backLink} href="/" aria-label="Tilbake til forsiden">
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M19 12H5M11 18l-6-6 6-6" />
      </svg>
      <span>Forside</span>
    </Link>
  );
}
