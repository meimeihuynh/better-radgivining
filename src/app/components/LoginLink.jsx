'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import styles from '../page.module.css';

export default function LoginLink() {
  const pathname = usePathname();
  return (
    <Link
      className={styles.loginButton}
      href={`/logg-inn?redirectTo=${encodeURIComponent(pathname)}`}
    >
      Logg inn
    </Link>
  );
}
