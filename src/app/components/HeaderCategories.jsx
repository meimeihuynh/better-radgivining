import styles from "../page.module.css";
import schoolLinks from "../data/schoolLinks";

const headerLinks = [
  { label: "Utdanningstilbud", href: schoolLinks.education },
  { label: "For elever", href: schoolLinks.students },
  { label: "Om skolen", href: schoolLinks.about },
  { label: "Kontakt oss", href: schoolLinks.contact },
];

export default function HeaderCategories() {
  return (
    <nav className={styles.headerNav} aria-label="Hovedmeny">
      <ul className={styles.headerNavLinks}>
        {headerLinks.map(({ label, href }) => (
          <li key={label}>
            <a href={href}>{label}</a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
