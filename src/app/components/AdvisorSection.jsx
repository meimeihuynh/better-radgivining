import Image from "next/image";
import styles from "./MainContent.module.css";

function AdvisorCard({ advisor }) {
  return (
    <article className={styles.advisorCard}>
      <div className={styles.advisorHeading}>
        <Image
          className={styles.advisorPhoto}
          src={advisor.image}
          alt={`Portrett av ${advisor.name}`}
          width={300}
          height={420}
          sizes="(max-width: 580px) 104px, 112px"
        />
        <div>
          <h3 className={styles.advisorName}>{advisor.name}</h3>
          <p className={styles.advisorRole}>{advisor.role}</p>
        </div>
      </div>

      <div className={styles.advisorBody}>
        <p className={styles.listLabel}>Rådgiver for elever på</p>
        <ul className={styles.programList}>
          {advisor.programs.map((program) => (
            <li key={program}>{program}</li>
          ))}
        </ul>

        <details className={styles.classDetails}>
          <summary>Se klassene rådgiveren følger opp</summary>
          <p>{advisor.classes.join(", ")}</p>
        </details>

        <div className={styles.advisorContacts}>
          <a href={`tel:${advisor.phone}`}>
            <span>Telefon</span>
            <span>{advisor.phoneLabel}</span>
          </a>
          <a href={`mailto:${advisor.email}`}>
            <span>E-post</span>
            <span>{advisor.email}</span>
          </a>
        </div>
      </div>
    </article>
  );
}

export default function AdvisorSection({ advisors }) {
  return (
    <section
      className={styles.advisorSection}
      id="radgivere"
      aria-labelledby="advisor-heading"
    >
      <div className={styles.sectionHeading}>
        <p className={styles.eyebrow}>Møt rådgiverne</p>
        <h2 className={styles.sectionTitle} id="advisor-heading">
          Finn rådgiveren for din klasse
        </h2>
        <p className={styles.sectionIntro}>
          Se hvem som følger opp utdanningsprogrammet eller klassen din. Du kan
          ta direkte kontakt, eller spørre resepsjonen om hjelp.
        </p>
      </div>

      <div className={styles.advisorGrid}>
        {advisors.map((advisor) => (
          <AdvisorCard advisor={advisor} key={advisor.name} />
        ))}
      </div>
    </section>
  );
}
