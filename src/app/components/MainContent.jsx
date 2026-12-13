import styles from "../page.module.css";

export default function MainContent({ advisors }) {
  return (
    <main className={styles.main} id="main-content">
      <article className={styles.article}>
        <h1>Utdannings- og yrkesrådgiver</h1>
        <p className={styles.lead}>
          Usikker på veien videre? Skolens rådgivere kan hjelpe deg med å
          utforske mulighetene dine og finne et valg som passer for deg.
          Kontakt resepsjonen for å avtale en samtale.
        </p>

        <section className={styles.contentSection}>
          <h2>Karriereveiledning</h2>
          <p>
            Sammen kan vi se nærmere på utdanning, arbeid og hva som kan være
            et godt neste steg. Du kan blant annet få hjelp til å:
          </p>
          <ul>
            <li>utforske ulike yrker og utdanningsløp, i Norge og utenlands</li>
            <li>finne fram i informasjon og digitale veiledningsverktøy</li>
            <li>forstå søknadsfrister, opptakskrav og muligheter for støtte</li>
            <li>bli kjent med arbeidslivet og hvordan du søker jobb</li>
          </ul>
        </section>

        <section className={styles.contentSection}>
          <h2>Ønsker du noen å snakke med?</h2>
          <p>
            Det kan oppstå utfordringer hjemme, i vennegjengen eller i
            klassemiljøet. En rådgiver kan lytte, hjelpe deg med å sortere
            situasjonen og finne ut hvem som kan bidra videre.
          </p>
        </section>

        <section className={styles.advisorSection}>
          <h2>Rådgiverne våre</h2>
          <p>
            Rådgiverne følger opp ulike utdanningsprogram. Ta kontakt med
            resepsjonen, så hjelper de deg til riktig person.
          </p>
          <div className={styles.advisorList}>
            {advisors.map((advisor) => (
              <section className={styles.advisorCard} key={advisor.name}>
                <div
                  className={`${styles.avatar} ${styles[advisor.tone]}`}
                  aria-hidden="true"
                >
                  {advisor.initials}
                </div>
                <div className={styles.advisorDetails}>
                  <h3>{advisor.name}</h3>
                  <p className={styles.advisorLabel}>Rådgiver for elever innen:</p>
                  <ul>
                    {advisor.programs.map((program) => (
                      <li key={program}>{program}</li>
                    ))}
                  </ul>
                  <p className={styles.contactHint}>
                    Spør resepsjonen om kontaktinformasjon og hvem som følger
                    opp klassen din.
                  </p>
                </div>
              </section>
            ))}
          </div>
        </section>
        <p className={styles.lastUpdated}>Siden er sist oppdatert nylig.</p>
      </article>
    </main>
  );
}
