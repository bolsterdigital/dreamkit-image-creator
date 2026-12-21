**Rol:** stuur

# Review-en-merge PR #22, tier flagship-review

## Stand bij vertrek

21 december 2026. Item 28 is gebouwd in [PR #22](https://github.com/bolsterdigital/dreamkit-image-creator/pull/22), head `15867d4e5520473810fb734e290dd3df40eda156`. Claimbord houdt item 28 vast. Lokale `npm run verify` (83 tests), de 67 browserproeven met beperkte runtimeverbinding, de pakketproef en Docker-image zijn groen. Een echte synthetische stagingdump is naar een aparte productieproef gekopieerd en een productiedump is in een afzonderlijke cluster hersteld met identieke vijf manifesthashes. Alle tijdelijke proefresources zijn opgeruimd. De daadwerkelijke staging- en productieomgeving zijn ongemoeid. Beide CI-runs zijn groen op de PR-head, [push](https://github.com/bolsterdigital/dreamkit-image-creator/actions/runs/50788601694) en [PR](https://github.com/bolsterdigital/dreamkit-image-creator/actions/runs/50788675940). Zie [bouwbrief](briefs/item-28-productiedatabase.md), [acceptatiebewijs op de PR-branch](https://github.com/bolsterdigital/dreamkit-image-creator/blob/15867d4e5520473810fb734e290dd3df40eda156/docs/reports/item-28/acceptatie.md) en productiedatabasecontract in de PR.

## Opdracht

1. Review onafhankelijk op klasse flagship, volgens `werkwijze`. Check de actuele PR-head en alle acceptatiecriteria uit item 28. Beoordeel met name de bootstrap- en schemarechten, de transacties bij een gedeeltelijke migratie/kopie, onverwachte projecten en verwijzingen, herstelprocedure en bestaande stagingcompatibiliteit. Draai gerichte tegenproeven op synthetische databases en controleer CI. Het bewijs in de PR is op bovengenoemde SHA afgelegd.
2. Registreer het reviewoordeel en de werkelijk beoordeelde SHA in de PR. Merge bij akkoord alleen die SHA met groene verplichte checks. Bij bevindingen laat de PR open en geef de gerichte herstelopdracht door. Geen productie- of staginguitrol voor item 28.
3. Doe bij merge `merge-housekeeping`: rond item 28 af in TODO, done-register, briefarchief, drift-log en claimbord. Behoud de twee resterende voorbereidingsbrieven en de uitrolafhankelijkheden. Item 30 kan vervolgens onafhankelijk worden gebouwd.
4. Overschrijf deze handoff voor het eerstvolgende startbare werk, behoud het doorgeefblok en open punten. Gebruik de tier en sessieklasse van het nieuwe werk.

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
