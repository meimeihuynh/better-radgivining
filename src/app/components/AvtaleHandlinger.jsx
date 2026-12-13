"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import styles from "./Portal.module.css";

function useApiHandling() {
  const router = useRouter();
  const [laster, setLaster] = useState("");
  const [feil, setFeil] = useState("");

  async function send(url, method, body) {
    setLaster(body?.status || "sender");
    setFeil("");
    const response = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const result = await response.json().catch(() => ({}));
    setLaster("");
    if (!response.ok) {
      setFeil(result.feil || "Kunne ikke behandle forespørselen.");
      return;
    }
    router.refresh();
    return true;
  }

  return { laster, feil, send };
}

export default function AvtaleHandlinger({ foresporselId }) {
  const { laster, feil, send } = useApiHandling();

  return (
    <div>
      <div className={styles.actionRow}>
        <button
          className={styles.approveButton}
          type="button"
          disabled={Boolean(laster)}
          onClick={() => send(`/api/foresporsler/${foresporselId}`, "PATCH", { status: "godkjent" })}
        >
          {laster === "godkjent" ? "Godkjenner..." : "Godkjenn"}
        </button>
        <button
          className={styles.rejectButton}
          type="button"
          disabled={Boolean(laster)}
          onClick={() => send(`/api/foresporsler/${foresporselId}`, "PATCH", { status: "avslatt" })}
        >
          {laster === "avslatt" ? "Avslår..." : "Avslå"}
        </button>
      </div>
      {feil && <p className={styles.errorText} role="alert">{feil}</p>}
    </div>
  );
}

export function Endringsforslag({ avtaleId }) {
  const dialogRef = useRef(null);
  const { laster, feil, send } = useApiHandling();

  async function foresla(event) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const ok = await send("/api/endringer", "POST", {
      avtaleId,
      dato: data.get("dato"),
      starttid: data.get("starttid"),
      begrunnelse: data.get("begrunnelse"),
    });
    if (ok) dialogRef.current?.close();
  }

  return (
    <>
      <button
        className={styles.secondaryButton}
        type="button"
        onClick={() => dialogRef.current?.showModal()}
      >
        Foreslå ny tid
      </button>
      <dialog ref={dialogRef} className={styles.dialog}>
        <form onSubmit={foresla}>
          <h2>Foreslå ny tid</h2>
          <p>Forslaget må godkjennes av den andre parten før avtalen endres.</p>
          <label>
            Ny dato
            <input name="dato" type="date" required />
          </label>
          <label>
            Ny starttid
            <input name="starttid" type="time" min="08:00" max="15:30" required />
          </label>
          <label>
            Begrunnelse <span className={styles.optionalLabel}>(valgfritt)</span>
            <textarea name="begrunnelse" rows={3} maxLength={1000} />
          </label>
          {feil && <p className={styles.errorText} role="alert">{feil}</p>}
          <div className={styles.actionRow}>
            <button className={styles.approveButton} type="submit" disabled={Boolean(laster)}>
              {laster ? "Sender..." : "Send forslag"}
            </button>
            <button
              className={styles.rejectButton}
              type="button"
              onClick={() => dialogRef.current?.close()}
            >
              Avbryt
            </button>
          </div>
        </form>
      </dialog>
    </>
  );
}

export function EndringsSvar({ endringId, erForeslattAv }) {
  const { laster, feil, send } = useApiHandling();
  const behandle = (status) => send(`/api/endringer/${endringId}`, "PATCH", { status });

  return (
    <div>
      <div className={styles.actionRow}>
        {erForeslattAv ? (
          <button
            className={styles.rejectButton}
            type="button"
            disabled={Boolean(laster)}
            onClick={() => behandle("trukket")}
          >
            {laster === "trukket" ? "Trekk tilbake..." : "Trekk tilbake"}
          </button>
        ) : (
          <>
            <button
              className={styles.approveButton}
              type="button"
              disabled={Boolean(laster)}
              onClick={() => behandle("godkjent")}
            >
              {laster === "godkjent" ? "Godkjenner..." : "Godkjenn"}
            </button>
            <button
              className={styles.rejectButton}
              type="button"
              disabled={Boolean(laster)}
              onClick={() => behandle("avslatt")}
            >
              {laster === "avslatt" ? "Avslår..." : "Avslå"}
            </button>
          </>
        )}
      </div>
      {feil && <p className={styles.errorText} role="alert">{feil}</p>}
    </div>
  );
}

export function AvbestillAvtale({ avtaleId }) {
  const { laster, feil, send } = useApiHandling();

  return (
    <div>
      <button
        className={styles.rejectButton}
        type="button"
        disabled={Boolean(laster)}
        onClick={() => {
          if (window.confirm("Er du sikker på at du vil avbestille avtalen?")) {
            send(`/api/avtaler/${avtaleId}`, "PATCH", { status: "avlyst" });
          }
        }}
      >
        {laster ? "Avbestiller..." : "Avbestill"}
      </button>
      {feil && <p className={styles.errorText} role="alert">{feil}</p>}
    </div>
  );
}
