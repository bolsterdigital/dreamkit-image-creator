**Rol:** stuur

# Bouwbrief fotolayout (item 18), tier workhorse

Werk item 18 uit tot een interne bouwbrief. Item 17 is gemerged; de uitrol en stagingproef wachten op DKA-108. De volgorde die Jaap op 17 december koos laat de fotolayout nu toe.

## Stand bij vertrek

18 december 2026. [PR #16](https://github.com/bolsterdigital/dreamkit-image-creator/pull/16) is onafhankelijk goedgekeurd en gemerged als `c839abb8d2750beb522a86e1f6f6454d4c9388af`. Verify 71/71, browserproeven 54/54, vier publiceerproeven driemaal herhaald (12/12). Item 21 is gesloten, claim vrij. Staging draait `d47ba94`; item 17 blijft geclaimd voor uitrol en stagingproef. DKA-108, DKA-109 en DKD-46 zijn nog open. Geen open PR.

## Opdracht

1. Lees [item 18 in TODO](TODO.md#18-een-redacteur-kan-alleen-tekst-op-een-kleurvlak-maken-workhorse), het [productplan](https://dash-links.jaapstronks.nl/open/document/dreamkit-image-creation-kit), [huisstijlcontract](../reference/brand-profile.md) en keuze 2 over het logo in [item 17](briefs/item-17-huisstijl.md). Bekijk eerst welke beelden drie organisaties de afgelopen maand maakten. Gebruik de uitkomst om te kiezen welke fotolayout de eerste versie krijgt.
2. Laad `ui-action-layout` en `beeld-in-frontends`. Beschrijf de fotolayout, keuze van lokale foto, uitsnede, melding bij te kleine foto, plaatsing van het logo, tekstcontrast en PNG-export via dezelfde renderer als het voorbeeld. Leg de grenzen van het huisstijlcontract en de opslag van het logo vast. Neem de UI-gate en toetsbare browserproeven op, ook bij 320 CSS px en 200% tekst. Houd een latere integratie in Mycel (item 13) mogelijk.
3. Schrijf `docs/plans/briefs/item-18-fotolayout.md`, werk item 18 bij met de verwijzing en de klaar-als. Bepaal de tier van de uitvoer op basis van de gekozen contracten. Leg eventuele keuzes die Jaap moet maken in Dash voor volgens `dash-documenten`. De bouwbrief zelf is voor de uitvoerende sessie.
4. Overschrijf deze handoff inclusief het doorgeefblok. Als DKA-108 dan geleverd is, geef item 17 voor uitrol en stagingproef voorrang; anders de startbare uitvoer van item 18 (of een concrete vraag aan Jaap als de keuze die tegenhoudt).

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
