**Rol:** stuur

# Review-en-merge PR #26, item 29, tier flagship-review

## Stand bij vertrek

21 december 2026. De twee bevindingen uit de [onafhankelijke review](https://github.com/bolsterdigital/dreamkit-image-creator/pull/26#pullrequestreview-6442019009) zijn hersteld op [PR #26](https://github.com/bolsterdigital/dreamkit-image-creator/pull/26), nieuwe head `bbd5a45b5eff3a82984cc088cc6cbf7fa55bc3ad`. De regressies faalden op de oorspronkelijke code. De beschermde middleware ligt vast in Compose; de expliciete Raw Compose-generator wijzigt bij vrijgave precies één routerlabel. De probe eist de exacte productiechallenge voor alle routes en weigert onverwachte HTTP-redirectinhoud vóór toegang wordt gelezen. Lokaal 96/96 tests, typecheck, build en 2/2 productie-browserproeven groen. [Volledige CI](https://github.com/bolsterdigital/dreamkit-image-creator/actions/runs/50828106166) groen op de nieuwe head, inclusief 68 staging-, 6 analytics-, 2 productie- en 1 pakketproef. Staging en de host zijn ongemoeid. DKP-57 is open, DKD-46 en DKI-34 geadopteerd, nog niet geleverd.

## Opdracht

1. Review onafhankelijk op het flagship de huidige head van [PR #26](https://github.com/bolsterdigital/dreamkit-image-creator/pull/26) tegen de [bouwbrief](briefs/item-29-productiecompose.md), het [productiedraaiboek](../reference/production-app.md) op die branch en de twee eerdere bevindingen. Controleer ook de volledige diff tegen main en de Tier/CI-afspraken in README.
2. Reproduceer de twee eerdere tegenproeven met synthetische waarden. Toets de vaste previewlabel, de expliciet gegenereerde beschermde en vrijgegeven Raw Compose, de effectieve scheiding en de onmogelijkheid om de oude middlewarevariabele te gebruiken voor omschakeling. Controleer verkeerde, ontbrekende en dubbele challenge vóór toegang op ieder adres en de HTTP-redirect met JSON op juiste en afwijkende Host in beide fasen. Controleer de instructies voor voorproef, vrijgave en terugrol, inclusief het moment waarop de effectieve Coolify-definitie vóór routeractivatie wordt gelezen. Laat staging en de productiehost ongemoeid.
3. Verifieer zelf de acceptatiecriteria en de groene volledige CI op de exacte beoordeelde SHA. Leg het oordeel met SHA vast in de PR-review. Merge bij akkoord alleen die SHA en draai `merge-housekeeping`; bij bevindingen draag je gericht herstel over.
4. Controleer de wachtende briefings, laat DKI-34 bij item 5 tot werkelijk capaciteitsbewijs, behoud het doorgeefblok en overschrijf deze handoff voor het passende vervolg.

## Doorgeefblok

- **Item 5, uitvoering productie-uitrol. Wacht op: DKP-57** (`dreamkit-portal--from--dreamkit-image-creator--2026-12-21.md`, vrij bij `outcome: delivered`) en merge item 29. Stuur, tier `workhorse`. [Productiedraaiboek](../reference/production-app.md), na herhaalde capaciteitsmeting BA-164 (DKI-34 geadopteerd, preflight 67%, echte build-/runtime-/backupmeting terugmelden), beschermde voorproef met Plausible-ontvangst op de juiste site, goedgekeurde SHA, back-up/restore, geleverde DINF-13 en akkoord voor vrijgave. Stuur bij het beschermde hostmoment Infra het verzoek om DNS-publicatie, bij vrijgavesein Infra de monitoractivatie en Portal de activering; laat de betrokken eigenaren hun onderdeel uitvoeren.
- **Item 9, link in de editor. Wacht op: DKD-46** (`dreamkit-docs--from--dreamkit-image-creator--2026-12-17.md`, vrij bij `outcome: delivered`). De briefing is geadopteerd, op 21 december nog niet geleverd. Zodra Docs de pagina meldt, zie [TODO](TODO.md). Uitvoer, tier `workhorse`.

### Beheer van de host

- Lezen, deployen, stoppen en starten in Coolify kan zonder Touch-ID met de agenttoken, zie `bolster-admin/scripts/coolify/README.md`. App-UUID `9yetlddfnze4ewi8hf65yggw`. Een instelling wijzigen, zoals de SHA of een runtimevariabele, vraagt het beheertoken en Touch-ID.
- De containerlog lees je met `bolster-admin/scripts/coolify/ssh.sh`, container `9yetlddfnze4ewi8hf65yggw-app-1` en `9yetlddfnze4ewi8hf65yggw-db-1`.
- In `/data/coolify/proxy/image-creator-staging.htpasswd` staat alleen `beheer`. `deelnemer-a` en `-b` zijn op 20 december weggehaald. Beide oude toegangen gaven om 19:50 UTC `401`. DK-836 is geleverd. Het WordPress-proefaccount, de lokale toegang en de dertig proefbeelden op `wortelschot` zijn verwijderd.

## Terugkeer-check

## Extra van Jaap
