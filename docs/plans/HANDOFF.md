**Rol:** stuur

# Review-en-merge PR #20, tier flagship-review

## Stand bij vertrek

20 december 2026. [PR #20](https://github.com/bolsterdigital/dreamkit-image-creator/pull/20) op `3e83089e96e6e7020cd2e292e352d136df871f18` voegt project Dreamkit toe aan het register. DKI-25 heeft main in de PR gemerged en het tekstconflict in het stagingdraaiboek opgelost. Alle bestanden buiten Markdown zijn byte voor byte gelijk aan de vorige head `8f098ffeb5a31fedb649e93d3d12eb79535a29b9`. Item 17 is geclaimd op mbp. De PR vraagt onafhankelijke flagship-review vanwege de projecttoegang. Voor de vorige head zijn verify (76 tests), 66 Chromium-proeven en de pakketproef lokaal groen. Controleer CI en review de actuele head.

Besloten staging draait [de goedgekeurde versie van PR #17](https://github.com/bolsterdigital/dreamkit-image-creator/pull/17#issuecomment-7853824808) `e4d2dd7a6ceb247879e8c703c095e7e013e7240a`. De [proef en twaalf beelden in PR #20](https://github.com/bolsterdigital/dreamkit-image-creator/blob/8f098ffeb5a31fedb649e93d3d12eb79535a29b9/docs/plans/done/item-17-huisstijl.md) horen bij die versie. Proefatelier staat op revisie 2. Herhaal de eerste vulling en publicatie niet. De eerste dump in `~/.local/state/dki-3-staging/` is van vóór revisie 2. De databasevariabele en previewkopie zijn alleen runtime, previews uit. DK-845 is geleverd: de databaseregistratie staat in het [sleutelregister van Dreamkit Infra](https://github.com/bolsterdigital/dreamkit-infra/blob/main/docs/reference/sleutels.md#postgres-dreamkit-image-creator).

## Opdracht

1. Review de actuele head van PR #20 tegen [item 17](briefs/item-17-huisstijl.md), DKA-109, Compose, de fixture, de proeven en de beelden. Controleer de scheiding van rollen en projecten en de lege start zonder CMS-bestemming. Beoordeel voor uitrol ook de wijzigingen sinds `e4d2dd7` in Dockerfile en editorpakket die al op main staan. Een 303 naar Dreamkit ID bewijst geen projecttoegang.
2. Leg het oordeel met de volledige beoordeelde SHA in de PR vast. Merge bij akkoord en groene verplichte checks alleen die SHA. Doe merge-housekeeping. Laat item 17 open tot de eerste echte huisstijl in de editor staat. Bewaar bij uiteindelijke archivering het proefverslag dat al op het doelpad staat.
3. Na goedkeuring voor uitrol, controleer dat de uit te rollen code en `deploy/` overeenkomen met de review. Maak eerst een nieuwe dump volgens [het stagingdraaiboek](../reference/staging-app.md#7-database-eerste-vulling-back-up-en-terugzetten). Rol de goedgekeurde versie op mbp uit met behoud van volume en wachtwoord. Controleer Compose, interne netwerken, twee actuele migraties, revisie 2 en de uitgebreide probe. Werk de uitrolstand bij.
4. Na de uitrol zet Jaap via de beheerschermen de huisstijl van Dreamkit erin. Geef hem dan de ingang en leg de controle in Dash vast. Pas na bevestiging in de editor sluit item 17. Brief daarna `dreamkit-docs` voor de beheerhandleiding met de stagingbeelden en [schermnamen](../reference/schermnamen.md#huisstijlbeheer). Gebruik voor het geladen logo beelden 11 en 12.
5. Overschrijf deze handoff voor het volgende startbare werk of de wachtende vervolgstap en behoud het doorgeefblok hieronder.

## Doorgeefblok

- **Item 9, link in de editor. Wacht op: DKD-46.** Zodra Docs de pagina voor redacteuren meldt, zie [TODO](TODO.md). Uitvoer, tier `workhorse`.

### Beheer van de host

- Lezen, deployen, stoppen en starten in Coolify kan zonder Touch-ID met de agenttoken, zie `bolster-admin/scripts/coolify/README.md`. App-UUID `9yetlddfnze4ewi8hf65yggw`. Een instelling wijzigen, zoals de SHA of een runtimevariabele, vraagt het beheertoken en Touch-ID.
- De containerlog lees je met `bolster-admin/scripts/coolify/ssh.sh`, container `9yetlddfnze4ewi8hf65yggw-app-1` en `9yetlddfnze4ewi8hf65yggw-db-1`.
- In `/data/coolify/proxy/image-creator-staging.htpasswd` staat alleen `beheer`. `deelnemer-a` en `-b` zijn op 20 december weggehaald. Beide oude toegangen gaven om 19:50 UTC `401`. De WordPress-toegang staat in `~/.local/state/dk801-proef/` tot Dreamkit die met DK-836 opruimt. De review van PR #15 zette nog twee proefbeelden op `wortelschot`; DK-836 dekt die.

## Terugkeer-check

## Extra van Jaap
