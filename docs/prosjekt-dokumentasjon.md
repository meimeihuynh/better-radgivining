# Prosjekt-dokumentasjon

## Om prosjektet

Prosjektet er en videreutvikling av Hamar katedralskoles rådgivningsside. Målet er å gi elever og rådgivere en tydelig digital flyt for timeforespørsler, avtaler, endringsforslag, varsler og historikk.

## Planlegging og struktur

```mermaid
flowchart LR
  Elev[Elev] --> Hovedside[Hovedside]
  Elev --> Booking[Timeforespørsel]
  Elev --> Elevportal[Mine avtaler]
  Radgiver[Rådgiver] --> Radgiverportal[Rådgiverportal]
  Admin[Administrator] --> Radgiverportal
  Hovedside --> Ressurser[Ressursside]
  Booking --> API[Next.js API-ruter]
  Elevportal --> API
  Radgiverportal --> API
  API --> MariaDB[(MariaDB)]
```

### Hovedkomponenter

- `src/app` inneholder sider, layout og API-ruter.
- `src/app/components` inneholder gjenbrukbare klient-/serverkomponenter.
- `/inbox` viser brukerens varsler og lar brukeren markere enkeltmeldinger som lest.
- Alle sider har en felles header med tilbakeknapp, innlogging/profil og Inbox.
- Elev- og rådgiverportalene bruker faner og viser neste kommende avtale øverst.
- Portal-fanen viser bare valgt seksjon, slik at øvrig informasjon skjules.
- Rådgiverkalenderen bruker samme tilgjengelighetsdata som elevbooking.
- Kalenderen viser 28 dager om gangen og kan navigeres frem for booking flere uker i forveien.
- Alle forespørsler og avtaler har en «Vis detaljer»-dialog med data fra bestillingsskjemaet.
- Full CRUD er tilgjengelig gjennom API-er for timeavtaler; godkjente avtaler endres via godkjenningsflyten.
- Registrering har egen responsiv skoleprofil og validerer skoleadresse.
- `src/lib/auth.js` håndterer sesjoner og rollebasert tilgang.
- `src/lib/db.js` oppretter MariaDB-poolen.
- `src/lib/avtale.js` samler validering og tilgjengelighetskontroll.
- `scripts/database-schema.mjs` kontrollerer at den faktiske databasen har nødvendige tabeller.
- `scripts/database-migration.sql` opprettes av MariaDB-administrator og legger til nye tabeller uten å slette eksisterende data.
- `scripts/seed.mjs` oppretter testbrukere, rådgivere og standard tilgjengelighet.

## Teknologivalg

| Teknologi | Begrunnelse |
| --- | --- |
| Next.js App Router | Samler serverrendering, sider og API-ruter i én applikasjon. |
| React 19 | Interaktive skjemaer og portalhandlinger. |
| MariaDB | Relasjonsdata, transaksjoner og fremmednøkler. |
| mysql2 | Parameteriserte spørringer og forbindelsespool. |
| bcryptjs | Passordhashing med kostnadsfaktor. |
| CSS Modules | Isolert styling uten global navnekollisjon. |

Next.js-produksjonsserveren er nødvendig. Applikasjonen kan ikke hostes som ren statisk HTML fordi sider og API-ruter leser sesjon og database ved forespørselstid.

## Databasemodell

