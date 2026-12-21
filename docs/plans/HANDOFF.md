**Rol:** stuur

# Review-en-merge PR #21, tier workhorse

## Stand bij vertrek

21 december 2026. [PR #21](https://github.com/bolsterdigital/dreamkit-image-creator/pull/21) op `f517e3212fad807b657bf0ee81ace317a82d08e6` levert item 27 en bevat 25 PNG's met [vergelijkingen en metingen](https://github.com/bolsterdigital/dreamkit-image-creator/blob/f517e3212fad807b657bf0ee81ace317a82d08e6/docs/reports/item-27/acceptatie.md). Bricolage Grotesque 800 op 134 px heeft regelafstand 142 px (was 161 px), afhankelijk van fontmetrics en werkelijke inktgrenzen. Lokaal geslaagd: verify (76/76), alle Chromium-proeven (67/67), pakketproef 0.1.1 in Chromium, Firefox en WebKit (3/3). Staging draait besloten op `3e83089` en bevat de door Jaap bevestigde Dreamkit-huisstijl. De openbare pakketversie is 0.1.0; 0.1.1 is voorbereid in de PR.

## Opdracht

1. Review de actuele PR-head onafhankelijk tegen de [bouwbrief van item 27](briefs/item-27-titelregelafstand.md) en `ui-action-layout` (typografie van grote tekst). Bekijk de PNG's op werkelijke grootte en controleer de meet- en tekenlogica, letterextremen, éénregelige en lange titels, bijschrift, beide fotoformaten en logo. Controleer CI en pakketproef. Leg het oordeel met de volledige beoordeelde SHA vast in de PR. Merge bij akkoord uitsluitend die SHA met groene verplichte checks. Doe `merge-housekeeping`; item 27 blijft open tot publicatie en stagingproef zijn geleverd.
2. Publiceer vanuit de goedgekeurde pakketbron `dreamkit-image-editor@0.1.1` volgens [DKI-23](../reports/dki-23/acceptatie.md#publicatie-19-december-2026), inclusief controle van archief tegen Git, registry-integriteit en schone openbare installatie. Verwachte integriteit uit de lokale proef staat in het PR-bewijs. Gebruik de bestaande npm-account. Publiceer een briefing aan `mycel` als aanvulling op MY-369 met de exacte nieuwe versie, SHA, integriteit en het beeldbewijs; noem MY-367. Volg het cross-repo-protocol.
3. Rol de goedgekeurde patch op besloten staging uit volgens [het stagingdraaiboek](../reference/staging-app.md). Controleer de code en `deploy/` ten opzichte van de review, maak een nieuwe dump, behoud volume en bestaande runtime-instellingen, controleer `/health`, migraties, netwerk en probe. Toets in Beeld maken met de bestaande Dreamkit-huisstijl en synthetische titels in de tekstkaart en beide fotoformaten. Controleer de echte PNG op 100%, gelijkheid met preview, titel/bijschrift en de bestaande huisstijl zonder cataloguswijziging. Leg SHA, versie, PNG's en uitkomsten vast. Voor een noodzakelijke echte proef met Jaap gebruik de bestaande toetsprocedure. Sluit item 27 pas wanneer de acceptatie uit de brief is geleverd.
4. Overschrijf deze handoff voor het volgende startbare werk of de wachtende vervolgstap en behoud het doorgeefblok en open punten.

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
