"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import styles from "./MainContent.module.css";

export default function BookingDialog({ advisors, bruker }) {
  const router = useRouter();
  const dialogRef = useRef(null);
  const [formError, setFormError] = useState("");
  const [suksess, setSuksess] = useState("");
  const [laster, setLaster] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setFormError("");
    setSuksess("");
    setLaster(true);

    const formData = new FormData(event.currentTarget);
    const advisorEmail = formData.get("advisor");
    const advisor = advisors.find((item) => item.email === advisorEmail);

    if (!advisor) {
      setFormError("Velg en rådgiver før du sender forespørselen.");
      setLaster(false);
      return;
    }

    const response = await fetch("/api/foresporsler", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        navn: formData.get("name"),
        klasse: formData.get("class"),
        emne: formData.get("topic"),
        melding: formData.get("message"),
        radgiverEpost: advisorEmail,
        dato: formData.get("date"),
        tid: formData.get("time"),
      }),
    });
    const result = await response.json().catch(() => ({}));
    setLaster(false);
    if (!response.ok) {
      setFormError(result.feil || "Kunne ikke sende forespørselen.");
      return;
    }
    setSuksess("Forespørselen er sendt. Den vises under Mine avtaler.");
    event.currentTarget.reset();
  }

  function åpneSkjema() {
    if (!bruker) {
      router.push("/logg-inn");
      return;
    }
    if (bruker.rolle !== "elev") {
      setFormError("Kun elever kan sende timeforespørsler.");
      return;
    }
    dialogRef.current?.showModal();
  }

  return (
    <>
      <button
        className={styles.primaryButton}
        type="button"
        onClick={åpneSkjema}
      >
        {bruker ? "Be om en samtale" : "Logg inn for å bestille"}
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
          Velg rådgiver, ønsket tidspunkt og fortell kort hva du ønsker å snakke om.
          Forespørselen lagres og rådgiveren kan godkjenne eller avslå den.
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

          <div className={styles.formGrid}>
            <label>
              Ønsket dato
              <input name="date" type="date" required />
            </label>
            <label>
              Ønsket tid
              <input name="time" type="time" min="08:00" max="16:00" required />
            </label>
          </div>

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
          {suksess && (
            <p className={styles.formSuccess} role="status">
              {suksess}
            </p>
          )}

          <button className={styles.primaryButton} type="submit">
            {laster ? "Sender..." : "Send forespørsel"}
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
