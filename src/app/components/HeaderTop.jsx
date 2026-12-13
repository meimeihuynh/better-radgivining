import styles from "../page.module.css";
import { SchoolBrand } from "./Shared";

export default function HeaderTop() {
  return (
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
  );
}
