import LoginForm from '../components/LoginForm';
import styles from './logg-inn.module.css';
import Link from 'next/link';

export default async function Innlogging({ searchParams }) {
  const params = await searchParams;
  const redirectTo = typeof params.redirectTo === 'string' ? params.redirectTo : '/';

  return (
    <main className={styles.main}>
      <section className={styles.intro}>
        <p>Hamar katedralskole</p>
        <h1>Velkommen til skolens digitale tjenester</h1>
        <ul>
          <li>Logg inn for å få tilgang til dine tjenester</li>
          <li>Se informasjon og varsler som gjelder deg</li>
          <li>Fortsett der du slapp på nettsiden</li>
        </ul>
      </section>
      <div>
        <LoginForm tittel="Logg inn" redirectTo={redirectTo} />
        <p className={styles.registerLink}>
          Ny elev? <Link href="/registrer">Opprett bruker</Link>
        </p>
      </div>
    </main>
  );
}