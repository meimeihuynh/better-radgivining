import styles from "../page.module.css";
import { PlaceholderLink } from "./Shared";

export default function Breadcrumbs({ pageLinks }) {
  return (
    <nav className={styles.breadcrumbs}>
      <ol>
        {pageLinks.map((label, index) => (
          <li key={label}>
            {index < pageLinks.length - 1 ? (
              <PlaceholderLink>{label}</PlaceholderLink>
            ) : (
              <span>{label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
