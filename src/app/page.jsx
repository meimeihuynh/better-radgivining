import styles from "./page.module.css";
import BackToTop from "./components/BackToTop";
import Breadcrumbs from "./components/Breadcrumbs";
import FeedbackSection from "./components/FeedbackSection";
import MainContent from "./components/MainContent";
import SiteFooter from "./components/SiteFooter";
import SiteHeader from "./components/SiteHeader";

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

export default function Home() {
  return (
    <div className={styles.page}>
      <a className={styles.skipLink} href="#main-content">
        Hopp til innhold
      </a>
      <SiteHeader />
      <Breadcrumbs pageLinks={pageLinks} />
      <MainContent advisors={advisors} />
      <FeedbackSection />
      <SiteFooter />
      <BackToTop />
    </div>
  );
}
