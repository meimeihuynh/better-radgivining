import Link from "next/link";
import styles from "./page.module.css";

const pageLinks = [
  "Forsiden",
  "Hovedmeny",
  "For elever",
  "Elevtjenesten og PPT",
  "Utdannings- og yrkesrådgiver",
];

const advisors = [
  {
    name: "Thomas Borthne-Skattum",
    programs: ["Elektro og datateknologi", "Teknologi- og industrifag", "Salg og service"],
    initials: "TB",
    tone: "mint",
  },
  {
    name: "Liv Brox Nyvold",
    programs: ["Kunst, design og arkitektur", "Medier og kommunikasjon", "Medieproduksjon"],
    initials: "LN",
    tone: "peach",
  },
  {
    name: "Marit Engdal",
    programs: ["Studiespesialisering", "Medier og kommunikasjon", "Informasjonsteknologi"],
    initials: "ME",
    tone: "blue",
  },
  {
    name: "Margrethe Nilsen",
    programs: ["Studiespesialisering", "Salg, service og reiseliv"],
    initials: "MN",
    tone: "lavender",
  },
  {
    name: "Guro Leifson",
    programs: ["Frisør, blomster og interiør", "Søm og tekstilhåndverk", "Kunst og design"],
    initials: "GL",
    tone: "yellow",
  },
];

function PlaceholderLink({ children, className }) {
  return (
    <Link className={className} href="#">
      {children}
    </Link>
  );
}

export default function Home() {
  return (
    <div className={styles.page}>
      <a className={styles.skipLink} href="#main-content">
        Hopp til innhold
      </a>

      <header className={styles.header} id="header">
        <div className={styles.headerInner}>
          <PlaceholderLink className={styles.brand}>
            <span className={styles.crest} aria-hidden="true">
              <svg viewBox="0 0 52 60" role="presentation">
                <path d="M5 5h42v29c0 10-9 17-21 22C14 51 5 44 5 34V5Z" />
                <path d="m15 17 9 9 13-13M26 26v14m-7-7 7-7 7 7" />
              </svg>
            </span>
            <span className={styles.brandName}>
              <strong>Hamar</strong>
              <span>katedralskole</span>
            </span>
          </PlaceholderLink>

          <div className={styles.headerActions}>
            <details className={styles.headerPopover}>
              <summary aria-label="Åpne søk">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <circle cx="10.8" cy="10.8" r="6.4" />
                  <path d="m15.5 15.5 5 5" />
                </svg>
                <span>Søk</span>
              </summary>
              <form className={styles.searchForm} action="#">
                <label htmlFor="site-search">Søk på nettsiden</label>
                <div>
                  <input id="site-search" name="q" type="search" />
                  <button type="submit">Søk</button>
                </div>
              </form>
            </details>
            <details className={styles.headerPopover}>
              <summary aria-label="Åpne hovedmeny">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M3 6h18M3 12h18M3 18h18" />
                </svg>
                <span>Meny</span>
              </summary>
              <nav className={styles.menuPopover} aria-label="Hovedmeny">
                {pageLinks.map((label) => (
                  <PlaceholderLink key={label}>{label}</PlaceholderLink>
                ))}
              </nav>
            </details>
          </div>
        </div>
      </header>

      <nav className={styles.breadcrumbs} aria-label="Brødsmulesti">
        <ol>
          {pageLinks.map((label, index) => (
            <li key={label}>
              {index < pageLinks.length - 1 ? (
                <PlaceholderLink>{label}</PlaceholderLink>
              ) : (
                <span aria-current="page">{label}</span>
              )}
            </li>
          ))}
        </ol>
      </nav>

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

      <section className={styles.feedback} aria-labelledby="feedback-heading">
        <div className={styles.feedbackInner}>
          <h2 id="feedback-heading">Fant du det du lette etter?</h2>
          <div className={styles.feedbackButtons}>
            <button type="button">Ja</button>
            <button type="button">Nei</button>
          </div>
        </div>
      </section>

      <footer className={styles.footer}>
        <div className={styles.footerInner}>
          <div className={styles.footerBrand}>
            <PlaceholderLink className={styles.footerLogo}>
              <span className={styles.crest} aria-hidden="true">
                <svg viewBox="0 0 52 60" role="presentation">
                  <path d="M5 5h42v29c0 10-9 17-21 22C14 51 5 44 5 34V5Z" />
                  <path d="m15 17 9 9 13-13M26 26v14m-7-7 7-7 7 7" />
                </svg>
              </span>
              <span className={styles.brandName}>
                <strong>Hamar</strong>
                <span>katedralskole</span>
              </span>
            </PlaceholderLink>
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
                {[
                  "Elverum videregående skole",
                  "Gjøvik videregående skole",
                  "Hamar katedralskole",
                  "Lillehammer videregående skole",
                  "Ringsaker videregående skole",
                  "Vinstra vidaregåande skule",
                ].map((school) => (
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

      <a className={styles.backToTop} href="#header" aria-label="Til toppen">
        <span aria-hidden="true">↑</span>
      </a>
    </div>
  );
}
