**Rol:** uitvoer

# Bouw item 28, productiedatabase, tier flagship-review

## Stand bij vertrek

21 december 2026. Item 27 is afgerond. [PR #21](https://github.com/bolsterdigital/dreamkit-image-creator/pull/21) gemerged als `a05f171fa88ecf2d194f42210138e6722dde97cc`, de exacte SHA draait gezond op besloten staging. De echte Dreamkit-proef en de openbare npm-publicatie 0.1.1 zijn geslaagd; [acceptatiebewijs](../reports/item-27/acceptatie.md). Mycel heeft MY-370 naast MY-369 en MY-367. Het claimbord is vrij.

## Opdracht

1. Lees de [bouwbrief van item 28](briefs/item-28-productiedatabase.md), [productiedraaiboek](../reference/production-app.md) en [TODO](TODO.md). Claim item 28 op het claimbord vóór uitvoering en bouw op een feature-branch.
2. Splits migratie- en runtime-rechten en bouw de offline projectkopieprocedure volgens de brief. Beproef alle acceptatiecriteria op synthetische databases, inclusief upgrade, foutpaden, projectgrenzen en bestaande tests. De echte overdracht van staging naar productie vindt plaats in item 5.
3. Open één PR, tier `flagship-review`, met bewijs per acceptatiecriterium. De onafhankelijke review en merge vragen klasse flagship.
4. Overschrijf deze handoff voor die onafhankelijke review-en-merge en behoud het doorgeefblok en open punten.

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
