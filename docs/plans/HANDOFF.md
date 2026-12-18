**Rol:** uitvoer

# Bouw DKI-23, gedeelde editor, tier workhorse

## Stand bij vertrek

Item 13 is afgerond met de [bouwbrief](briefs/item-13-mycel-editor.md). Mycel heeft MY-367 voor intake en wacht voor de bouw op de pakketversie. Staging draait nog `d47ba94`. DKA-108 en DKA-109 staan open, DKD-46 is geadopteerd.

## Opdracht

1. Claim DKI-23 in [TODO](TODO.md). Lees [bouwbrief stap A](briefs/item-13-mycel-editor.md#a-gedeeld-pakket-dki-23-image-creator) en de acceptatie. Bouw het zelfstandige MIT-pakket en gebruik het vanuit de bestaande app. Laad de skills `ui-action-layout` en `beeld-in-frontends`.
2. Bewijs de huidige app-route en de schone pakketconsument, inclusief beide talen en het bestaande Mycel-CSP. Maak één PR met acceptatiebewijs, UI-gate en de inspectie van het pakketarchief. De openbare pakketpublicatie en kennisgeving aan Mycel volgen na de onafhankelijke merge; controleer daarvoor de bestaande publicatieroute en autorisatie.
3. Overschrijf deze handoff voor onafhankelijke review-en-merge, tier workhorse, en behoud de wachtende punten hieronder. De reviewer draagt de pakketpublicatie en de aanvullende briefing met versie/SHA bij MY-367 aan Mycel over.

## Doorgeefblok

- **Item 17, uitrol en stagingproef. Wacht op: DKA-108.** [PR #14](https://github.com/bolsterdigital/dreamkit-image-creator/pull/14) is gemerged als `5beb0a1`. Uitvoer, tier `flagship-review`. De goedgekeurde uitrolversie voor items 17 en 18 is `e4d2dd7a6ceb247879e8c703c095e7e013e7240a` ([PR #17](https://github.com/bolsterdigital/dreamkit-image-creator/pull/17), [herreview](https://github.com/bolsterdigital/dreamkit-image-creator/pull/17#issuecomment-7853824808)). Controleer vóór uitrol de doelarchitectuur en laat sharp in het doelimage een PNG maken. Alleen Linux/arm64 is al getest. Latere appcode vraagt een eigen goedkeuring voordat zij mee uitgerold wordt.
  1. Maak het databasewachtwoord aan als 1Password-item in `Dreamkit-Infra`, zet het als runtimevariabele `IMAGE_CREATOR_DB_PASSWORD` (Build time uit) en brief `dreamkit` in dezelfde sessie (`--topic sleutelregister-image-creator-db --size S`). Zie [stagingdraaiboek § 2](../reference/staging-app.md#2-voorbereiden), stap 6 en 7.
  2. Rol de goedgekeurde SHA uit, controleer de migratielog en het interne netwerk (§ 3, stap 5) en vul de catalogus volgens [§ 7](../reference/staging-app.md#7-database-eerste-vulling-back-up-en-terugzetten). Maak meteen een eerste `pg_dump`.
  3. Doe de [stagingproef](briefs/item-17-huisstijl.md#stagingproef) met de proefaccounts van Auth (één Touch-ID) en leg haar vast in `done/item-17-huisstijl.md`. Leg ook buildversie, logobeheer, preview en beide exportformaten vast. Brief Docs pas na de echte proef. Hergebruik je `e2e/staging/run.ts` hiervoor of voor de beheerbeelden: het leest bij de start altijd `~/.local/state/dk801-proef/wortelschot-redacteur.toegang`, en dat account verdwijnt met DK-836. Maak de WordPress-site dan eerst optioneel, of vraag `dreamkit` om een nieuw account.
  4. Daarna, zodra DKA-109 het organisatie-ID geeft: project `dreamkit` in `IMAGE_CREATOR_PROJECTS` (PR, flagship-review), dan zet Jaap de huisstijl van Dreamkit erin. Dat sluit item 17. Brief daarna `dreamkit-docs` voor de helppagina van de beheerder, met [schermnamen § Huisstijlbeheer](../reference/schermnamen.md#huisstijlbeheer).
- **Item 9, link in de editor. Wacht op: DKD-46.** Zodra Docs de pagina voor redacteuren meldt, zie [TODO](TODO.md). Uitvoer, tier `workhorse`.

### Beheer van de host

- Lezen, deployen, stoppen en starten in Coolify kan zonder Touch-ID met de agenttoken, zie `bolster-admin/scripts/coolify/README.md`. App-UUID `9yetlddfnze4ewi8hf65yggw`. Een instelling wijzigen, zoals de SHA of een runtimevariabele, vraagt het beheertoken en Touch-ID.
- De containerlog lees je met `bolster-admin/scripts/coolify/ssh.sh`, container `9yetlddfnze4ewi8hf65yggw-app-1`; na item 17 ook `9yetlddfnze4ewi8hf65yggw-db-1`.
- In `/data/coolify/proxy/image-creator-staging.htpasswd` staat alleen `beheer`. `deelnemer-a` en `-b` van de run voor DKI-9 zijn op 17 december om 13:46 UTC weggehaald, hun oude toegang geeft `401`. De WordPress-toegang staat in `~/.local/state/dk801-proef/` tot Dreamkit die met DK-836 opruimt. De review van PR #15 zette nog twee proefbeelden op `wortelschot`; DK-836 dekt die.

## Terugkeer-check

Geen open punten.

## Extra van Jaap
