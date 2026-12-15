import styles from "../page.module.css";
import { SchoolBrand } from "./Shared";
import schoolLinks from "../data/schoolLinks";

const schools = [
  { name: "Elverum videregående skole" },
  { name: "Gjøvik videregående skole" },
  { name: "Hamar katedralskole", href: schoolLinks.home },
  { name: "Lillehammer videregående skole" },
  { name: "Ringsaker videregående skole" },
  { name: "Vinstra vidaregåande skule" },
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
            <h2><a href={schoolLinks.contact}>Kontakt skolen</a></h2>
            <p>Telefon: 62 54 42 00</p>
            <p><a href={schoolLinks.contact}>Send e-post</a></p>
            <p><strong>Besøksadresse</strong><br />Ringgata 235<br />2315 Hamar</p>
            <p><a href={schoolLinks.contact}>Finn oss på kartet</a></p>
          </section>
          <section>
            <h2>Skoler i Innlandet</h2>
            <div className={styles.schoolLinks}>
              {schools.map(({ name, href }) => (
                href ? <a href={href} key={name}>{name}</a> : <span key={name}>{name}</span>
              ))}
            </div>
          </section>
          <section>
            <h2>Følg oss</h2>
            <p>Facebook</p>
            <p>Instagram</p>
            <p>Innlandet fylkeskommune</p>
          </section>
        </div>

        <nav className={styles.legalLinks} aria-label="Informasjon">
          <span>Personvern</span>
          <span>Informasjonskapsler</span>
          <span>Tilgjengelighet</span>
        </nav>
      </div>
    </footer>
  );
}
