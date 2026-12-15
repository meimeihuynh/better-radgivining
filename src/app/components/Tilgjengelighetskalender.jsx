'use client';

import { useEffect, useMemo, useState } from 'react';
import styles from './Portal.module.css';

function isoDato(date) {
  return date.toLocaleDateString('sv-SE', { timeZone: 'Europe/Oslo' });
}

function leggTilDager(date, dager) {
  const copy = new Date(date);
  copy.setDate(copy.getDate() + dager);
  return copy;
}

function startPåMandag(date) {
  const copy = new Date(date);
  const ukedag = copy.getDay() || 7;
  copy.setDate(copy.getDate() - ukedag + 1);
  copy.setHours(0, 0, 0, 0);
  return copy;
}

export default function Tilgjengelighetskalender() {
  const [dato, setDato] = useState(() => isoDato(new Date()));
  const [slots, setSlots] = useState([]);
  const [laster, setLaster] = useState(true);
  const [feil, setFeil] = useState('');
  const [ukeOffset, setUkeOffset] = useState(0);

  const dager = useMemo(() => {
    const førsteDag = leggTilDager(startPåMandag(new Date()), ukeOffset * 28);
    return Array.from({ length: 28 }, (_, index) => leggTilDager(førsteDag, index));
  }, [ukeOffset]);

  const periodeTekst = `${dager[0].toLocaleDateString('nb-NO', { day: 'numeric', month: 'short' })} – ${dager.at(-1).toLocaleDateString('nb-NO', { day: 'numeric', month: 'short', year: 'numeric' })}`;

  useEffect(() => {
    let aktiv = true;
    fetch(`/api/tilgjengelighet?dato=${dato}`)
      .then(async (response) => {
        const result = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(result.feil || 'Kunne ikke hente tilgjengelighet.');
        if (aktiv) setSlots(result);
      })
      .catch((error) => {
        if (aktiv) setFeil(error.message);
      })
      .finally(() => {
        if (aktiv) setLaster(false);
      });
    return () => {
      aktiv = false;
    };
  }, [dato]);

  function velgDato(value) {
    setDato(value);
    setLaster(true);
    setFeil('');
  }

  function byttPeriode(retning) {
    const nyOffset = Math.max(0, ukeOffset + retning);
    const førsteDag = leggTilDager(startPåMandag(new Date()), nyOffset * 28);
    setUkeOffset(nyOffset);
    velgDato(isoDato(førsteDag));
  }

  async function toggle(slot) {
    setFeil('');
    const response = await fetch('/api/tilgjengelighet', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ dato, start: slot.start, tilgjengelig: !slot.tilgjengelig }),
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) {
      setFeil(result.feil || 'Kunne ikke oppdatere tilgjengeligheten.');
      return;
    }
    setSlots((current) =>
      current.map((item) =>
        item.start === slot.start
          ? { ...item, tilgjengelig: !item.tilgjengelig }
          : item
      )
    );
  }

  return (
    <div className={styles.calendar}>
      <div className={styles.calendarNavigation}>
        <button
          type="button"
          onClick={() => byttPeriode(-1)}
          disabled={ukeOffset === 0}
          aria-label="Vis forrige periode"
        >
          ←
        </button>
        <div>
          <strong>{periodeTekst}</strong>
          <span>Fire uker frem</span>
        </div>
        <button
          type="button"
          onClick={() => byttPeriode(1)}
          aria-label="Vis neste periode"
        >
          →
        </button>
      </div>
      <div className={styles.dayPicker} aria-label="Velg dag">
        {dager.map((day) => {
          const value = isoDato(day);
          return (
            <button
              type="button"
              className={value === dato ? styles.activeDay : undefined}
              aria-pressed={value === dato}
              onClick={() => velgDato(value)}
              key={value}
            >
              <span>{day.toLocaleDateString('nb-NO', { weekday: 'short' })}</span>
              <strong>{day.toLocaleDateString('nb-NO', { day: 'numeric', month: 'short' })}</strong>
            </button>
          );
        })}
      </div>

      <div className={styles.calendarLegend}>
        <span><i className={styles.availableDot} />Tilgjengelig</span>
        <span><i className={styles.unavailableDot} />Utilgjengelig eller opptatt</span>
      </div>

      {laster ? (
        <p className={styles.empty}>Laster timer...</p>
      ) : slots.length ? (
        <div className={styles.timeGrid}>
          {slots.map((slot) => (
            <button
              type="button"
              className={slot.tilgjengelig ? styles.availableSlot : styles.unavailableSlot}
              disabled={slot.opptatt}
              onClick={() => toggle(slot)}
              key={slot.start}
            >
              <strong>{slot.start}–{slot.slutt}</strong>
              <span>{slot.opptatt ? 'Opptatt' : slot.tilgjengelig ? 'Klikk for å blokkere' : 'Klikk for å åpne'}</span>
            </button>
          ))}
        </div>
      ) : (
        <p className={styles.empty}>Ingen åpningstider er satt for denne dagen.</p>
      )}
      {feil && <p className={styles.errorText} role="alert">{feil}</p>}
    </div>
  );
}
