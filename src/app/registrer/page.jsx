import Link from 'next/link';
import RegisterForm from '../components/RegisterForms';
import styles from './registrer.module.css';

export default function Registrer() {
  return (
    <main className={styles.main}>
      <section className={styles.intro}>
        <p>Skolekonto</p>
        <h1>Kom i gang med dine digitale tjenester</h1>
        <ul>
          <li>Bruk din skoleadresse</li>
          <li>Hold passordet ditt sikkert</li>
          <li>Få tilgang til portal, avtaler og varsler</li>
        </ul>
      </section>
      <div>
        <RegisterForm />
        <p className={styles.loginLink}>
          Har du allerede en bruker? <Link href="/logg-inn">Logg inn</Link>
        </p>
      </div>
    </main>
  );
}