```mermaid
erDiagram
  BRUKER ||--o{ SESJON : har
  BRUKER ||--o| RADGIVER : kan_vaere
  RADGIVER ||--o{ TILGJENGELIGHET : har
  BRUKER ||--o{ TIMEAVTALE : sender
  RADGIVER ||--o{ TIMEAVTALE : mottar
  BRUKER ||--o{ TIMEAVTALE : deltar
  RADGIVER ||--o{ TIMEAVTALE : tilbyr
  TIMEAVTALE ||--o{ ENDRINGSFORESPORSEL : har
  BRUKER ||--o{ ENDRINGSFORESPORSEL : foreslar
  TIMEAVTALE o|--o{ AVTALEHISTORIKK : har
  BRUKER o|--o{ AVTALEHISTORIKK : utforer
  BRUKER ||--o{ INBOXMELDING : mottar
  BRUKER o|--o{ INBOXMELDING : sender
  TIMEAVTALE o|--o{ INBOXMELDING : gjelder
  RADGIVER ||--o{ BLOKKERT_TID : har
  KATEGORI ||--o{ RESSURS : grupperer

  BRUKER {
    int id PK
    varchar navn
    varchar epost UK
    varchar passord_hash
    enum rolle
  }
  RADGIVER {
    int id PK
    int bruker_id FK
    varchar tittel
    boolean aktiv
  }
  SESJON {
    bigint id PK
    char token_hash UK
    int bruker_id FK
    datetime utloper
  }
  TIMEAVTALE {
    int id PK
    int elev_id FK
    int radgiver_id FK
    int kategori_id FK
    datetime start_tid
    datetime slutt_tid
    enum status
  }
  TILGJENGELIGHET {
    int id PK
    int radgiver_id FK
    tinyint ukedag
    time fra_tid
    time til_tid
  }
  ENDRINGSFORESPORSEL {
    int id PK
    int timeavtale_id FK
    int foreslatt_av_id FK
    enum foreslatt_av
    datetime forslag_start_tid
    datetime forslag_slutt_tid
    enum status
  }
  AVTALEHISTORIKK {
    bigint id PK
    int timeavtale_id FK
    int bruker_id FK
    varchar handling
    timestamp opprettet
  }
  INBOXMELDING {
    int id PK
    int mottaker_id FK
    int avsender_id FK
    int timeavtale_id FK
    varchar type
    boolean lest
  }
  BLOKKERT_TID {
    int id PK
    int radgiver_id FK
    datetime start_tid
    datetime slutt_tid
  }
  KATEGORI {
    int id PK
    varchar navn UK
  }
  RESSURS {
    int id PK
    int kategori_id FK
    varchar tittel
    varchar url
    boolean aktiv
  }
```

Den faktiske databasen bruker `timeavtale` for både forespørsel og godkjent avtale. Statusene `venter` og `godtatt` skiller forespørsel fra avtale. `melding` er Inbox og refererer til `timeavtale`. `endringsforesporsel` holder forslagene separat, slik at den godkjente avtalen ikke overskrives før motparten svarer. `avtalehistorikk` er append-only i applikasjonen og har ingen redigerings-/sletteendepunkt. `tilgjengelighet` og `blokkert_tid` beskriver rådgiverens tilgjengelighet.

## API-er og flyt

| Endepunkt | Rolle | Funksjon |
| --- | --- | --- |
| `POST /api/foresporsler` | elev | Opprett `timeavtale` med status `venter` og lagre varsel/historikk i én transaksjon |
| `PATCH /api/foresporsler/[id]` | rådgiver/admin | Sett status til `godtatt` eller `avslatt` |
| `POST /api/endringer` | elev/rådgiver | Opprett endringsforslag |
| `PATCH /api/endringer/[id]` | mottaker eller opphavsperson | Godkjenn, avslå eller trekk tilbake |
| `PATCH /api/avtaler/[id]` | elev/rådgiver | Avbestill egen avtale |
| `PATCH /api/inbox/[id]` | innlogget bruker | Marker egen melding som lest |
| `GET /api/time-avtaler/[id]` | avtaleens parter/admin | Les avtalen |
| `PATCH /api/time-avtaler/[id]` | avtaleens parter/admin | Rediger ventende forespørsel; godkjente avtaler bruker godkjenningsflyten |
| `DELETE /api/time-avtaler/[id]` | avtaleens parter/admin | Avbestill uten å slette historikk |
| `GET /api/ledige-timer` | alle brukere | Vis tilgjengelige og utilgjengelige bookbare tider |
| `GET /api/tilgjengelighet` | rådgiver | Hent kalender for egen tilgjengelighet |
| `POST /api/tilgjengelighet` | rådgiver | Blokker eller åpne egen time |

Ved godkjenning av en endring låses avtalen og tilgjengeligheten, tidspunktet kontrolleres på nytt, og avtale, endringsstatus, historikk og Inbox oppdateres i samme transaksjon. Hvis forslaget avslås, står den opprinnelige avtalen uendret.

## Autentisering og tilgang

- Passord lagres som bcrypt-hash.
- Sesjonstoken lagres kun som SHA-256-hash i databasen.
- Sesjonscookie er HttpOnly, SameSite=Lax og kan settes som Secure med `COOKIE_SECURE=true`.
- Server-side kontroller begrenser sider og API-ruter etter rolle. Hovedsidens bookingknapp sender uinnloggede brukere til innlogging; API-et avviser også direkte forespørsler uten elevsesjon.

