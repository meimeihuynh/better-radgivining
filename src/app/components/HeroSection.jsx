import styles from "./MainContent.module.css";
import BookingDialog from "./BookingDialog";

export default function HeroSection({ advisors, bruker }) {
  return (
    <section className={styles.hero} aria-labelledby="page-heading">
      <div className={styles.heroCopy}>
        <p className={styles.eyebrow}>Utdannings- og yrkesrådgivning</p>
        <h1 className={styles.heroTitle} id="page-heading">
          Finn veien videre – vi hjelper deg
        </h1>
        <p className={styles.heroText}>
          Snakk med en rådgiver om utdanning, jobbmuligheter eller det som skjer
          i skolehverdagen. Sammen kan dere finne ut av hva som blir et godt
          neste steg for deg.
        </p>
        <div className={styles.heroActions}>
          <BookingDialog advisors={advisors} bruker={bruker} />
          <a className={styles.secondaryLink} href="#radgivere">
            Se rådgiverne
          </a>
          <a className={styles.resourceLink} href="/ressurser">
            Sjekk ressurser og verktøy
            <span aria-hidden="true">→</span>
          </a>
        </div>
        <p className={styles.heroHint}>
          Usikker på hvem du skal snakke med? Resepsjonen hjelper deg videre.
        </p>
      </div>

      <div className={styles.heroVisual}>
        <svg
          className={styles.heroIllustration}
          viewBox="0 0 560 380"
          role="img"
          aria-label="En sti gjennom et grønt landskap"
        >
          <rect width="560" height="380" fill="#eaf4ed" />
          <circle cx="430" cy="73" r="36" fill="#d5eadc" />
          <path
            d="M0 197 98 133l69 45 93-91 98 93 76-61 126 86v174H0Z"
            fill="#c5e1d0"
          />
          <path
            d="m0 247 103-45 82 48 102-77 80 66 74-42 119 50v133H0Z"
            fill="#8fbea2"
          />
          <path
            d="M0 291c84-44 157-27 228 4 75 33 132 30 194 1 50-23 89-27 138-17v101H0Z"
            fill="#4d8968"
          />
          <path
            d="M343 380c-5-42-34-55-61-73-28-19-34-40-18-60 17-22 16-43-5-65-18-20-20-39-5-67"
            fill="none"
            stroke="#f8fbf8"
            strokeLinecap="round"
            strokeWidth="34"
          />
          <path
            d="M343 380c-5-42-34-55-61-73-28-19-34-40-18-60 17-22 16-43-5-65-18-20-20-39-5-67"
            fill="none"
            stroke="#b8d6c3"
            strokeDasharray="5 11"
            strokeLinecap="round"
            strokeWidth="2"
          />
        </svg>
        <div className={styles.heroVisualNote}>
          <span className={styles.noteMark} aria-hidden="true">
            ✓
          </span>
          <p>
            <strong>Et valg av gangen</strong>
            <span>Du trenger ikke ha alle svarene nå.</span>
          </p>
        </div>
      </div>
    </section>
  );
}
