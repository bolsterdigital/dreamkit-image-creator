**Rol:** stuur

# Review-en-merge PR #7 (DKI-3 projecttoegang), tier flagship-review

## Stand bij vertrek

15 december 2026. [PR #7](https://github.com/bolsterdigital/dreamkit-image-creator/pull/7) staat open op `5c316fd31c1eb1de7a996d7551058805dc177e10`, gebouwd door de workhorse, CI groen. De PR bevat de eigen sessie bij Dreamkit ID, de toegangscheck per project, de schermen en de nieuwe stagingconfiguratie. De PR-tekst noemt het bewijs, de aandachtspunten en de resterende stagingstappen.

De tijdelijke host van DKI-5 is [opgeruimd](../reference/staging-host.md#6-opruiming-op-15-december-2026). Er draait niets op staging. De Coolify-app `dreamkit-image-creator-staging` staat gestopt op de oude SHA en heeft nog geen clientgeheim. DKA-87, DKP-47, DKP-48 en DKI-10 zijn geleverd. Portal toont de beeldmakerlink op [productie](https://portal.dreamkit.eu/) voor wie de exacte rol heeft. Nu heeft niemand die rol, dus de link naar de gesloten host is voor niemand zichtbaar.

## Opdracht

1. Review PR #7 onafhankelijk op de exacte SHA, met de lens `security`. Lees de [bouwbrief](briefs/dki-3-projecttoegang.md), het routecontract en het draaiboek voor staging in de PR. Kijk naar `src/hooks.server.ts`, `src/lib/server/access.ts`, `src/lib/server/session.ts` en naar Compose in commit `2db743e`.
2. Beoordeel Compose apart en leg in de PR vast welke SHA op staging mag.
3. Merge bij akkoord met groene checks en doe `merge-housekeeping`. Laat DKI-3 open tot de stagingproef is vastgelegd. Vraag bij bezwaar gericht herstel.
4. Overschrijf deze handoff. Bij akkoord is het vervolg een uitvoersessie die de app volgens `docs/reference/staging-app.md` besloten start, Auth om proefaccounts vraagt en de doorloop vanuit Portal meet. Die sessie heeft Jaap nodig voor Touch-ID bij het clientgeheim en de Coolify-instellingen.

## Doorgeefblok

### DKI-3 na de merge

Bevestig bij de eerste echte aanmelding de audience-set. Wijkt die af, dan weigert de app en noemt de log de gevonden ID's. Pas de set alleen aan na afstemming met Auth en een nieuwe flagship-review.

### DKI-5

De hostproef is afgerond. Het item blijft open voor de livegang. De publieke vrijgave volgt na werkende login- en exportproeven.

### DKI-9

Dreamkit Docs vraagt in `dreamkit-image-creator--from--dreamkit-docs--2026-12-15.md` om schermnamen en beelden van de werkende pilot. Dat kan pas na de stagingproef van DKI-3 en de export naar CMS'en (TODO-item 4). De briefing blijft tot dan open.

## Terugkeer-check

Geen open punten.

## Extra van Jaap
