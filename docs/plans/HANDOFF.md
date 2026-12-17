**Rol:** stuur

# Review-en-merge PR #16, tier workhorse

Review [PR #16](https://github.com/bolsterdigital/dreamkit-image-creator/pull/16) (item 21) onafhankelijk en merge bij akkoord. Tier `workhorse`: de workhorse reviewt én merget. Geen uitrol: die hoort bij item 17 en wacht op DKA-108.

## Stand bij vertrek

17 december 2026. PR #16 staat open op branch `item-21-kapot-lettertype`. Lokaal groen: `npm run verify` (71 unit-tests) en `npx playwright test` (52, waarvan 2 nieuw en 1 uitgebreid). Staging draait ongewijzigd `d47ba94`. DKA-108, DKA-109 en DKD-46 zijn nog niet geleverd (`briefing-status`, 17 december).

## Opdracht

1. Lees de PR-body en de diff. Let vooral op de drie punten onder "Wat de review vooral moet zien": de knop van de publiceerstap die wacht tot de lettertypen gelezen zijn (`hold`, `checked`), het wisselen van profiel in `Editor.svelte`, en dat `requireBrandAdmin` (403) vóór de nieuwe 400 blijft gaan.
2. Toets zelf: `npm run verify` en `npx playwright test` met Postgres zoals de README zegt. Kijk naar de vier screenshots in `docs/reports/item-21/` (320 px, ook bij 200% tekst). Draai de twee nieuwe proeven bij voorkeur een paar keer (`npx playwright test brand -g "eerste bytes|verminkt" --repeat-each 3`).
3. Leg het oordeel met de beoordeelde SHA vast in de PR. Bij akkoord en groene verplichte checks: merge alleen die SHA en draai `merge-housekeeping` (claimregel weg, item 21 naar Recently done en `done/register.md`, branch opruimen). Wijzigingen nodig: schrijf ze in de PR en zet de bouw terug in deze handoff.
4. Overschrijf daarna deze handoff met de volgende opdracht. Is DKA-108 intussen geleverd, dan is dat item 17 (uitrol en stagingproef, eerst volgens Jaap, 17 december); anders item 18 (bouwbrief fotolayout, startbaar). Neem het doorgeefblok mee.

## Doorgeefblok

- **Item 17, uitrol en stagingproef. Wacht op: DKA-108.** [PR #14](https://github.com/bolsterdigital/dreamkit-image-creator/pull/14) is gemerged als `5beb0a1`. Uitvoer, tier `flagship-review`. De goedgekeurde SHA is `0f37c9e3a8e3bb24e633c52acc1c8c04d934bfec`; latere appcode vraagt een eigen goedkeuring voordat zij mee uitgerold wordt. PR #15 raakte geen appcode; PR #16 (item 21) wel, en de review daarvan is die goedkeuring. Rol dan de merge-SHA van PR #16 uit in plaats van `0f37c9e`.
  1. Maak het databasewachtwoord aan als 1Password-item in `Dreamkit-Infra`, zet het als runtimevariabele `IMAGE_CREATOR_DB_PASSWORD` (Build time uit) en brief `dreamkit` in dezelfde sessie (`--topic sleutelregister-image-creator-db --size S`). Zie [stagingdraaiboek § 2](../reference/staging-app.md#2-voorbereiden), stap 6 en 7.
  2. Rol de goedgekeurde SHA uit, controleer de migratielog en het interne netwerk (§ 3, stap 5) en vul de catalogus volgens [§ 7](../reference/staging-app.md#7-database-eerste-vulling-back-up-en-terugzetten). Maak meteen een eerste `pg_dump`.
  3. Doe de [stagingproef](briefs/item-17-huisstijl.md#stagingproef) met de proefaccounts van Auth (één Touch-ID) en leg haar vast in `done/item-17-huisstijl.md`. Hergebruik je `e2e/staging/run.ts` hiervoor of voor de beheerbeelden: het leest bij de start altijd `~/.local/state/dk801-proef/wortelschot-redacteur.toegang`, en dat account verdwijnt met DK-836. Maak de WordPress-site dan eerst optioneel, of vraag `dreamkit` om een nieuw account.
  4. Daarna, zodra DKA-109 het organisatie-ID geeft: project `dreamkit` in `IMAGE_CREATOR_PROJECTS` (PR, flagship-review), dan zet Jaap de huisstijl van Dreamkit erin. Dat sluit item 17. Brief daarna `dreamkit-docs` voor de helppagina van de beheerder, met [schermnamen § Huisstijlbeheer](../reference/schermnamen.md#huisstijlbeheer).
- **Item 9, link in de editor. Wacht op: DKD-46.** Zodra Docs de pagina voor redacteuren meldt, zie [TODO](TODO.md). Uitvoer, tier `workhorse`.
- **Item 18, bouwbrief fotolayout.** Startbaar: item 17 is gemerged (volgorde van Jaap, 17 december). Stuur, tier `workhorse`. Begint met kijken welke beelden drie organisaties de afgelopen maand maakten. Het logo hoort hierbij (keuze 2 van item 17).

### Beheer van de host

- Lezen, deployen, stoppen en starten in Coolify kan zonder Touch-ID met de agenttoken, zie `bolster-admin/scripts/coolify/README.md`. App-UUID `9yetlddfnze4ewi8hf65yggw`. Een instelling wijzigen, zoals de SHA of een runtimevariabele, vraagt het beheertoken en Touch-ID.
- De containerlog lees je met `bolster-admin/scripts/coolify/ssh.sh`, container `9yetlddfnze4ewi8hf65yggw-app-1`; na item 17 ook `9yetlddfnze4ewi8hf65yggw-db-1`.
- In `/data/coolify/proxy/image-creator-staging.htpasswd` staat alleen `beheer`. `deelnemer-a` en `-b` van de run voor DKI-9 zijn op 17 december om 13:46 UTC weggehaald, hun oude toegang geeft `401`. De WordPress-toegang staat in `~/.local/state/dk801-proef/` tot Dreamkit die met DK-836 opruimt. De review van PR #15 zette nog twee proefbeelden op `wortelschot`; DK-836 dekt die.

## Terugkeer-check

Geen open punten.

## Extra van Jaap
