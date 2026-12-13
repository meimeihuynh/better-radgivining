import styles from "../page.module.css";
import { PlaceholderLink } from "./Shared";

const headerLinks = [
  "Utdanningstilbud",
  "For elever",
  "Om skolen",
  "Kontakt oss",
];

export default function HeaderCategories() {
  return (
    <nav className={styles.headerNav} aria-label="Hovedmeny">
      <ul className={styles.headerNavLinks}>
        {headerLinks.map((label) => (
          <li key={label}>
            <PlaceholderLink>{label}</PlaceholderLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
