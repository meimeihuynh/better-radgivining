"use client";

import { useRef, useState } from "react";
import styles from "./MainContent.module.css";

export default function BookingDialog({ advisors }) {
  const dialogRef = useRef(null);
  const [formError, setFormError] = useState("");

  function handleSubmit(event) {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);
    const advisorEmail = formData.get("advisor");
    const advisor = advisors.find((item) => item.email === advisorEmail);

    if (!advisor) {
      setFormError("Velg en rådgiver før du sender forespørselen.");
      return;
    }

    const message = [
      `Navn: ${formData.get("name")}`,
      `Klasse: ${formData.get("class")}`,
      `Ønsker å snakke om: ${formData.get("topic")}`,
      "",
      `Melding: ${formData.get("message") || "Jeg ønsker å avtale en samtale."}`,
    ].join("\n");
    const subject = encodeURIComponent("Forespørsel om samtale");
    const body = encodeURIComponent(message);

    window.location.href = `mailto:${advisor.email}?subject=${subject}&body=${body}`;
  }

  return (
    <>
      <button
        className={styles.primaryButton}
        type="button"
        onClick={() => dialogRef.current?.showModal()}
      >
        Be om en samtale
        <span aria-hidden="true">→</span>
      </button>

      <dialog
        className={styles.bookingDialog}
        ref={dialogRef}
        aria-labelledby="booking-heading"
        onClose={() => setFormError("")}
        onCancel={(event) => {
          event.preventDefault();
          dialogRef.current?.close();
        }}
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            event.preventDefault();
            dialogRef.current?.close();
          }
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) {
            event.currentTarget.close();
          }
        }}
      >
        <div className={styles.dialogHeader}>
          <div>
            <p className={styles.eyebrow}>Timebestilling</p>
            <h2 id="booking-heading">Be om en samtale</h2>
          </div>
          <button
            className={styles.dialogClose}
            type="button"
            onClick={() => dialogRef.current?.close()}
          >
            Lukk
          </button>
        </div>

        <p className={styles.dialogIntro}>
          Velg rådgiver og fortell kort hva du ønsker å snakke om. E-postprogrammet
          ditt åpnes med forespørselen klar til sending. Rådgiveren svarer for å
          avtale tidspunkt.
        </p>

        <form className={styles.bookingForm} onSubmit={handleSubmit}>
          <div className={styles.formGrid}>
            <label>
              Navn
              <input autoComplete="name" name="name" required />
            </label>
            <label>
              Klasse
              <input name="class" required />
            </label>
          </div>

          <label>
            Rådgiver
            <select name="advisor" defaultValue="" required>
              <option value="" disabled>
                Velg rådgiver
              </option>
              {advisors.map((advisor) => (
                <option key={advisor.email} value={advisor.email}>
                  {advisor.name}
                </option>
              ))}
            </select>
          </label>

          <label>
            Hva ønsker du å snakke om?
            <input name="topic" required />
          </label>

          <label>
            Melding <span className={styles.optionalLabel}>(valgfritt)</span>
            <textarea name="message" rows={3} />
          </label>
          <p className={styles.formNote}>
            Unngå å skrive sensitive opplysninger i meldingen.
          </p>

          {formError && (
            <p className={styles.formError} role="alert">
              {formError}
            </p>
          )}

          <button className={styles.primaryButton} type="submit">
            Åpne e-post og send forespørsel
          </button>
        </form>

        <p className={styles.dialogFallback}>
          Usikker på hvem du skal kontakte? Ring resepsjonen på{" "}
          <a href="tel:+4762544200">62 54 42 00</a>.
        </p>
      </dialog>
    </>
  );
}
