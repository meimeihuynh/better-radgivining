import styles from "../page.module.css";

export default function FeedbackSection() {
  return (
    <section className={styles.feedback} aria-labelledby="feedback-heading">
      <div className={styles.feedbackInner}>
        <h2 id="feedback-heading">Fant du det du lette etter?</h2>
        <div className={styles.feedbackButtons}>
          <button type="button">Ja</button>
          <button type="button">Nei</button>
        </div>
      </div>
    </section>
  );
}
