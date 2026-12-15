**Rol:** uitvoer

# DKI-5 Voorbereiding besloten staginghost [workhorse]

## Stand bij vertrek

[PR #3](https://github.com/bolsterdigital/dreamkit-image-creator/pull/3) is na onafhankelijke review van 736c09f met twee groene checks gemerged als 952a268. Op 15 december gaven A en AAAA NXDOMAIN en bevatte de lijst van 20 Bolster Coolify-apps geen beeldmaker. DKI-5 kan parallel aan DKP-49 starten.

## Opdracht

1. Claim het voorbereidingsdeel van DKI-5. Lees het [routecontract](../reference/staging-auth-routes.md) en controleer de actuele DNS- en Coolify-situatie en de beschikbare beheerroute.
2. Lever in één PR een uitvoerbaar draaiboek en een controle zonder clientgeheim voor DNS, TLS, weigering zonder proxytoegang op alle afgesproken routes en bereikbaarheid van de tijdelijke listener voor deelnemers. Leg opruiming, terugweg en resterende live controles vóór registratie vast. Houd wijzigingen aan de toegangsgrens, credentials en Auth-listener in een aparte briefing met onafhankelijke flagship-review. Geen publieke vrijgave.
3. Draag de exacte PR-SHA over voor onafhankelijke review. Overschrijf deze handoff en behoud de open afhankelijkheden.

## Doorgeefblok

Wacht op: DKP-49 (dreamkit-portal--from--dreamkit-image-creator--2026-12-15--3.md) voor sluiting DKI-6. DKA-87 heeft al een tussenbericht. Vergelijk het Portal-bewijs met pilot-atelier zonder site of CMS en pilot-collectie via Directus. Herstel afwijkingen eerst. Voeg de bevestiging met [contractlink](https://github.com/bolsterdigital/dreamkit-image-creator/blob/952a2681f4a6d9f7a9258113ffd404c915dbf53d/docs/reference/staging-auth-routes.md) toe bij DKA-87 en sluit DKI-6 met evidence en outcome delivered. Auth registreert pas na hostcontrole en onafhankelijke flagship-review van de specificatie.

Wacht op: DKA-87 voor DKI-3.

DKP-47 is geleverd en gemerged. DKI-3 wacht op DKA-87 (`dreamkit-auth--from--dreamkit-image-creator--2026-12-15.md`), vrij bij outcome delivered. Lees daarna de twee bewijsstukken en de [bouwbrief](briefs/dki-3-projecttoegang.md). Claim DKI-3, bouw één PR met tier `flagship-review` en stem de gezamenlijke stagingproef af zodra DKP-48 is geleverd. Leg de proefuitkomsten en eventuele resterende stagingstappen vast in de PR. Draag de exacte SHA over voor onafhankelijke flagship-review.

## Terugkeer-check

## Extra van Jaap
