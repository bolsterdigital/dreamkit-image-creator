# Stagingroutes voor de beeldmaker

DKI-6 legt de routes en het beheer voor de besloten Auth-voorproef en de latere stagingproef met Portal vast. Dreamkit Auth beheert de stagingregistratie en levert de gemeten client- en grantwaarden terug via [DKA-87](https://github.com/CIIICnl/_meta/blob/main/briefings/open/dreamkit-auth--from--dreamkit-image-creator--2026-12-15.md).

| Onderdeel               | Afspraak                                                                                                                                                                           |
| ----------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Origin                  | `https://beeldmaker-staging.dreamkit.eu`                                                                                                                                           |
| Exacte callback         | `https://beeldmaker-staging.dreamkit.eu/auth/callback` zonder afsluitende slash                                                                                                    |
| Exacte afmeldbestemming | `https://beeldmaker-staging.dreamkit.eu/` met afsluitende slash                                                                                                                    |
| Projectroute            | `https://beeldmaker-staging.dreamkit.eu/projects/<projectKey>` zonder afsluitende slash, query of fragment                                                                         |
| Host en bereikbaarheid  | Jaap Stronks als platformbeheerder van Bureau Bolster. Aparte applicatie `dreamkit-image-creator-staging` op Bolster Coolify. Jaap beheert DNS, TLS en toegang tot de proefingang. |

## Besloten HTTPS-voorproef

Reserveer dezelfde callback voor de tijdelijke Auth-listener. De platformbeheerder stelt in de stagingapp afscherming op de HTTPS-proxy in voor de hele origin, inclusief de callback en de afmeldbestemming. Gebruik de [HTTP Basic Authentication van Coolify](https://coolify.io/docs/core/networking/proxy/traefik/basic-auth) voor de besloten browserproef. Houd de applicatiepoort uitsluitend achter de proxy. De deelnemers openen de origin in hun geïsoleerde browsercontext voordat ze naar Dreamkit ID gaan. De app wisselt codes server-side bij de issuer in met haar eigen clientcredential.

De stagingbeheerder kan DNS, TLS, afscherming en een tijdelijke listener vóór de registratie en buiten de editorbouw inrichten. Op 15 december 2026 gaven de A- en AAAA-opvraag voor de gekozen host `NXDOMAIN`. Controleer vóór registratie een geldig TLS-certificaat, weigering zonder proxytoegang op `/`, `/auth/callback` en de projectroutes, en bereikbaarheid van de listener voor de deelnemers. Gebruik daarvoor een probe zonder clientgeheim. Registreer pas nadat Auth deze controles en de eigen review heeft afgenomen.

Jaap stopt de tijdelijke listener en trekt de tijdelijke proxytoegang in zodra de voorproef is opgeruimd. Dezelfde exacte callback blijft gereserveerd voor de afgeschermde DKI-3-app. Bij de editorproef schakelt Portal de link uit bij terugdraaien, Image Creator sluit de ingang en maakt de appsessies ongeldig, en Auth deactiveert de stagingclient.

## Kluis en serverruntime

Jaap Stronks is de aangewezen lezer en injector. Het Dreamkit-sleutelregister documenteert zijn bestaande toegang tot `Dreamkit-Infra` als [platformbeheerder voor Dreamkit Docs](https://github.com/bolsterdigital/dreamkit/blob/main/docs/reference/sleutels.md#dreamkit-docs-productie-oidc-webclient). Het Bolster-register documenteert zijn [Coolify-beheeraccount](https://github.com/bolsterdigital/bolster-admin/blob/main/docs/reference/sleutels.md#coolify-bolster-coolifybureaubolsternl).

Auth schrijft de velden rechtstreeks naar `Dreamkit-Infra / Dreamkit ID - dreamkit-image-creator staging` bij registratie. Jaap leest ze via zijn bestaande 1Password-toegang en zet ze als applicatievariabelen met **Runtime aan** en **Build time uit** in `dreamkit-image-creator-staging`. Dezelfde serverruntime-instellingen gelden voor de tijdelijke listener en de beeldmaker. Gebruik [Coolify runtimevariabelen](https://coolify.io/docs/applications/configuration/environment-variables#build-and-runtime-scope) en vergelijk bij de overdracht uitsluitend de publieke client-ID. Houd geheimen buiten evidence en loguitvoer.

| Runtimevariabele                   | Bron                                                                             |
| ---------------------------------- | -------------------------------------------------------------------------------- |
| `IMAGE_CREATOR_OIDC_CLIENT_ID`     | `op://Dreamkit-Infra/Dreamkit ID - dreamkit-image-creator staging/client id`     |
| `IMAGE_CREATOR_OIDC_CLIENT_SECRET` | `op://Dreamkit-Infra/Dreamkit ID - dreamkit-image-creator staging/client secret` |
| `IMAGE_CREATOR_OIDC_ISSUER`        | `https://auth.dreamkit.eu`                                                       |
| `ORIGIN`                           | `https://beeldmaker-staging.dreamkit.eu`                                         |

## Synthetische projecten

Neem de sleutels over uit het [geleverde Portal-contract DKP-47](https://github.com/bolsterdigital/Dreamkit-Dashboard/blob/1dc8efa4fc80caa196b12d531ccee427bf22bd70/docs/reference/image-creator.md#synthetische-contractproef). Portal bevestigt dat de sleutels voor staging beschikbaar zijn en dat het zelfstandige project ook in staging zonder site en CMS kan bestaan. Dreamkit Auth bevestigt de werkelijke organisatie-ID's, het ZITADEL-project-ID en de exacte rollen in DKA-87. De numerieke fixturewaarden en rolvoorbeelden uit DKP-47 dienen de offline Portal-proef.

| Projectsleutel    | Stagingproject                                                        | Exacte bestemming                                                 |
| ----------------- | --------------------------------------------------------------------- | ----------------------------------------------------------------- |
| `pilot-atelier`   | Proefatelier, zelfstandig zonder website en CMS                       | `https://beeldmaker-staging.dreamkit.eu/projects/pilot-atelier`   |
| `pilot-collectie` | Proefcollectie, synthetisch Directus-project in de tweede organisatie | `https://beeldmaker-staging.dreamkit.eu/projects/pilot-collectie` |
