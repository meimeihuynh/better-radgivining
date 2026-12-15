"use client";

import { useMemo, useState } from "react";
import styles from "./RessursPage.module.css";

const resources = [
  {
    title: "Videregående opplæring",
    description: "Finn utdanningsprogram, fag og informasjon om videregående opplæring.",
    category: "Videregående opplæring",
    url: "https://www.udir.no/laring-og-trivsel/lareplanverket/utdanningsprogram/",
  },
  {
    title: "Vigo",
    description: "Søk videregående skole, søknad og informasjon om utdanningstilbud.",
    category: "Søknad og opptak",
    url: "https://www.vigo.no/",
  },
  {
    title: "Samordna opptak",
    description: "Offisiell informasjon om søknad og opptak til høyere utdanning.",
    category: "Universitet og høyskole",
    url: "https://www.samordnaopptak.no/",
  },
  {
    title: "Universitets- og høgskolerådet",
    description: "Søk og sammenlign studier og utdanningstilbud i Norge.",
    category: "Universitet og høyskole",
    url: "https://www.uhr.no/",
  },
  {
    title: "Fag- og yrkesopplæring",
    description: "Informasjon om fagbrev, yrkesfag og fag- og yrkesopplæring.",
    category: "Fagbrev og yrkesfag",
    url: "https://www.udir.no/tall-og-forskning/statistikk/statistikk-fag-og-yrkesopplaring/",
  },
  {
    title: "VILBLI",
    description: "Informasjon om utdanningsprogram, fag, læreplass og fag- og yrkesopplæring.",
    category: "Lærlingordninger",
    url: "https://www.vilbli.no/",
  },
  {
    title: "NAV veiledning",
    description: "Støtte og råd om utdanning, arbeid, kompetanse og karriere.",
    category: "Karriere og yrkesmuligheter",
    url: "https://www.nav.no/soker-jobb",
  },
  {
    title: "Utvikling av kompetanse",
    description: "Utforsk kompetansebehov og yrker i arbeidsmarkedet.",
    category: "Karriere og yrkesmuligheter",
    url: "https://arbeidsplassen.nav.no/",
  },
  {
    title: "NOKUT",
    description: "Informasjon om godkjenning av utdanning og kvalitet i høyere utdanning.",
    category: "Høyere utdanning",
    url: "https://www.nokut.no/",
  },
  {
    title: "UHRs ressursoversikt",
    description: "Ressurser og informasjon om høyere utdanning og studieadministrasjon.",
    category: "Nyttige eksterne nettsider og verktøy",
    url: "https://www.uhr.no/ressurser/",
  },
];

const categories = [
  "Alle",
  "Videregående opplæring",
  "Høyere utdanning",
  "Universitet og høyskole",
  "Fagbrev og yrkesfag",
  "Lærlingordninger",
  "Karriere og yrkesmuligheter",
  "Søknad og opptak",
  "Nyttige eksterne nettsider og verktøy",
];

export default function RessursPage({ initialQuery = "" }) {
  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState("Alle");

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return resources.filter((resource) => {
      const matchesCategory = category === "Alle" || resource.category === category;
      const matchesQuery =
        !needle ||
        `${resource.title} ${resource.description} ${resource.category}`
          .toLowerCase()
          .includes(needle);
      return matchesCategory && matchesQuery;
    });
  }, [query, category]);

  return (
    <main className={styles.main}>
      <div className={styles.container}>
        <header className={styles.header}>
          <p className={styles.eyebrow}>Utdannings- og yrkesvalg</p>
          <h1>Ressurser og verktøy</h1>
          <p>
            Finn pålitelige nettsider og digitale verktøy for videregående
            opplæring, høyere utdanning, fagbrev og arbeidsliv.
          </p>
        </header>

        <div className={styles.tools}>
          <label className={styles.search}>
            Søk i ressurser
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Eksempel: søknad, lærling eller høgskole"
            />
          </label>

          <div className={styles.filters} aria-label="Filtrer etter kategori">
            {categories.map((item) => (
              <button
                className={item === category ? styles.activeFilter : undefined}
                type="button"
                aria-pressed={item === category}
                onClick={() => setCategory(item)}
                key={item}
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        <p className={styles.resultCount} aria-live="polite">
          {filtered.length} {filtered.length === 1 ? "ressurs" : "ressurser"}
        </p>

        {filtered.length ? (
          <div className={styles.grid}>
            {filtered.map((resource) => (
              <article className={styles.card} key={resource.url}>
                <p className={styles.category}>{resource.category}</p>
                <h2>{resource.title}</h2>
                <p className={styles.description}>{resource.description}</p>
                <a href={resource.url} target="_blank" rel="noopener noreferrer">
                  Besøk nettsiden
                  <span aria-hidden="true">↗</span>
                </a>
              </article>
            ))}
          </div>
        ) : (
          <p className={styles.empty}>Ingen ressurser matcher søket.</p>
        )}
      </div>
    </main>
  );
}
