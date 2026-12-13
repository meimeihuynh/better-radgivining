import styles from "./MainContent.module.css";

const questions = [
  {
    question: "Hvordan får jeg en time?",
    answer:
      "Si fra i resepsjonen, så setter de opp en time for deg. Du kan også sende en forespørsel direkte til rådgiveren som følger opp klassen din.",
  },
  {
    question: "Jeg vet ikke hvilken rådgiver jeg skal kontakte",
    answer:
      "Se klassene under rådgiverne lenger opp på siden. Hvis du fortsatt er usikker, hjelper resepsjonen deg til riktig person.",
  },
  {
    question: "Kan jeg snakke om ting som ikke handler om utdanning?",
    answer:
      "Ja. En sosialpedagogisk rådgiver kan snakke med deg om utfordringer med venner, familie eller klassekamerater, og hjelpe deg med å finne støtte også utenfor skolen.",
  },
];

export default function UsefulInformation() {
  return (
    <section
      className={styles.informationSection}
      aria-labelledby="information-heading"
    >
      <div className={styles.informationGrid}>
        <div>
          <p className={styles.eyebrow}>Nyttig informasjon</p>
          <h2 className={styles.sectionTitle} id="information-heading">
            Ofte stilte spørsmål
          </h2>
          <div className={styles.faqList}>
            {questions.map(({ question, answer }) => (
              <details className={styles.faqItem} key={question}>
                <summary>{question}</summary>
                <p>{answer}</p>
              </details>
            ))}
          </div>
        </div>

        <aside className={styles.contactPanel}>
          <p className={styles.eyebrow}>Vi hjelper deg videre</p>
          <h3>Usikker på hvem du skal spørre?</h3>
          <p>
            Ta kontakt med resepsjonen, så hjelper de deg til riktig rådgiver
            og setter opp en time.
          </p>
          <a className={styles.contactPhone} href="tel:+4762544200">
            Ring 62 54 42 00
            <span aria-hidden="true">→</span>
          </a>
        </aside>
      </div>
    </section>
  );
}
