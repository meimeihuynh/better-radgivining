import styles from "../page.module.css";
import { PlaceholderLink, SchoolBrand } from "./Shared";

const headerLinks = [
  "Utdanningstilbud",
  "For elever",
  "Om skolen",
  "Kontakt oss",
];

export default function SiteHeader() {
  return (
    <header className={styles.header} id="header">
      <div className={styles.headerInner}>
        <SchoolBrand className={styles.brand} />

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
        </div>
      </div>
      <nav className={styles.headerNav} aria-label="Hovedmeny">
        <ul className={styles.headerNavLinks}>
          {headerLinks.map((label) => (
            <li key={label}>
              <PlaceholderLink>{label}</PlaceholderLink>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
