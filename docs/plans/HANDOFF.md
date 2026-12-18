**Rol:** uitvoer

# Herstel PR #17, tier flagship-review

## Stand bij vertrek

18 december 2026. De [onafhankelijke review](https://github.com/bolsterdigital/dreamkit-image-creator/pull/17#pullrequestreview-6417330403) van `3ca4daa48a58fd02fcd711428bc6599a5e557b5c` vraagt wijzigingen. Beide verify-runs groen, geen akkoord. Staging ongewijzigd. DKA-108 en DKA-109 staan open, DKD-46 is geadopteerd.

## Opdracht

1. Werk op de bestaande branch `item-18-fotolayout` van [PR #17](https://github.com/bolsterdigital/dreamkit-image-creator/pull/17). Lees de [brief](briefs/item-18-fotolayout.md) en de review. Reproduceer met één transparante bron en twee uitsneden op hetzelfde canvas. Wis het hele kader vóór iedere fototekening. Vergelijk preview en gedecodeerde PNG met een verse render van de laatste uitsnede.
2. Vul de testgevallen en het smalle bewijs uit de review aan. Draai verify en de browserproeven volgens de brief. Werk de PR-body bij met de resultaten. Geen merge of uitrol.
3. Overschrijf deze handoff voor onafhankelijke review-en-merge van de nieuwe head, tier flagship-review. Behoud het doorgeefblok. Na akkoord de goedgekeurde app-SHA vastleggen voor item 17/18, de doelarchitectuur en sharp vóór uitrol controleren en Docs pas na de echte stagingproef briefen.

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
