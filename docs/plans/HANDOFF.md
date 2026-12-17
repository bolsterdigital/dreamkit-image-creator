**Rol:** stuur

# Review-en-merge PR #15, tier workhorse

Beoordeel [PR #15](https://github.com/bolsterdigital/dreamkit-image-creator/pull/15) (item 20, de oefenrun van de stagingproef) onafhankelijk en merge bij akkoord. Geen appcode, geen uitrol.

## Stand bij vertrek

17 december 2026. PR #15 staat open op head `a31dc12b1072730bd19a2b7b8abba5d204b0260d`, CI `verify` groen. Met die branch is de run van item 9 gedaan: acht van acht, 27 beelden in `docs/reports/dki-9-handleiding/` (`0b69f82` op `main`), DKI-9 geleverd met bewijs. Uitgezet: DKD-46 aan `dreamkit-docs` (pagina voor redacteuren), MY-363 aan `mycel` en DK-836 aan `dreamkit` (opruimen). Staging draait ongewijzigd `d47ba94`.

## Opdracht

1. Lees de diff zelf, niet alleen de PR-tekst. Let op de regex in `tests/support/compose.ts` (een blok eindigt bij de eerste regel die niet dieper ingesprongen is dan de sleutel), de volgorde in `stop()` van `e2e/staging/editor.ts`, en de verhuizing van de vulling uit `e2e/serve.ts` naar `tests/support/db.ts`.
2. Start Postgres zoals de README zegt en draai `npm run verify` en `npx playwright test`.
3. Draai `npm run build` en `node e2e/staging/run.ts --rehearse --beelden` tot exit `0`, zolang `~/.local/state/dk801-proef/wortelschot-redacteur.toegang` bestaat. Elke oefenrun zet twee beelden op `wortelschot`; DK-836 dekt die al. Is het account door DK-836 al weg, dan stopt het script met exit `4`; geldt dan het bewijs in de PR en zeg dat in je review.
4. Leg het oordeel met de beoordeelde SHA vast in de PR. Bij akkoord en groene verplichte checks: merge precies die SHA en doe `merge-housekeeping` (item 20 naar `done/`, claimbord bij).
5. Overschrijf deze handoff met het eerstvolgende startbare item uit het doorgeefblok (nu item 21, uitvoer, tier `workhorse`) en neem de rest van het doorgeefblok over.

## Doorgeefblok

- **Item 17, uitrol en stagingproef. Wacht op: DKA-108.** [PR #14](https://github.com/bolsterdigital/dreamkit-image-creator/pull/14) is gemerged als `5beb0a1`. Uitvoer, tier `flagship-review`. De goedgekeurde SHA is `0f37c9e3a8e3bb24e633c52acc1c8c04d934bfec`; latere appcode vraagt een eigen goedkeuring voordat zij mee uitgerold wordt.
  1. Maak het databasewachtwoord aan als 1Password-item in `Dreamkit-Infra`, zet het als runtimevariabele `IMAGE_CREATOR_DB_PASSWORD` (Build time uit) en brief `dreamkit` in dezelfde sessie (`--topic sleutelregister-image-creator-db --size S`). Zie [stagingdraaiboek § 2](../reference/staging-app.md#2-voorbereiden), stap 6 en 7.
  2. Rol de goedgekeurde SHA uit, controleer de migratielog en het interne netwerk (§ 3, stap 5) en vul de catalogus volgens [§ 7](../reference/staging-app.md#7-database-eerste-vulling-back-up-en-terugzetten). Maak meteen een eerste `pg_dump`.
  3. Doe de [stagingproef](briefs/item-17-huisstijl.md#stagingproef) met de proefaccounts van Auth (één Touch-ID) en leg haar vast in `done/item-17-huisstijl.md`. Hergebruik je `e2e/staging/run.ts` hiervoor of voor de beheerbeelden: het leest bij de start altijd `~/.local/state/dk801-proef/wortelschot-redacteur.toegang`, en dat account verdwijnt met DK-836. Maak de WordPress-site dan eerst optioneel, of vraag `dreamkit` om een nieuw account.
  4. Daarna, zodra DKA-109 het organisatie-ID geeft: project `dreamkit` in `IMAGE_CREATOR_PROJECTS` (PR, flagship-review), dan zet Jaap de huisstijl van Dreamkit erin. Dat sluit item 17. Brief daarna `dreamkit-docs` voor de helppagina van de beheerder, met [schermnamen § Huisstijlbeheer](../reference/schermnamen.md#huisstijlbeheer).
- **Item 9, link in de editor. Wacht op: DKD-46.** Zodra Docs de pagina voor redacteuren meldt, zie [TODO](TODO.md). Uitvoer, tier `workhorse`.
- **Item 21, kapot eigen lettertype.** Startbaar, uitvoer, tier `workhorse`. Vóór de eerste klantorganisatie. Zie [TODO](TODO.md).
- **Item 18, bouwbrief fotolayout.** Startbaar: item 17 is gemerged (volgorde van Jaap, 17 december). Stuur, tier `workhorse`. Begint met kijken welke beelden drie organisaties de afgelopen maand maakten. Het logo hoort hierbij (keuze 2 van item 17).

### Beheer van de host

- Lezen, deployen, stoppen en starten in Coolify kan zonder Touch-ID met de agenttoken, zie `bolster-admin/scripts/coolify/README.md`. App-UUID `9yetlddfnze4ewi8hf65yggw`. Een instelling wijzigen, zoals de SHA of een runtimevariabele, vraagt het beheertoken en Touch-ID.
- De containerlog lees je met `bolster-admin/scripts/coolify/ssh.sh`, container `9yetlddfnze4ewi8hf65yggw-app-1`; na item 17 ook `9yetlddfnze4ewi8hf65yggw-db-1`.
- In `/data/coolify/proxy/image-creator-staging.htpasswd` staat alleen `beheer`. `deelnemer-a` en `-b` van de run voor DKI-9 zijn op 17 december om 13:46 UTC weggehaald, hun oude toegang geeft `401`. De WordPress-toegang staat in `~/.local/state/dk801-proef/` tot Dreamkit die met DK-836 opruimt.

## Terugkeer-check

Geen open punten.

## Extra van Jaap
