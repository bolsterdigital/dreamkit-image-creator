**Rol:** uitvoer

# Herstel PR #22 voor item 28, tier flagship-review

## Stand bij vertrek

21 december 2026. De [onafhankelijke review](https://github.com/bolsterdigital/dreamkit-image-creator/pull/22#pullrequestreview-6439336462) vraagt vier wijzigingen op `15867d4e5520473810fb734e290dd3df40eda156`. [PR #22](https://github.com/bolsterdigital/dreamkit-image-creator/pull/22) blijft open op `item-28-productiedatabase`, claim behouden. Beide CI-runs en de lokale verificatie met 83 tests waren groen. De tegenproeven op tijdelijke PostgreSQL 16.15-clusters staan in de review. Geen staging- of productie-uitrol.

## Opdracht

1. Werk verder op dezelfde PR-branch volgens de [bouwbrief](briefs/item-28-productiedatabase.md) en de vier reviewpunten. Houd het herstel binnen item 28. Gebruik uitsluitend synthetische gegevens en geïsoleerde proefclusters.
2. Voorkom dat wachtwoorden bij de bootstrap in serverlog of psql-uitvoer verschijnen, ook bij fouten vóór en tijdens de rolcreatie. Toets met synthetische markers bij succes, rolconflict en ontbrekende invoer, inclusief rollback.
3. Corrigeer beide pg_restore-commando’s in het databasecontract. Beproef ze letterlijk met expliciete doeldatabase. Beschrijf en toets apart hoe je de lege pre-copydump terugzet, alle vijf tabellen leeg en de rechten correct bevonden hebt en daarna opnieuw kopieert. Houd de gewone manifestcontrole voor een gevulde catalogus strikt.
4. Toets bij kopie en inspectie ook sleutel, familie en gewicht van catalogusfonts in concepten en revisies tegen het bestaande fontcontract. Bewijs weigering bij fouten en een leeg blijvend doel.
5. Werk acceptatiebewijs en PR-body bij. Herhaal de gerichte proeven, npm run verify en browser- en pakketproeven met de beperkte rol. Push naar dezelfde branch en controleer beide CI-runs. Merge niet zelf.
6. Overschrijf deze handoff voor onafhankelijke review-en-merge van de nieuwe head op klasse flagship, inclusief hercontrole van de vier bevindingen en bij akkoord merge-housekeeping. Behoud het doorgeefblok en de open punten.

## Doorgeefblok

- **Item 30, gebruiksmeting.** Uitvoer, tier `flagship-review`, [brief](briefs/item-30-gebruiksmeting.md). Bouw onafhankelijk van de daadwerkelijke productie-inrichting; trackercontract via DINF-12.
- **Item 29, productie-Compose en probe. Wacht op: DKA-111** en voltooiing van item 28. Uitvoer, tier `flagship-review`, [brief](briefs/item-29-productiecompose.md).
- **Item 5, uitvoering productie-uitrol. Wacht op: DINF-12, BA-163, DKA-111, DKP-57** en items 28/29/30. Stuur, tier `workhorse`. [Productiedraaiboek](../reference/production-app.md), na voorbereiding inclusief beschermde voorproef, goedgekeurde SHA, back-up/restore en akkoord voor vrijgave. Stuur bij het beschermde hostmoment Infra het verzoek om DNS-publicatie, bij vrijgavesein Portal de activering; laat de betrokken eigenaren hun onderdeel uitvoeren.
- **Item 9, link in de editor. Wacht op: DKD-46** (`dreamkit-docs--from--dreamkit-image-creator--2026-12-17.md`, vrij bij `outcome: delivered`). De briefing is geadopteerd, op 21 december nog niet geleverd. Zodra Docs de pagina meldt, zie [TODO](TODO.md). Uitvoer, tier `workhorse`.

### Beheer van de host

- Lezen, deployen, stoppen en starten in Coolify kan zonder Touch-ID met de agenttoken, zie `bolster-admin/scripts/coolify/README.md`. App-UUID `9yetlddfnze4ewi8hf65yggw`. Een instelling wijzigen, zoals de SHA of een runtimevariabele, vraagt het beheertoken en Touch-ID.
- De containerlog lees je met `bolster-admin/scripts/coolify/ssh.sh`, container `9yetlddfnze4ewi8hf65yggw-app-1` en `9yetlddfnze4ewi8hf65yggw-db-1`.
- In `/data/coolify/proxy/image-creator-staging.htpasswd` staat alleen `beheer`. `deelnemer-a` en `-b` zijn op 20 december weggehaald. Beide oude toegangen gaven om 19:50 UTC `401`. DK-836 is geleverd. Het WordPress-proefaccount, de lokale toegang en de dertig proefbeelden op `wortelschot` zijn verwijderd.

## Terugkeer-check

## Extra van Jaap
