# Better rådgivning

Next.js-applikasjon for timebestilling og veiledning ved Hamar katedralskole.

## Teknologi

- Next.js 16 App Router og React 19
- MariaDB med `mysql2`
- bcryptjs for passordhashing
- Server-side sesjoner i MariaDB og HttpOnly-cookie
- CSS Modules

## Lokal utvikling

1. Installer Node.js LTS og npm.
2. Installer avhengigheter med `npm install`.
3. Opprett `.env.local` med:

```dotenv
DB_HOST=127.0.0.1
DB_PORT=3307
DB_USER=<databasebruker>
DB_PASSWORD=<databasepassord>
DB_NAME=<databasenavn>
SEED_PASSWORD=<testpassord>
COOKIE_SECURE=false
```

4. Start SSH-tunnelen til MariaDB.
5. La en MariaDB-administrator kjøre `scripts/database-migration.sql` én gang.
6. Kjør `npm run db:schema` for å kontrollere skjemaet.
7. Kjør `npm run db:seed` for testdata.
8. Start appen med `npm run dev`.

Bruk kun testkontoer og testdata lokalt. Ikke commit `.env.local` eller andre hemmeligheter.

## Kommandoer

- `npm run dev` - lokal utviklingsserver
- `npm run lint` - ESLint
- `npm run build` - produksjonsbygg
- `npm run start` - produksjonsserver etter bygg
- `npm run db:schema` - kontroller at eksisterende og nødvendige tabeller finnes
- `npm run db:seed` - legg inn testbrukere, rådgivere og standard tilgjengelighet

## Viktige sider og API-er

- `/` - hovedside og bestillingsskjema
- `/ressurser` - søk og kategorifiltrering av utdanningsressurser
- `/logg-inn` - innlogging
- `/mine-avtaler` - elevportal
- `/radgiver` - rådgiver- og administratorportal
- `/inbox` - varsler for pålogget bruker
- `POST /api/foresporsler` - opprett timeforespørsel
- `PATCH /api/foresporsler/[id]` - godkjenn eller avslå forespørsel
- `POST /api/endringer` - foreslå ny avtaletid
- `PATCH /api/endringer/[id]` - godkjenn, avslå eller trekk tilbake forslag
- `PATCH /api/avtaler/[id]` - avbestill avtale
- `PATCH /api/inbox/[id]` - marker melding som lest

## Databasemodell

Se [prosjekt-dokumentasjonen](docs/prosjekt-dokumentasjon.md) for ER-diagram, relasjoner, sikkerhetsrefleksjon og driftoppsett.

## Produksjon

Applikasjonen kan ikke publiseres som ren statisk HTML fordi den bruker server-side autentisering, databaseforespørsler og API-ruter. Produksjonen må derfor kjøre Next.js sin produksjonsserver bak Nginx eller Apache, med egen miljøkonfigurasjon og MariaDB-tilgang uten SSH-tunnel.

Detaljer og sjekklisten for Ubuntu LTS, systemd, reverse proxy, HTTPS og brannmur finnes i prosjekt-dokumentasjonen.

## Repository

https://github.com/meimeihuynh/better-radgivining
