**Rol:** stuur

# Review-en-merge PR #26, tier flagship-review

## Stand bij vertrek

21 december 2026. [PR #26](https://github.com/bolsterdigital/dreamkit-image-creator/pull/26) voor item 29 heeft head `b7db74c063f5516686fdae440029f80e07556e36`, branch `item-29-productiecompose`. DKA-111 geleverd. De terugmeldingen DKI-32 en DKI-33 zijn met bewijs gesloten en de preflight DKI-34 is geadopteerd op item 5. Productie-Compose en probe zijn lokaal geverifieerd, inclusief beide daadwerkelijke Compose-stacks tegelijk (vier healthy containers, afzonderlijke netwerken/volumes/clients, SHA exact), 92/92 tests, twee productie-originbrowserproeven, 68 stagingbrowserproeven en zes analyticsproeven. Geen hostwijziging of uitrol.

## Opdracht

1. Review onafhankelijk op het flagship de huidige head van PR #26. Lees de [bouwbrief](briefs/item-29-productiecompose.md), het [productiedraaiboek](../reference/production-app.md), het [databasecontract](../reference/production-database.md), de PR-body en het leveringsbewijs van DKA-111. Controleer expliciet productie- versus stagingregistratie, fail-closed proxyfase, scheiding van netwerken/volumes en bootstrap-/runtime-/migratorgeheimen (ook buildtime en previews), kapotte/lege waarden en de eerste-startvolgorde. Inspecteer de probe op alle acceptatiecriteria, inclusief negatieve routing, data/POST, versie en OIDC-redirect zonder querylogging.
2. Verifieer `npm run verify`, de nieuwe productie-originbrowserproef (`E2E_DB_RUNTIME=1 E2E_PRODUCTION=1 npx playwright test`) en de bestaande staging/analyticsbewijzen. Herhaal zo nodig de lokale Compose-proef met afzonderlijke synthetische waarden. Beoordeel de CI-uitbreiding met de skill `ci-inrichting` en lees de groene verplichte repo-checks voor de huidige PR-head terug. Controleer dat staging-Compose en stagingprobe identiek zijn aan main. Geen productie- of staginguitrol.
3. Leg het reviewoordeel met de beoordeelde SHA in de PR vast. Bij akkoord en groene checks merge uitsluitend de beoordeelde SHA en doe `merge-housekeeping`: sluit item 29, claim vrij, productie nog bij item 5, briefings checken. Bij bevindingen geef een herstelhandoff voor dezelfde PR.
4. Check het doorgeefblok en overschrijf deze handoff met de eerstvolgende startbare opdracht, behoud alle wachtende punten. Indien DKP-57 geleverd is en item 29 gemerged, wordt item 5 de volgende productie-uitvoeringssessie (workhorse, `livegang`). Item 9 blijft afhankelijk van DKD-46. Laat DKI-34 (capaciteitsmeting) open voor de daadwerkelijke productiebuild en eerste backup.

## Doorgeefblok

- **Item 5, uitvoering productie-uitrol. Wacht op: DKP-57** en merge item 29. Stuur, tier `workhorse`. [Productiedraaiboek](../reference/production-app.md), na herhaalde capaciteitsmeting BA-164 (DKI-34 geadopteerd, preflight 67%, echte build-/runtime-/backupmeting terugmelden), beschermde voorproef met Plausible-ontvangst op de juiste site, goedgekeurde SHA, back-up/restore, geleverde DINF-13 en akkoord voor vrijgave. Stuur bij het beschermde hostmoment Infra het verzoek om DNS-publicatie, bij vrijgavesein Infra de monitoractivatie en Portal de activering; laat de betrokken eigenaren hun onderdeel uitvoeren.
- **Item 9, link in de editor. Wacht op: DKD-46** (`dreamkit-docs--from--dreamkit-image-creator--2026-12-17.md`, vrij bij `outcome: delivered`). De briefing is geadopteerd, op 21 december nog niet geleverd. Zodra Docs de pagina meldt, zie [TODO](TODO.md). Uitvoer, tier `workhorse`.

### Beheer van de host

- Lezen, deployen, stoppen en starten in Coolify kan zonder Touch-ID met de agenttoken, zie `bolster-admin/scripts/coolify/README.md`. App-UUID `9yetlddfnze4ewi8hf65yggw`. Een instelling wijzigen, zoals de SHA of een runtimevariabele, vraagt het beheertoken en Touch-ID.
- De containerlog lees je met `bolster-admin/scripts/coolify/ssh.sh`, container `9yetlddfnze4ewi8hf65yggw-app-1` en `9yetlddfnze4ewi8hf65yggw-db-1`.
- In `/data/coolify/proxy/image-creator-staging.htpasswd` staat alleen `beheer`. `deelnemer-a` en `-b` zijn op 20 december weggehaald. Beide oude toegangen gaven om 19:50 UTC `401`. DK-836 is geleverd. Het WordPress-proefaccount, de lokale toegang en de dertig proefbeelden op `wortelschot` zijn verwijderd.

## Terugkeer-check

## Extra van Jaap
