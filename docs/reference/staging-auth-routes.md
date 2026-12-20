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

Afgerond op 15 december 2026. Uitkomst en opruiming staan in het [hostdraaiboek](staging-host.md#5-uitgevoerde-proef-op-15-december-2026). De app volgt het [draaiboek voor staging](staging-app.md).

Reserveer dezelfde callback voor de tijdelijke Auth-listener. De platformbeheerder stelt in de stagingapp afscherming op de HTTPS-proxy in voor de hele origin, inclusief de callback en de afmeldbestemming. Gebruik de [HTTP Basic Authentication van Coolify](https://coolify.io/docs/core/networking/proxy/traefik/basic-auth) voor de besloten browserproef. Houd de applicatiepoort uitsluitend achter de proxy. De deelnemers openen de origin in hun geïsoleerde browsercontext voordat ze naar Dreamkit ID gaan. De app wisselt codes server-side bij de issuer in met haar eigen clientcredential.

De stagingbeheerder kan DNS, TLS, afscherming en een tijdelijke listener vóór de registratie en buiten de editorbouw inrichten. Op 15 december 2026 gaven de A- en AAAA-opvraag voor de gekozen host `NXDOMAIN`. Controleer vóór registratie een geldig TLS-certificaat, weigering zonder proxytoegang op `/`, `/auth/callback` en de projectroutes, en bereikbaarheid van de listener voor de deelnemers. Gebruik daarvoor een probe zonder clientgeheim. Registreer pas nadat Auth deze controles en de eigen review heeft afgenomen.

Jaap stopt de tijdelijke listener en trekt de tijdelijke proxytoegang in zodra de voorproef is opgeruimd. Dezelfde exacte callback blijft gereserveerd voor de afgeschermde DKI-3-app. Bij de editorproef schakelt Portal de link uit bij terugdraaien, Image Creator sluit de ingang en maakt de appsessies ongeldig, en Auth deactiveert de stagingclient.

## Kluis en serverruntime

Jaap Stronks is de aangewezen lezer en injector. Het Dreamkit-sleutelregister documenteert zijn bestaande toegang tot `Dreamkit-Infra` als [platformbeheerder voor Dreamkit Docs](https://github.com/bolsterdigital/dreamkit-infra/blob/main/docs/reference/sleutels.md#dreamkit-docs-productie-oidc-webclient). Het Bolster-register documenteert zijn [Coolify-beheeraccount](https://github.com/bolsterdigital/bolster-admin/blob/main/docs/reference/sleutels.md#coolify-bolster-coolifybureaubolsternl).

Auth schrijft de velden rechtstreeks naar `Dreamkit-Infra / Dreamkit ID - dreamkit-image-creator staging` bij registratie. Jaap leest het geheim via zijn bestaande 1Password-toegang en zet het als applicatievariabele met **Runtime aan** en **Build time uit** in `dreamkit-image-creator-staging`. De drie openbare waarden staan in [Compose](../../deploy/staging/compose.yaml), zodat de review ze meeneemt. Gebruik [Coolify runtimevariabelen](https://coolify.io/docs/applications/configuration/environment-variables#build-and-runtime-scope) en vergelijk bij de overdracht de publieke client-ID uit de kluis met Compose. Houd geheimen buiten evidence en loguitvoer.

| Runtimevariabele                   | Bron                                                                             |
| ---------------------------------- | -------------------------------------------------------------------------------- |
| `IMAGE_CREATOR_OIDC_CLIENT_ID`     | Compose, `404122828779028483`                                                    |
| `IMAGE_CREATOR_OIDC_CLIENT_SECRET` | `op://Dreamkit-Infra/Dreamkit ID - dreamkit-image-creator staging/client secret` |
| `IMAGE_CREATOR_OIDC_ISSUER`        | Compose, `https://auth.dreamkit.eu`                                              |
| `ORIGIN`                           | Compose, `https://beeldmaker-staging.dreamkit.eu`                                |

## Synthetische projecten

Neem de sleutels over uit het [geleverde Portal-contract DKP-47](https://github.com/bolsterdigital/Dreamkit-Dashboard/blob/1dc8efa4fc80caa196b12d531ccee427bf22bd70/docs/reference/image-creator.md#synthetische-contractproef). Portal bevestigt dat de sleutels voor staging beschikbaar zijn en dat het zelfstandige project ook in staging zonder site en CMS kan bestaan. Dreamkit Auth bevestigt de werkelijke organisatie-ID's, het ZITADEL-project-ID en de exacte rollen in DKA-87. De numerieke fixturewaarden en rolvoorbeelden uit DKP-47 dienen de offline Portal-proef.

| Projectsleutel    | Stagingproject                                                        | Exacte bestemming                                                 |
| ----------------- | --------------------------------------------------------------------- | ----------------------------------------------------------------- |
| `pilot-atelier`   | Proefatelier, zelfstandig zonder website en CMS                       | `https://beeldmaker-staging.dreamkit.eu/projects/pilot-atelier`   |
| `pilot-collectie` | Proefcollectie, synthetisch Directus-project in de tweede organisatie | `https://beeldmaker-staging.dreamkit.eu/projects/pilot-collectie` |

Dreamkit Auth registreerde en las deze openbare waarden terug in [DKA-87](https://github.com/bolsterdigital/Dreamkit-Auth/blob/main/docs/reference/dreamkit-image-creator-staging.md#live-registratie-op-15-december-2026). De app leest ze uit `IMAGE_CREATOR_PROJECTS` in [Compose](../../deploy/staging/compose.yaml).

| Projectsleutel    | `orgId` van de toekenning | ZITADEL-project      | Rol                             |
| ----------------- | ------------------------- | -------------------- | ------------------------------- |
| `pilot-atelier`   | `404122824265957379`      | `404122826379886595` | `image-creator:pilot-atelier`   |
| `pilot-collectie` | `404122824534392835`      | `404122826379886595` | `image-creator:pilot-collectie` |

Toegestane audiences zijn de client-ID, het ZITADEL-project hierboven en `373957623235608579` (ZITADEL). De app weigert elke andere. Auth mat deze set in het lab en bij Docs. De eerste echte aanmeldingen op 16 december 2026 slaagden ermee, zonder afwijking in de log. De toegangscheck vergelijkt het ID van de projectgrant niet, want dat verandert als Auth de grant opnieuw aanmaakt.

## Dreamkit

[DKA-109](https://github.com/bolsterdigital/Dreamkit-Auth/blob/main/docs/reference/dreamkit-image-creator-staging.md) koppelt organisatie `2026121900000000109` aan hetzelfde ZITADEL-project `404122826379886595`. Na uitrol opent de rol `image-creator:dreamkit` de [editor](https://beeldmaker-staging.dreamkit.eu/projects/dreamkit). Het [huisstijlbeheer](https://beeldmaker-staging.dreamkit.eu/projects/dreamkit/huisstijl) vraagt ook `image-creator-brand:dreamkit` in dezelfde actieve toekenning. Het project begint zonder profielen en zonder CMS-bestemming. Een verwijzing naar Dreamkit ID in de probe bewijst alleen de aanmeldroute. De beheerder controleert na aanmelding de eerste publicatie in de editor.
