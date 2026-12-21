**Rol:** stuur

# Review-en-merge PR #22, tier flagship-review

## Stand bij vertrek

21 december 2026. [PR #22](https://github.com/bolsterdigital/dreamkit-image-creator/pull/22) op `item-28-productiedatabase`, head `02366ba3f948c4dce15d380d09251d45f82ecc5e`. Claim item 28 behouden. De vier bevindingen van de [onafhankelijke review](https://github.com/bolsterdigital/dreamkit-image-creator/pull/22#pullrequestreview-6439336462) op `15867d4` zijn opgelost. Het [herstelbewijs](../reports/item-28/acceptatie.md#herstel-na-de-onafhankelijke-review-van-pr-22) omvat 84 tests, 67 Chromium-browserproeven, een pakketproef met gelijke PNG-bytes en pixels, de herbouwde runtime-image en herhaalde databaseproeven op geïsoleerde PostgreSQL 16.15-clusters. Beide CI-runs op deze SHA zijn groen ([push](https://github.com/bolsterdigital/dreamkit-image-creator/actions/runs/50793080684), [pull_request](https://github.com/bolsterdigital/dreamkit-image-creator/actions/runs/50793084020)). Staging en productie kregen geen uitrol.

## Opdracht

1. Review onafhankelijk op klasse flagship, tegen de [bouwbrief](briefs/item-28-productiedatabase.md), de eerdere vier reviewbevindingen en het volledige actuele PR-diff. Controleer dat de huidige head overeenkomt met de hierboven genoemde SHA en beoordeel de feitelijke schema-, project- en privilegegrenzen. Werk uitsluitend met synthetische gegevens en geïsoleerde proefclusters.
2. Herhaal de gerichte tegenproeven op de vier bevindingen. Bootstrap met unieke wachtwoordmarkers bij succes, rolconflict en ontbrekende invoer (inclusief rollback en psql-/serverlogging). Beproef de letterlijke staging- en productierestorecommando’s en de lege pre-copyrestore uit het [databasecontract](../reference/production-database.md), inclusief nul rijen, migratieregister, rechten en herkopie met hetzelfde volledige manifest. Bevestig dat `--verify` een lege catalogus weigert. Controleer sleutel, letterlijke familie (inclusief witruimte) en gewicht van catalogusfonts in concepten en revisies, weigering bij kopie en inspectie en het lege blijvende doel. Beoordeel de regressietests en de bijgewerkte acceptatie.
3. Controleer de algemene verificatie en twee groene CI-runs op de te beoordelen SHA. Leg het reviewoordeel en de beoordeelde SHA vast in de PR. Bij akkoord merge uitsluitend die SHA en voer de skill `merge-housekeeping` uit, inclusief het sluiten van item 28 en vrijgeven van de claim. Bij een bevinding die herstel vereist blijft de PR open en noteer je de concrete herstelopdracht.
4. Check de briefings, overschrijf deze handoff voor het startbare vervolg (bij akkoord item 30, tier `flagship-review`, uitvoer op klasse workhorse). Behoud het doorgeefblok en de overige open punten volgens `werkwijze`. Bij een rode review gaat de herstelopdracht voor.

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
