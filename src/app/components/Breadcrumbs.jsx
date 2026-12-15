import styles from "../page.module.css";

export default function Breadcrumbs({ pageLinks }) {
  return (
    <nav className={styles.breadcrumbs}>
      <ol>
        {pageLinks.map(({ label, href }, index) => (
          <li key={label}>
            {index < pageLinks.length - 1 ? (
              <a href={href}>{label}</a>
            ) : (
              <span aria-current="page">{label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
