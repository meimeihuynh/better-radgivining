import styles from "../page.module.css";

export default function BackToTop() {
  return (
    <a className={styles.backToTop} href="#header" aria-label="Til toppen">
      <span aria-hidden="true">↑</span>
    </a>
  );
}
