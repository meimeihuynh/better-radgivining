'use client';

import { Children, cloneElement, useState } from 'react';
import styles from './Portal.module.css';

export default function PortalTabs({ items, children, initialId = items[0]?.id }) {
  const [aktiv, setAktiv] = useState(initialId);

  function handleKeyDown(event, index) {
    let nesteIndex;
    if (event.key === 'ArrowRight') nesteIndex = (index + 1) % items.length;
    if (event.key === 'ArrowLeft') nesteIndex = (index - 1 + items.length) % items.length;
    if (event.key === 'Home') nesteIndex = 0;
    if (event.key === 'End') nesteIndex = items.length - 1;
    if (nesteIndex === undefined) return;

    event.preventDefault();
    const neste = items[nesteIndex];
    setAktiv(neste.id);
    document.getElementById(`portal-tab-${neste.id}`)?.focus();
  }

  return (
    <>
      <div className={styles.tabs} role="tablist" aria-label="Portalmeny">
        {items.map((item, index) => (
          <button
            type="button"
            role="tab"
            id={`portal-tab-${item.id}`}
            aria-selected={aktiv === item.id}
            aria-controls={item.id}
            tabIndex={aktiv === item.id ? 0 : -1}
            className={aktiv === item.id ? styles.activeTab : undefined}
            onClick={() => setAktiv(item.id)}
            onKeyDown={(event) => handleKeyDown(event, index)}
            key={item.id}
          >
            {item.label}
          </button>
        ))}
      </div>
      {Children.map(children, (child) =>
        cloneElement(child, {
          hidden: child.props.id !== aktiv,
          role: 'tabpanel',
          'aria-labelledby': `portal-tab-${child.props.id}`,
          tabIndex: 0,
        })
      )}
    </>
  );
}
