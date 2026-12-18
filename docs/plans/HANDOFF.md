**Rol:** uitvoer

# Herstel PR #16, tier workhorse

Herstel [PR #16](https://github.com/bolsterdigital/dreamkit-image-creator/pull/16) (item 21) op de bestaande branch `item-21-kapot-lettertype`. De onafhankelijke review vraagt wijzigingen; lees het [reviewcommentaar](https://github.com/bolsterdigital/dreamkit-image-creator/pull/16#issuecomment-7842618100). Geen uitrol: die hoort bij item 17 en wacht op DKA-108.

## Stand bij vertrek

18 december 2026. Beoordeelde head `81ece935208a98ef5d4ec9755a83566e3e4164e2`. Zelf gedraaid: `npm run verify` 71/71, `npx playwright test` 52/52, de twee nieuwe proeven elk driemaal 6/6. CI groen en de vier smalle screenshots akkoord. De extra lokale proef liet zien dat de publiceerknop al bedienbaar is terwijl JavaScript nog laadt en het formulier dan vertrekt vóór de controle. Staging draait `d47ba94`. DKA-108, DKA-109 en DKD-46 zijn nog niet geleverd (18 december).

## Opdracht

1. Laad `ui-action-layout` en herstel op de bestaande PR-branch de publiceerstap zodat de normale publiceeractie ook tijdens het laden van de paginascripts op de lettertypecontrole wacht. Behoud de gedocumenteerde route zonder JavaScript. Zet het herstel en de regressieproef bij de bestaande publiceerstap, met het gedrag uit het reviewcommentaar als acceptatiecriterium.
2. Maak `wholeNumber` consistent met het gedocumenteerde integerbereik en toets de bovengrens. Laat de bestaande volgorde van `requireBrandAdmin` en de formuliervalidatie intact.
3. Draai `npm run verify` en `npx playwright test` met Postgres volgens de README. Herhaal de nieuwe publiceerproef; controleer ook de bediening bij 320 px en 200% tekst. Werk PR #16 bij met de nieuwe SHA en het bewijs. De claim voor item 21 blijft staan.
4. Overschrijf deze handoff met een onafhankelijke review-en-merge van PR #16, tier `workhorse`, inclusief het doorgeefblok. Na akkoord en merge gaat item 21 naar Recently done en `done/register.md`. De eerstvolgende opdracht is dan item 17 als DKA-108 geleverd is, anders item 18.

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
