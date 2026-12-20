**Rol:** uitvoer

# Uitvoer item 17, uitrol en stagingproef, tier flagship-review

## Stand bij vertrek

[PR #14](https://github.com/bolsterdigital/dreamkit-image-creator/pull/14) is gemerged als `5beb0a1`. De goedgekeurde uitrolversie voor items 17 en 18 is `e4d2dd7a6ceb247879e8c703c095e7e013e7240a` ([PR #17](https://github.com/bolsterdigital/dreamkit-image-creator/pull/17), [herreview](https://github.com/bolsterdigital/dreamkit-image-creator/pull/17#issuecomment-7853824808)). Op 20 december is het image van die SHA op de staginghost gebouwd. Sharp heeft in dat image op Linux/amd64 zonder netwerk en met alleen-lezen bestandssysteem een PNG van 24 × 16 pixels gemaakt (110 bytes, PNG-signatuur gecontroleerd). DKA-108 en DKA-109 zijn op 19 december geleverd. Latere appcode vraagt een eigen goedkeuring voordat zij mee uitgerold wordt.

DKI-23 is geleverd, met [dreamkit-image-editor@0.1.0](https://www.npmjs.com/package/dreamkit-image-editor/v/0.1.0) en overdracht aan Mycel (MY-369). Zie het [acceptatiebewijs](../reports/dki-23/acceptatie.md#publicatie-19-december-2026).

## Opdracht

1. Maak het databasewachtwoord aan als 1Password-item in `Dreamkit-Infra`, zet het als runtimevariabele `IMAGE_CREATOR_DB_PASSWORD` (Build time uit) en brief `dreamkit` in dezelfde sessie (`--topic sleutelregister-image-creator-db --size S`). Zie [stagingdraaiboek § 2](../reference/staging-app.md#2-voorbereiden), stap 6 en 7.
2. Rol de goedgekeurde SHA uit, controleer de migratielog en het interne netwerk (§ 3, stap 5) en vul de catalogus volgens [§ 7](../reference/staging-app.md#7-database-eerste-vulling-back-up-en-terugzetten). Maak meteen een eerste `pg_dump`.
3. Doe de [stagingproef](briefs/item-17-huisstijl.md#stagingproef) met de proefaccounts van Auth (één Touch-ID) en leg haar vast in `done/item-17-huisstijl.md`. Leg ook buildversie, logobeheer, preview en beide exportformaten vast. Brief Docs pas na de echte proef. Hergebruik je `e2e/staging/run.ts` hiervoor of voor de beheerbeelden: het leest bij de start altijd `~/.local/state/dk801-proef/wortelschot-redacteur.toegang`, en dat account verdwijnt met DK-836. Maak de WordPress-site dan eerst optioneel, of vraag `dreamkit` om een nieuw account.
4. Daarna, met organisatie-ID `2026121900000000109` uit DKA-109: project `dreamkit` in `IMAGE_CREATOR_PROJECTS` (PR, flagship-review), dan zet Jaap de huisstijl van Dreamkit erin. Dat sluit item 17. Brief daarna `dreamkit-docs` voor de helppagina van de beheerder, met [schermnamen § Huisstijlbeheer](../reference/schermnamen.md#huisstijlbeheer).
5. Overschrijf deze handoff voor het volgende startbare werk of de wachtende vervolgstap en behoud het doorgeefblok hieronder.

## Doorgeefblok

- **Item 9, link in de editor. Wacht op: DKD-46.** Zodra Docs de pagina voor redacteuren meldt, zie [TODO](TODO.md). Uitvoer, tier `workhorse`.

### Beheer van de host

- Lezen, deployen, stoppen en starten in Coolify kan zonder Touch-ID met de agenttoken, zie `bolster-admin/scripts/coolify/README.md`. App-UUID `9yetlddfnze4ewi8hf65yggw`. Een instelling wijzigen, zoals de SHA of een runtimevariabele, vraagt het beheertoken en Touch-ID.
- De containerlog lees je met `bolster-admin/scripts/coolify/ssh.sh`, container `9yetlddfnze4ewi8hf65yggw-app-1`; na item 17 ook `9yetlddfnze4ewi8hf65yggw-db-1`.
- In `/data/coolify/proxy/image-creator-staging.htpasswd` staat alleen `beheer`. `deelnemer-a` en `-b` van de run voor DKI-9 zijn op 17 december om 13:46 UTC weggehaald, hun oude toegang geeft `401`. De WordPress-toegang staat in `~/.local/state/dk801-proef/` tot Dreamkit die met DK-836 opruimt. De review van PR #15 zette nog twee proefbeelden op `wortelschot`; DK-836 dekt die.

## Terugkeer-check

## Extra van Jaap
