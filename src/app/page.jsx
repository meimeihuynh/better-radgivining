import styles from "./page.module.css";
import BackToTop from "./components/BackToTop";
import Breadcrumbs from "./components/Breadcrumbs";
import HeaderCategories from "./components/HeaderCategories";
import HeaderTop from "./components/HeaderTop";
import MainContent from "./components/MainContent";
import SiteFooter from "./components/SiteFooter";
import advisors from "./data/advisors";

const pageLinks = [
  "Forsiden",
  "Hovedmeny",
  "For elever",
  "Elevtjenesten og PPT",
  "Utdannings- og yrkesrådgiver",
];

export default function Home() {
  return (
    <div className={styles.page}>
      <a className={styles.skipLink} href="#main-content">
        Hopp til innhold
      </a>
      <header className={styles.header} id="header">
        <HeaderTop />
        <HeaderCategories />
      </header>
      <Breadcrumbs pageLinks={pageLinks} />
      <MainContent advisors={advisors} />
      <SiteFooter />
      <BackToTop />
    </div>
  );
}
