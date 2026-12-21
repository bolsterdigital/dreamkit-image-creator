**Rol:** stuur

# Uitwerksessie patchpublicatie en besloten stagingproef item 27, tier workhorse

## Stand bij vertrek

21 december 2026. [PR #21](https://github.com/bolsterdigital/dreamkit-image-creator/pull/21) onafhankelijk goedgekeurd op `f517e3212fad807b657bf0ee81ace317a82d08e6` en gemerged als `a05f171fa88ecf2d194f42210138e6722dde97cc`. Beide CI-runs groen en onafhankelijke pakketproef 3/3. De [lokale editorproef met de echte Dreamkit-huisstijl](../reports/item-27/acceptatie.md#onafhankelijke-review-en-lokale-proef-met-de-echte-huisstijl-21-december) is ook geslaagd in alle drie kaartformaten, met PNG-bewijs. Bricolage Grotesque 700 op 134 px heeft regelafstand 141 px (was 161 px). De tarball van 0.1.1 vanuit de gemergede pakketbron is byte voor byte tegen Git getoetst (15 bestanden), integriteit `sha512-B870iwkmGowBuKm6OhApvuXTyM1WNzZqfBvfyv4g6nweCLGkZAt4jAk2wXZ7Bjx/Mtdz+vMIXUH7BCpnvgXqug==`. De npm-login was verlopen (E401) en nieuwe interactieve aanmelding wachtte op Jaap. Coolify heeft twee Touch-ID-pogingen laten verlopen terwijl Jaap weg was. Staging is gezond en staat nog besloten op `3e83089`. De catalogus is alleen gelezen; back-up en probe geslaagd. Item 27 blijft open en geclaimd. Begin de volgende sessie wanneer Jaap achter de Mac zit.

## Opdracht

1. Publiceer vanuit de goedgekeurde pakketbron `dreamkit-image-editor@0.1.1` volgens [DKI-23](../reports/dki-23/acceptatie.md#publicatie-19-december-2026). Controleer eerst of de npm-login intussen gelukt is (`npm whoami`); start zo nodig `npm login --registry=https://registry.npmjs.org --auth-type=web` en laat Jaap inloggen met zijn bestaande account. Controleer tarball tegen Git en de hierboven genoemde integriteit (lokale tarball in `.scratch/review-21-publish/`). Controleer registry-integriteit en schone openbare installatie. Publiceer een briefing aan `mycel` aanvullend op MY-369 met versie, exacte SHA, integriteit, beeldbewijs en vermelding van MY-367.
2. Rol de goedgekeurde patch (`a05f171fa88ecf2d194f42210138e6722dde97cc`) op besloten staging uit volgens [het stagingdraaiboek](../reference/staging-app.md). Controleer code en `deploy/` ten opzichte van de onafhankelijke review, maak een nieuwe dump, behoud volume en bestaande runtime-instellingen. Controleer bij het wijzigen van de SHA op Touch-ID; vergelijk de Compose, `/health`, migraties, netwerk en probe. De vorige poging heeft niets gewijzigd. Toets in Beeld maken met de bestaande Dreamkit-huisstijl en synthetische titels in de tekstkaart en beide fotoformaten. De lokale proef heeft de visuele kwaliteit, werkelijke inktgrenzen en PNG-gelijkheid al bevestigd. Voor de noodzakelijke echte proef met Jaap gebruik de bestaande toetsprocedure (alleen zijn permanente Dreamkit-toekenning heeft toegang). Leg SHA, versie, PNG's en uitkomsten vast. Sluit item 27 pas wanneer de acceptatie uit de brief is geleverd.
3. Overschrijf deze handoff voor het volgende startbare werk of de wachtende vervolgstap en behoud het doorgeefblok en open punten.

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
