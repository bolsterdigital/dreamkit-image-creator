**Rol:** uitvoer

# Bouw item 30, geaggregeerde gebruiksmeting, tier flagship-review

## Opdracht

1. Lees de [bouwbrief](briefs/item-30-gebruiksmeting.md), het [productiedraaiboek](../reference/production-app.md) en de [TODO](TODO.md). Claim item 30 op een eigen branch. Item 28 is gemerged op `a85d2b9`. Staging en productie zijn ongewijzigd.
2. Bouw de meting onafhankelijk van de productie-inrichting. Controleer het trackercontract via DINF-12. Gebruik voor de proef synthetische gegevens en een gesimuleerde ontvanger. Laat de echte ontvangstcontrole en uitrol bij item 5.
3. Bewijs in de browser welke gegevens daadwerkelijk vertrekken, ook bij herladen, afmelden, CMS-export, geblokkeerde analytics en mislukte export. Controleer URL, referrer, payload en aantallen tegen de brief. Draai `npm run verify` en de browserproeven. Open één PR met bewijs voor onafhankelijke flagship-review.
4. Controleer de briefings en overschrijf deze handoff voor onafhankelijke review en merge van die PR met de exacte SHA en tier `flagship-review`. Behoud het doorgeefblok en de overige open punten.

## Doorgeefblok

- **Item 29, productie-Compose en probe. Wacht op: DKA-111**. Uitvoer, tier `flagship-review`, [brief](briefs/item-29-productiecompose.md).
- **Item 5, uitvoering productie-uitrol. Wacht op: DINF-12, BA-163, DKA-111, DKP-57** en items 29 en 30. Stuur, tier `workhorse`. [Productiedraaiboek](../reference/production-app.md), na voorbereiding inclusief beschermde voorproef, goedgekeurde SHA, back-up/restore en akkoord voor vrijgave. Stuur bij het beschermde hostmoment Infra het verzoek om DNS-publicatie, bij vrijgavesein Portal de activering; laat de betrokken eigenaren hun onderdeel uitvoeren.
- **Item 9, link in de editor. Wacht op: DKD-46** (`dreamkit-docs--from--dreamkit-image-creator--2026-12-17.md`, vrij bij `outcome: delivered`). De briefing is geadopteerd, op 21 december nog niet geleverd. Zodra Docs de pagina meldt, zie [TODO](TODO.md). Uitvoer, tier `workhorse`.

### Beheer van de host

- Lezen, deployen, stoppen en starten in Coolify kan zonder Touch-ID met de agenttoken, zie `bolster-admin/scripts/coolify/README.md`. App-UUID `9yetlddfnze4ewi8hf65yggw`. Een instelling wijzigen, zoals de SHA of een runtimevariabele, vraagt het beheertoken en Touch-ID.
- De containerlog lees je met `bolster-admin/scripts/coolify/ssh.sh`, container `9yetlddfnze4ewi8hf65yggw-app-1` en `9yetlddfnze4ewi8hf65yggw-db-1`.
- In `/data/coolify/proxy/image-creator-staging.htpasswd` staat alleen `beheer`. `deelnemer-a` en `-b` zijn op 20 december weggehaald. Beide oude toegangen gaven om 19:50 UTC `401`. DK-836 is geleverd. Het WordPress-proefaccount, de lokale toegang en de dertig proefbeelden op `wortelschot` zijn verwijderd.

## Terugkeer-check

## Extra van Jaap
