**Rol:** stuur

# Review-en-merge PR #18, tier workhorse

## Stand bij vertrek

DKI-23 is gebouwd in [PR #18](https://github.com/bolsterdigital/dreamkit-image-creator/pull/18), head `9b1bc48ecc1a5ccaea661b8146392d55a0ee233a`. De [acceptatie en archiefinspectie](https://github.com/bolsterdigital/dreamkit-image-creator/blob/9b1bc48ecc1a5ccaea661b8146392d55a0ee233a/docs/reports/dki-23/acceptatie.md) zijn in de PR vastgelegd. De lokale verify, 65 Chromium-app-proeven, vier exportproeven in zowel Firefox als WebKit, de schone pakketproef in alle drie browsers en de lokale containerbuild zijn groen. Staging draait nog `d47ba94`. Mycel wacht op de openbare pakketversie bij MY-367. MY-368 meldt de Vite-auditbevinding aan Mycel. DKA-108 en DKA-109 staan open, DKD-46 is geadopteerd.

## Opdracht

1. Review PR #18 onafhankelijk tegen [stap A van de bouwbrief](briefs/item-13-mycel-editor.md#a-gedeeld-pakket-dki-23-image-creator), inclusief pakketgrens, herkomst, licentie, app-adapter, brongebonden fontnamen, loskoppeling bij contextwissel, CSP, UI-gate en acceptatiebewijs. Laad `ui-action-layout`. Inspecteer head-SHA en verplichte CI-checks, draai de relevante proeven zelf en leg het oordeel met beoordeelde SHA vast in de PR. Merge bij akkoord alleen de goedgekeurde SHA en volg `merge-housekeeping`. DKI-23 blijft open totdat ook de pakketpublicatie en kennisgeving zijn geleverd.
2. Verpak `@dreamkit/image-editor@0.1.0` opnieuw vanuit de gemergede bron. Controleer scope, pakketnaam, bron, MIT-licentie en tarball-integriteit. Vraag Jaap expliciete autorisatie voor de eerste openbare npm-publicatie als die nog ontbreekt. `npm view` gaf E404 en `npm whoami` E401. De bevoegde npm-account en het schrijfrecht op scope `@dreamkit` zijn nog niet bevestigd. Volg `sleutels` als toegang moet worden geregeld. Maak de vervolgactie voor Jaap zo nodig concreet in Dash en draag de publicatie over. Publiceer pas de geïnspecteerde tarball na autorisatie. Controleer daarna `npm view @dreamkit/image-editor@0.1.0 dist.integrity` en installatie uit het openbare register. Brief Mycel met versie, integriteit en gemergede bron-SHA als aanvulling op MY-367. Sluit DKI-23 na die levering, met bewijs.
3. Overschrijf deze handoff voor het volgende startbare werk of de wachtende publicatiestap en behoud het doorgeefblok hieronder.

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
