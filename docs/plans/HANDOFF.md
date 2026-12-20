**Rol:** stuur

# Productie voorbereiden voor item 5, tier workhorse

## Stand bij vertrek

Item 17 is afgerond. [DKI-26](done/item-17-huisstijl.md#eerste-echte-huisstijl-op-21-december-2026) is geslaagd op besloten staging. DKD-48 levert de beheerbeelden aan Dreamkit Docs voor DKD-40. Staging draait `3e83089` met de gepubliceerde huisstijl van Dreamkit. Behoud de database en herhaal de eerste vulling niet.

## Opdracht

1. Lees [item 5](TODO.md), het [integratieoverzicht](../reference/integrations.md#uitrolvolgorde), het [stagingdraaiboek](../reference/staging-app.md) en de skill livegang.
2. Werk de productievoorbereiding uit in een draaiboek en afgebakende bouwbrieven. Leg afhankelijkheden bij de eigenaren en splits wijzigingen aan toegang, credentials of datagrenzen af voor onafhankelijke flagship-review. Houd de besloten omgeving intact.
3. Overschrijf deze handoff voor het volgende startbare werk en behoud open punten.

## Doorgeefblok

- **Item 9, link in de editor. Wacht op: DKD-46** (`dreamkit-docs--from--dreamkit-image-creator--2026-12-17.md`, vrij bij `outcome: delivered`). De briefing is geadopteerd. Zodra Docs de pagina voor redacteuren meldt, zie [TODO](TODO.md). Uitvoer, tier `workhorse`.

### Beheer van de host

- Lezen, deployen, stoppen en starten in Coolify kan zonder Touch-ID met de agenttoken, zie `bolster-admin/scripts/coolify/README.md`. App-UUID `9yetlddfnze4ewi8hf65yggw`. Een instelling wijzigen, zoals de SHA of een runtimevariabele, vraagt het beheertoken en Touch-ID.
- De containerlog lees je met `bolster-admin/scripts/coolify/ssh.sh`, container `9yetlddfnze4ewi8hf65yggw-app-1` en `9yetlddfnze4ewi8hf65yggw-db-1`.
- In `/data/coolify/proxy/image-creator-staging.htpasswd` staat alleen `beheer`. `deelnemer-a` en `-b` zijn op 20 december weggehaald. Beide oude toegangen gaven om 19:50 UTC `401`. DK-836 is geleverd. Het WordPress-proefaccount, de lokale toegang en de dertig proefbeelden op `wortelschot` zijn verwijderd.

## Terugkeer-check

## Extra van Jaap
