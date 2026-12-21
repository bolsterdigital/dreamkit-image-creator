**Rol:** uitvoer
Wacht op: DKA-111 (dreamkit-auth--from--dreamkit-image-creator--2026-12-21.md), vrij bij outcome delivered met bewijs.

# Bouw item 29, productie-Compose en probe, tier flagship-review

## Stand bij vertrek

21 december 2026. De databasegrens (item 28, `a85d2b9`) en de [gebruiksmeting](https://github.com/bolsterdigital/dreamkit-image-creator/pull/23) (item 30, `8f4d132`) zijn onafhankelijk beoordeeld en gemerged. Geen uitrol. De meting blijft standaard uit. DINF-12 (adres, Plausible en monitoring) en BA-163 (host en back-ups) zijn geleverd met bewijs; beide terugmeldingen zijn verwerkt in het productiedraaiboek. DKA-111 is nu startbaar in dreamkit-auth.

## Opdracht

1. Controleer het leveringsbewijs van DKA-111 met de exacte publieke productieclient, het project, de organisatie, de rollen en de verwijzing naar het runtimegeheim. Gebruik geen stagingwaarden. Lees de [bouwbrief](briefs/item-29-productiecompose.md), het [productiedraaiboek](../reference/production-app.md) en de [TODO](TODO.md). Claim item 29 op een eigen branch.
2. Bouw en verifieer de afzonderlijke productie-Compose en probe volgens de brief. Volg het databasecontract en neem de runtimevlag voor de gebruiksmeting op, standaard uit. Houd staging intact. De hostinrichting, werkelijke ontvangstproef en uitrol blijven bij item 5.
3. Open één PR met het bewijs per acceptatiecriterium. Laat de claim staan voor onafhankelijke flagship-review en merge van de beoordeelde SHA.
4. Controleer de briefings en wachtregels, overschrijf deze handoff met de onafhankelijke review-en-merge-opdracht en behoud alle open punten in het doorgeefblok.

## Doorgeefblok

- **Item 5, uitvoering productie-uitrol. Wacht op: DKA-111, DKP-57** en item 29. Stuur, tier `workhorse`. [Productiedraaiboek](../reference/production-app.md), na voorbereiding inclusief BA-164 (Bolster-capaciteit vóór daadwerkelijke productiebuild), beschermde voorproef met Plausible-ontvangst op de juiste site, goedgekeurde SHA, back-up/restore, geleverde DINF-13 en akkoord voor vrijgave. Stuur bij het beschermde hostmoment Infra het verzoek om DNS-publicatie, bij vrijgavesein Infra de monitoractivatie en Portal de activering; laat de betrokken eigenaren hun onderdeel uitvoeren.
- **Item 9, link in de editor. Wacht op: DKD-46** (`dreamkit-docs--from--dreamkit-image-creator--2026-12-17.md`, vrij bij `outcome: delivered`). De briefing is geadopteerd, op 21 december nog niet geleverd. Zodra Docs de pagina meldt, zie [TODO](TODO.md). Uitvoer, tier `workhorse`.

### Beheer van de host

- Lezen, deployen, stoppen en starten in Coolify kan zonder Touch-ID met de agenttoken, zie `bolster-admin/scripts/coolify/README.md`. App-UUID `9yetlddfnze4ewi8hf65yggw`. Een instelling wijzigen, zoals de SHA of een runtimevariabele, vraagt het beheertoken en Touch-ID.
- De containerlog lees je met `bolster-admin/scripts/coolify/ssh.sh`, container `9yetlddfnze4ewi8hf65yggw-app-1` en `9yetlddfnze4ewi8hf65yggw-db-1`.
- In `/data/coolify/proxy/image-creator-staging.htpasswd` staat alleen `beheer`. `deelnemer-a` en `-b` zijn op 20 december weggehaald. Beide oude toegangen gaven om 19:50 UTC `401`. DK-836 is geleverd. Het WordPress-proefaccount, de lokale toegang en de dertig proefbeelden op `wortelschot` zijn verwijderd.

## Terugkeer-check

## Extra van Jaap
