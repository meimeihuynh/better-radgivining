import styles from "./MainContent.module.css";

const areas = [
  {
    title: "Utdanningsvalg",
    description:
      "Utforsk utdanning og yrker, både i Norge og i utlandet. Få hjelp til å finne fram i informasjon og veiledningsverktøy.",
    icon: "education",
  },
  {
    title: "Jobb og karriere",
    description:
      "Bli kjent med yrker og arbeidsmarkedet, forstå søknadsfrister og få veiledning i hvordan du søker jobb.",
    icon: "career",
  },
  {
    title: "Trivsel og skolehverdag",
    description:
      "Snakk om utfordringer med venner, familie eller klassemiljø. Rådgiveren kan hjelpe deg med å finne videre støtte.",
    icon: "wellbeing",
  },
];

function AreaIcon({ type }) {
  if (type === "education") {
    return (
      <svg viewBox="0 0 32 32" aria-hidden="true">
        <path d="m3 12 13-7 13 7-13 7-13-7Z" />
        <path d="M9 16v6c4 3 10 3 14 0v-6m6-4v9" />
      </svg>
    );
  }

  if (type === "career") {
    return (
      <svg viewBox="0 0 32 32" aria-hidden="true">
        <rect x="4" y="10" width="24" height="17" rx="2" />
        <path d="M11 10V6h10v4m-17 7h24m-15 0v3h6v-3" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 32 32" aria-hidden="true">
      <path d="M16 27S4 20 4 12a6 6 0 0 1 12-1 6 6 0 0 1 12 1c0 8-12 15-12 15Z" />
      <path d="M9 16h4l2-4 3 8 2-4h3" />
    </svg>
  );
}

export default function SupportAreas() {
  return (
    <section
      className={styles.supportSection}
      aria-labelledby="support-heading"
    >
      <div className={styles.sectionHeading}>
        <p className={styles.eyebrow}>Dette kan vi snakke om</p>
        <h2 className={styles.sectionTitle} id="support-heading">
          Hva kan rådgiverne hjelpe deg med?
        </h2>
        <p className={styles.sectionIntro}>
          Du kan komme med både små og store spørsmål. Vi finner ut av det
          sammen.
        </p>
      </div>

      <div className={styles.supportGrid}>
        {areas.map((area) => (
          <article className={styles.supportCard} key={area.title}>
            <span className={styles.areaIcon}>
              <AreaIcon type={area.icon} />
            </span>
            <h3>{area.title}</h3>
            <p>{area.description}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