Innlogging husker siden brukeren kom fra og sender brukeren tilbake etter vellykket autentisering. Profilmenyen viser navn og rolle og gir tilgang til portal, Inbox og utlogging.
- API-er kontrollerer eierforhold før avtaler eller forespørsler behandles.
- SQL-spørringer bruker parametre.
- Følsomme felt har lengdebegrensninger og inputvalidering.

## IT-sikkerhet og personvern

- Bruk minst privilegert databasebruker i produksjon.
- Bruk kun testdata under utvikling.
- Ikke legg `.env.local`, passord eller databaseinformasjon i Git.
- Begrens MariaDB til localhost eller nødvendige applikasjonsservere.
- Bruk HTTPS i produksjon og sett `COOKIE_SECURE=true`.
- Tøm utdaterte sesjoner med en planlagt databasejobb.
- Begrens logger slik at personopplysninger ikke skrives unødvendig.
- Ikke bruk ekte elevopplysninger før behandlingsgrunnlag og godkjente rutiner er på plass.

## Lokal utvikling

```powershell
npm install
npm run db:schema
npm run db:seed
npm run dev
```

Lokal databaseforbindelse går gjennom SSH-tunnel på `127.0.0.1:3307`. `.env.local` inneholder databasebruker, passord og testpassord. `radgivning_app` har kun applikasjonsrettigheter og kan ikke opprette tabeller; administrator må kjøre `scripts/database-migration.sql`.

## Produksjonsoppsett

Dette er en kontrolliste, ikke en påstand om at deploy er gjennomført.

1. Provisioner en Ubuntu LTS-VM i Proxmox og dokumenter VM-navn, CPU, RAM, lagring og IP-adresse.
2. Installer Node.js LTS, npm, nginx eller Apache og MariaDB-klient.
3. Opprett en begrenset databasebruker for applikasjonen.
4. Kopier prosjektet til serveren uten `.env.local`.
5. Opprett produksjonsmiljøvariabler med `COOKIE_SECURE=true`.
6. Kjør `npm ci`, `npm run build` og `npm run start`.
7. Konfigurer nginx/Apache som reverse proxy til Next.js-porten.
8. Konfigurer HTTPS med gyldig sertifikat.
9. Åpne bare nødvendige brannmurporter, vanligvis 80 og 443.
10. Opprett en systemd-tjeneste som starter applikasjonen etter reboot og restarter ved feil.
11. Verifiser hovedside, innlogging, databaseoperasjoner og API-ruter over HTTPS.

Eksempel på systemd-tjeneste må tilpasses prosjektsti, Node.js-sti og miljøfil. MariaDB skal ikke være tilgjengelig utenfor serveren med mindre dette er eksplisitt nødvendig og begrenset.

## Teststatus

Følgende kontroll er gjennomført:

- `npm run lint` - bestått
- `npm run build` - bestått
- Ressurslenker kontrollert; utdaterte lenker er erstattet med offisielle sider som svarer.

Følgende er ikke verifisert i dette miljøet:

- SSH-tunnelen på `127.0.0.1:3307` fungerer, og eksisterende tabeller ble kontrollert.
- `radgivning_app` mangler DDL-rettigheter. Migreringen for `endringsforesporsel` og `avtalehistorikk` er klar, men kunne ikke kjøres fordi nye SSH-økter blir avvist av serveren.
- Produksjonsdeploy, systemd, nginx/Apache, HTTPS og brannmur er ikke konfigurert her.
- Ende-til-ende tester med ekte database og roller må kjøres når tunnelen er tilgjengelig.

## KI-bruk og refleksjon

KI har blitt brukt til å analysere eksisterende kode, foreslå implementasjonsstruktur, skrive deler av kode og dokumentasjon, og kontrollere lint/build. Forslagene må fortsatt vurderes av prosjektgruppen, spesielt databaseendringer, tilgangsregler, personvern og produksjonsoppsett. Endelig løsning skal testes med faktiske testkontoer og dokumenteres med hvilke deler som er tilpasset eller skrevet manuelt.

## Versjonskontroll

Prosjektet fortsetter i det eksisterende Git-repository:

https://github.com/meimeihuynh/better-radgivining
