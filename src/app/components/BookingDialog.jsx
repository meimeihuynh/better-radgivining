"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import styles from "./MainContent.module.css";

export default function BookingDialog({ advisors, bruker }) {
  const router = useRouter();
  const dialogRef = useRef(null);
  const [formError, setFormError] = useState("");
  const [suksess, setSuksess] = useState("");
  const [laster, setLaster] = useState(false);
  const [radgivere, setRadgivere] = useState([]);
  const [radgiverEpost, setRadgiverEpost] = useState("");
  const [dato, setDato] = useState("");
  const [slotter, setSlotter] = useState([]);
  const [valgtTid, setValgtTid] = useState("");

  const valgtRådgiver = useMemo(
    () => radgivere.find((item) => item.epost === radgiverEpost),
    [radgivere, radgiverEpost]
  );

  useEffect(() => {
    fetch("/api/radgivere")
      .then((response) => response.json())
      .then((result) => setRadgivere(Array.isArray(result) ? result : []))
      .catch(() => setRadgivere([]));
  }, []);

  useEffect(() => {
    if (!valgtRådgiver || !dato) {
      return;
    }
    let aktiv = true;
    fetch(`/api/ledige-timer?radgiver_id=${valgtRådgiver.id}&dato=${dato}`)
      .then((response) => response.json())
      .then((result) => {
        if (aktiv) {
          setSlotter(Array.isArray(result) ? result : []);
          setValgtTid("");
        }
      })
      .catch(() => {
        if (aktiv) setSlotter([]);
      });
    return () => {
      aktiv = false;
    };
  }, [valgtRådgiver, dato]);

  function velgRådgiver(event) {
    setRadgiverEpost(event.target.value);
    setSlotter([]);
    setValgtTid("");
  }

  function velgDato(event) {
    setDato(event.target.value);
    setSlotter([]);
    setValgtTid("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setFormError("");
    setSuksess("");
    setLaster(true);

    const formData = new FormData(event.currentTarget);
    if (!valgtRådgiver) {
      setFormError("Velg en rådgiver før du sender forespørselen.");
      setLaster(false);
      return;
    }
    if (!valgtTid) {
      setFormError("Velg en ledig time.");
      setLaster(false);
      return;
    }

    const response = await fetch("/api/time-avtaler", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        radgiver_id: valgtRådgiver.id,
        kategori_id: 1,
        dato,
        start: valgtTid,
        beskrivelse: [
          `Emne: ${formData.get("topic")}`,
          formData.get("message"),
        ].filter(Boolean).join("\n"),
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
          <label>
            Rådgiver
            <select
              name="advisor"
              value={radgiverEpost}
              onChange={velgRådgiver}
              required
            >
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
            Ønsket dato
            <input
              name="date"
              type="date"
              min={new Date().toISOString().slice(0, 10)}
              value={dato}
              onChange={velgDato}
              required
            />
          </label>

          {dato && valgtRådgiver && (
            <fieldset className={styles.timePicker}>
              <legend>Velg ledig tid</legend>
              <p>Grå tider er utilgjengelige.</p>
              <div className={styles.timeGrid}>
                {slotter.map((slot) => (
                  <button
                    type="button"
                    className={slot.tilgjengelig ? styles.availableTime : styles.unavailableTime}
                    disabled={!slot.tilgjengelig}
                    aria-pressed={valgtTid === slot.start}
                    onClick={() => setValgtTid(slot.start)}
                    key={slot.start}
                  >
                    {slot.start}–{slot.slutt}
                  </button>
                ))}
              </div>
              {!slotter.length && <p>Ingen tider er tilgjengelige denne dagen.</p>}
            </fieldset>
          )}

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
