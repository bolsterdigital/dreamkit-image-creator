**Rol:** stuur

# Review-en-merge PR #17, tier flagship-review

Review [PR #17](https://github.com/bolsterdigital/dreamkit-image-creator/pull/17), item 18 fotolayout en projectlogo. De head bij overdracht is `3ca4daa48a58fd02fcd711428bc6599a5e557b5c`. Onafhankelijke flagship-review is vereist vanwege de projectgebonden logo-opslag en -levering.

## Stand bij vertrek

18 december 2026. De bouw staat op de PR. Verify groen (75 tests), gehele Chromium-reeks 59/59 en de zeven uitgebreide fotoproeven 7/7 in Chromium, Firefox en WebKit; screenshots in `docs/reports/item-18/`. Linux/arm64-image werkt met sharp; lokaal is de amd64-build geblokkeerd door emulatie (`exec format error`). DKA-108, DKA-109 en DKD-46 zijn nog open. Staging draait de vorige versie.

## Opdracht

1. Lees de [bouwbrief van item 18](briefs/item-18-fotolayout.md), PR-body, diff, tests en screenshotbewijs. Review de projectafgrenzing, grantcontrole bij nieuwe routes, dataconsistentie, bronvalidatie en onveranderlijke logo's en revisies. Controleer ook de expliciet benoemde nog niet afzonderlijk geteste combinaties in de PR-body.
2. Laad `ui-action-layout` voor de UI-review. Controleer fotokeuze en drop, cropgeometrie, werkelijke preview/PNG, laadstatus, vergelijking, CMS-sleutel, herstelpaden en actiegroepen op 320 CSS px en 200% tekst. Bevestig het bewijs en de containerdoelarchitectuur vóór uitrol.
3. Leg het reviewoordeel en de beoordeelde head-SHA vast in de PR. Alleen bij akkoord en groene verplichte checks die SHA mergen, gevolgd door `merge-housekeeping`. Bij wijzigingen blijft de PR open voor herreview.
4. Overschrijf deze handoff voor het vervolg en behoud het doorgeefblok. Is DKA-108 geleverd, dan krijgt de uitrol en stagingproef van item 17/18 voorrang. Leg na de merge vast welke app-SHA goedgekeurd is, en rol alleen die code uit. Brief Docs pas na de echte proef met de bijgewerkte beelden en schermnamen.

## Doorgeefblok

- **Item 17, uitrol en stagingproef. Wacht op: DKA-108.** [PR #14](https://github.com/bolsterdigital/dreamkit-image-creator/pull/14) is gemerged als `5beb0a1`. Uitvoer, tier `flagship-review`. De goedgekeurde SHA voor de uitrol is `c839abb8d2750beb522a86e1f6f6454d4c9388af` (merge van [PR #16](https://github.com/bolsterdigital/dreamkit-image-creator/pull/16), [onafhankelijke herreview](https://github.com/bolsterdigital/dreamkit-image-creator/pull/16#issuecomment-7844093421)). Deze bevat de flagship-goedgekeurde appcode van PR #14 en de workhorse-goedgekeurde wijziging van PR #16. Latere appcode vraagt een eigen goedkeuring voordat zij mee uitgerold wordt.
  1. Maak het databasewachtwoord aan als 1Password-item in `Dreamkit-Infra`, zet het als runtimevariabele `IMAGE_CREATOR_DB_PASSWORD` (Build time uit) en brief `dreamkit` in dezelfde sessie (`--topic sleutelregister-image-creator-db --size S`). Zie [stagingdraaiboek § 2](../reference/staging-app.md#2-voorbereiden), stap 6 en 7.
  2. Rol de goedgekeurde SHA uit, controleer de migratielog en het interne netwerk (§ 3, stap 5) en vul de catalogus volgens [§ 7](../reference/staging-app.md#7-database-eerste-vulling-back-up-en-terugzetten). Maak meteen een eerste `pg_dump`.
  3. Doe de [stagingproef](briefs/item-17-huisstijl.md#stagingproef) met de proefaccounts van Auth (één Touch-ID) en leg haar vast in `done/item-17-huisstijl.md`. Hergebruik je `e2e/staging/run.ts` hiervoor of voor de beheerbeelden: het leest bij de start altijd `~/.local/state/dk801-proef/wortelschot-redacteur.toegang`, en dat account verdwijnt met DK-836. Maak de WordPress-site dan eerst optioneel, of vraag `dreamkit` om een nieuw account.
  4. Daarna, zodra DKA-109 het organisatie-ID geeft: project `dreamkit` in `IMAGE_CREATOR_PROJECTS` (PR, flagship-review), dan zet Jaap de huisstijl van Dreamkit erin. Dat sluit item 17. Brief daarna `dreamkit-docs` voor de helppagina van de beheerder, met [schermnamen § Huisstijlbeheer](../reference/schermnamen.md#huisstijlbeheer).
- **Item 9, link in de editor. Wacht op: DKD-46.** Zodra Docs de pagina voor redacteuren meldt, zie [TODO](TODO.md). Uitvoer, tier `workhorse`.

### Beheer van de host

- Lezen, deployen, stoppen en starten in Coolify kan zonder Touch-ID met de agenttoken, zie `bolster-admin/scripts/coolify/README.md`. App-UUID `9yetlddfnze4ewi8hf65yggw`. Een instelling wijzigen, zoals de SHA of een runtimevariabele, vraagt het beheertoken en Touch-ID.
- De containerlog lees je met `bolster-admin/scripts/coolify/ssh.sh`, container `9yetlddfnze4ewi8hf65yggw-app-1`; na item 17 ook `9yetlddfnze4ewi8hf65yggw-db-1`.
- In `/data/coolify/proxy/image-creator-staging.htpasswd` staat alleen `beheer`. `deelnemer-a` en `-b` van de run voor DKI-9 zijn op 17 december om 13:46 UTC weggehaald, hun oude toegang geeft `401`. De WordPress-toegang staat in `~/.local/state/dk801-proef/` tot Dreamkit die met DK-836 opruimt. De review van PR #15 zette nog twee proefbeelden op `wortelschot`; DK-836 dekt die.

## Terugkeer-check

Geen open punten.

## Extra van Jaap
