import styles from "../page.module.css";
import { SchoolBrand } from "./Shared";
import { hentBruker } from "@/lib/auth";
import pool from "@/lib/db";
import Link from "next/link";
import BackToHome from "./BackToHome";
import ProfileMenu from "./ProfileMenu";
import LoginLink from "./LoginLink";

export default async function HeaderTop() {
  const bruker = await hentBruker();
  let uleste = 0;
  if (bruker) {
    const [[result]] = await pool.query(
      'SELECT COUNT(*) AS antall FROM melding WHERE mottaker_id = ? AND lest = FALSE',
      [bruker.id]
    );
    uleste = result.antall;
  }

  return (
    <div className={styles.headerInner}>
      <div className={styles.brandArea}>
        <BackToHome />
        <SchoolBrand className={styles.brand} />
      </div>

      <div className={styles.headerActions}>
        {bruker ? (
          <>
            <Link className={styles.inboxLink} href="/inbox">
              Inbox{uleste > 0 && <span className={styles.inboxBadge}>{uleste}</span>}
            </Link>
            <ProfileMenu navn={bruker.navn} rolle={bruker.rolle} />
          </>
        ) : (
          <LoginLink />
        )}
        <details className={styles.headerPopover}>
          <summary aria-label="Åpne søk">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="10.8" cy="10.8" r="6.4" />
              <path d="m15.5 15.5 5 5" />
            </svg>
            <span>Søk</span>
          </summary>
          <form className={styles.searchForm} action="/ressurser" method="get">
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
