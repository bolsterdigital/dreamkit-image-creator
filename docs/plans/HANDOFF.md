**Rol:** uitvoer

# Bouwen item 21, kapot eigen lettertype, tier workhorse

Bouw [item 21](TODO.md) tot één PR: een onleesbaar eigen lettertype mag de editor van een project niet meer stilleggen, en een verminkt formulier geeft 400 in plaats van 500. Vóór de eerste klantorganisatie. Geen uitrol: die hoort bij item 17 en wacht op DKA-108.

## Stand bij vertrek

17 december 2026. [PR #15](https://github.com/bolsterdigital/dreamkit-image-creator/pull/15) (item 20) is gemerged als `405fbc4` na review van `a31dc12`: de oefenrun `node e2e/staging/run.ts --rehearse --beelden` werkt weer (acht van acht) en `tests/compose.test.ts` leest register en bestemmingen uit de echte Compose. Staging draait ongewijzigd `d47ba94`. Item 17 is gemerged maar niet uitgerold.

## Opdracht

1. Zet een claimregel voor item 21 op het claimbord in `docs/plans/TODO.md` en werk op een eigen branch.
2. Lees eerst hoe het nu gaat. De server kijkt alleen naar de eerste vier bytes (`src/lib/server/brands.ts`), de echte leestest zit in de browser (`src/lib/brand/load-fonts.ts`, `src/routes/projects/[projectKey]/huisstijl/lettertypen/+page.svelte`). De publiceerstap staat in `src/routes/projects/[projectKey]/huisstijl/[profileId]/publiceren/+page.server.ts`; de editor laadt alle lettertypen van het project samen in `Editor.svelte`.
3. Bouw wat "Goed gedaan" in item 21 zegt. Lukt het laden van een lettertype in de browser niet, dan staat er geen publiceerknop. In de editor valt alleen het profiel met dat lettertype uit, met een melding, en de andere profielen blijven werken. Verminkte formulierwaarden (`version=abc`, een NUL-teken in een naam) geven 400. Laad `ui-action-layout` voor de melding en de publiceerstap, en zet de nieuwe labels in [schermnamen](../reference/schermnamen.md).
4. Toets: browserproeven met een bestand dat alleen de juiste eerste vier bytes heeft, voor de publiceerstap én voor de editor met een tweede, gezond profiel; een test voor de 400. Draai `npm run verify` en `npx playwright test` met Postgres zoals de README zegt.
5. Open de PR met tier `workhorse`, bewijs en de smalle breedte bij 200% zoom voor de melding. Schrijf daarna deze handoff over als review-en-merge van die PR (rol `stuur`, tier `workhorse`), met het doorgeefblok erbij.

## Doorgeefblok

- **Item 17, uitrol en stagingproef. Wacht op: DKA-108.** [PR #14](https://github.com/bolsterdigital/dreamkit-image-creator/pull/14) is gemerged als `5beb0a1`. Uitvoer, tier `flagship-review`. De goedgekeurde SHA is `0f37c9e3a8e3bb24e633c52acc1c8c04d934bfec`; latere appcode (zoals item 21) vraagt een eigen goedkeuring voordat zij mee uitgerold wordt. PR #15 raakte geen appcode.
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
