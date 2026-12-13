import styles from "../page.module.css";
import { PlaceholderLink, SchoolBrand } from "./Shared";

const schools = [
  "Elverum videregående skole",
  "Gjøvik videregående skole",
  "Hamar katedralskole",
  "Lillehammer videregående skole",
  "Ringsaker videregående skole",
  "Vinstra vidaregåande skule",
];

export default function SiteFooter() {
  return (
    <footer className={styles.footer}>
      <div className={styles.footerInner}>
        <div className={styles.footerBrand}>
          <SchoolBrand className={styles.footerLogo} />
        </div>

        <div className={styles.footerColumns}>
          <section>
            <h2>Kontakt skolen</h2>
            <p>Telefon: 62 54 42 00</p>
            <p><PlaceholderLink>Send e-post</PlaceholderLink></p>
            <p><strong>Besøksadresse</strong><br />Ringgata 235<br />2315 Hamar</p>
            <p><PlaceholderLink>Finn oss på kartet</PlaceholderLink></p>
          </section>
          <section>
            <h2>Skoler i Innlandet</h2>
            <div className={styles.schoolLinks}>
              {schools.map((school) => (
                <PlaceholderLink key={school}>{school}</PlaceholderLink>
              ))}
            </div>
          </section>
          <section>
            <h2>Følg oss</h2>
            <p><PlaceholderLink>Facebook</PlaceholderLink></p>
            <p><PlaceholderLink>Instagram</PlaceholderLink></p>
            <p><PlaceholderLink>Innlandet fylkeskommune</PlaceholderLink></p>
          </section>
        </div>

        <nav className={styles.legalLinks} aria-label="Informasjon">
          <PlaceholderLink>Personvern</PlaceholderLink>
          <PlaceholderLink>Informasjonskapsler</PlaceholderLink>
          <PlaceholderLink>Tilgjengelighet</PlaceholderLink>
        </nav>
      </div>
    </footer>
  );
}
