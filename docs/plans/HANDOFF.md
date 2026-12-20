**Rol:** uitvoer

# Bouw item 27, titelregelafstand, tier workhorse

## Stand bij vertrek

Jaap bevestigde de eerste echte Dreamkit-huisstijl op besloten staging (`3e83089`) en vond de grote titel optisch te ruim gezet. De algemene ontwerpregel voor meerregelige displaytekst staat in `ui-action-layout`, § Typografie van grote tekst. De productievoorbereiding voor item 5 is vastgelegd in het [draaiboek](../reference/production-app.md), in vier bouwbrieven en in de briefings DINF-12, BA-163, DKA-111 en DKP-57. Staging draait besloten; behoud de bestaande huisstijl en database.

## Opdracht

1. Claim [item 27](TODO.md#27-de-regels-van-een-grote-titel-staan-te-ver-uit-elkaar-workhorse) en lees de [bouwbrief](briefs/item-27-titelregelafstand.md) en `ui-action-layout`.
2. Bouw en vergelijk de werkelijke renders, bewijs de bruikbare regelafstand en de overige gevallen uit de brief. Open één workhorse-PR, met de beelden in het bewijs. Na onafhankelijke review volgt de patchpublicatie en besloten stagingproef.
3. Overschrijf deze handoff voor onafhankelijke review-en-merge en behoud het doorgeefblok en open punten.

## Doorgeefblok

- **Item 28, beperkte databaserol en projectkopie.** Uitvoer, tier `flagship-review`, [brief](briefs/item-28-productiedatabase.md).
- **Item 30, gebruiksmeting.** Uitvoer, tier `flagship-review`, [brief](briefs/item-30-gebruiksmeting.md). Bouw onafhankelijk van de daadwerkelijke productie-inrichting; trackercontract via DINF-12.
- **Item 29, productie-Compose en probe. Wacht op: DKA-111** en voltooiing van item 28. Uitvoer, tier `flagship-review`, [brief](briefs/item-29-productiecompose.md).
- **Item 5, uitvoering productie-uitrol. Wacht op: DINF-12, BA-163, DKA-111, DKP-57** en items 27/28/29/30. Stuur, tier `workhorse`. [Productiedraaiboek](../reference/production-app.md), na voorbereiding inclusief beschermde voorproef, goedgekeurde SHA, back-up/restore en akkoord voor vrijgave. Stuur bij het beschermde hostmoment Infra het verzoek om DNS-publicatie, bij vrijgavesein Portal de activering; laat de betrokken eigenaren hun onderdeel uitvoeren.
- **Item 9, link in de editor. Wacht op: DKD-46** (`dreamkit-docs--from--dreamkit-image-creator--2026-12-17.md`, vrij bij `outcome: delivered`). De briefing is geadopteerd, op 21 december nog niet geleverd. Zodra Docs de pagina meldt, zie [TODO](TODO.md). Uitvoer, tier `workhorse`.

### Beheer van de host

- Lezen, deployen, stoppen en starten in Coolify kan zonder Touch-ID met de agenttoken, zie `bolster-admin/scripts/coolify/README.md`. App-UUID `9yetlddfnze4ewi8hf65yggw`. Een instelling wijzigen, zoals de SHA of een runtimevariabele, vraagt het beheertoken en Touch-ID.
- De containerlog lees je met `bolster-admin/scripts/coolify/ssh.sh`, container `9yetlddfnze4ewi8hf65yggw-app-1` en `9yetlddfnze4ewi8hf65yggw-db-1`.
- In `/data/coolify/proxy/image-creator-staging.htpasswd` staat alleen `beheer`. `deelnemer-a` en `-b` zijn op 20 december weggehaald. Beide oude toegangen gaven om 19:50 UTC `401`. DK-836 is geleverd. Het WordPress-proefaccount, de lokale toegang en de dertig proefbeelden op `wortelschot` zijn verwijderd.

## Terugkeer-check

## Extra van Jaap
