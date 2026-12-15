import styles from "../page.module.css";
import { PlaceholderLink } from "./Shared";

const headerLinks = [
  { label: "Utdanningstilbud", href: "/ressurser" },
  { label: "For elever", href: "/mine-avtaler" },
  { label: "Om skolen", href: "#" },
  { label: "Kontakt oss", href: "#" },
];

export default function HeaderCategories() {
  return (
    <nav className={styles.headerNav} aria-label="Hovedmeny">
      <ul className={styles.headerNavLinks}>
        {headerLinks.map(({ label, href }) => (
          <li key={label}>
            <PlaceholderLink href={href}>{label}</PlaceholderLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
