**Rol:** uitvoer

# Uitvoer item 17, uitrol en stagingproef, tier flagship-review

## Stand bij vertrek

[PR #14](https://github.com/bolsterdigital/dreamkit-image-creator/pull/14) is gemerged als `5beb0a1`. De goedgekeurde uitrolversie voor items 17 en 18 is `e4d2dd7a6ceb247879e8c703c095e7e013e7240a` ([PR #17](https://github.com/bolsterdigital/dreamkit-image-creator/pull/17), [herreview](https://github.com/bolsterdigital/dreamkit-image-creator/pull/17#issuecomment-7853824808)). Op 20 december is het image van die SHA op de staginghost gebouwd. Sharp heeft in dat image op Linux/amd64 zonder netwerk en met alleen-lezen bestandssysteem een PNG van 24 × 16 pixels gemaakt (110 bytes, PNG-signatuur gecontroleerd). DKA-108 en DKA-109 zijn op 19 december geleverd. Latere appcode vraagt een eigen goedkeuring voordat zij mee uitgerold wordt.

De bestaande stagingversie `d47ba94` is op 20 december opnieuw groen bevonden met de probe. Coolify heeft geen databasevariabele, de host geen databasevolume voor deze app. De inventarisatie van de kluis stopte vóór enige wijziging door een verlopen Touch ID-prompt. Hervat op de Mac met Jaap erbij.

Lokaal zijn op de goedgekeurde SHA 75 tests en 31 Chromium-proeven voor huisstijl en foto geslaagd. De extra oefenrun met gesimuleerde Dreamkit ID en verse database bevestigde publicatie van revisie 2 met logo, de kleur na herladen door een andere redacteur, 403/404 bij het andere project, 403 na intrekken van alleen de beheerrol en twee PNG's die byte voor byte overeenkwamen met de preview. Dit is nog geen stagingbewijs.

## Opdracht

1. Controleer de kluis en de actuele Coolify-instellingen. Maak het databasewachtwoord als het nog ontbreekt aan in `Dreamkit-Infra`, zet `IMAGE_CREATOR_DB_PASSWORD` alleen voor runtime en brief `dreamkit` in dezelfde sessie (`--topic sleutelregister-image-creator-db --size S`). Zie [stagingdraaiboek § 2](../reference/staging-app.md#2-voorbereiden). Op mbp staat in `.scratch/stage17/setup.sh` een voorbereid script voor deze stap inclusief het instellen van de SHA. Lees het vóór gebruik. De schrijfstappen zijn nog niet uitgevoerd.
2. Controleer dat `deploy/` op origin/main nog gelijk is aan de goedgekeurde SHA. Regel voor de proef twee tijdelijke Basic Auth-accounts volgens § 2. Rol alleen die SHA uit, controleer beide migraties (001_brand_catalogue en 002_brand_logos), het interne netwerk en de probe per deelnemer. Vul de catalogus volgens [§ 7](../reference/staging-app.md#7-database-eerste-vulling-back-up-en-terugzetten) en maak meteen een eerste `pg_dump`.
3. Doe de [stagingproef](briefs/item-17-huisstijl.md#stagingproef) en leg versie, UTC, uitkomsten en beheerbeelden vast bij `done/item-17-huisstijl.md`. Gebruik op mbp na controle de lokale proef uit `.scratch/stage17/` (oefenen met `bash .scratch/stage17/oefen.sh`). Deze heeft geen CMS-account nodig. Begin met `../dreamkit-auth/scripts/image-creator-proefaccounts.py run --brand-admin a -- node .scratch/stage17/proef.ts`. B heeft alleen Proefcollectie. Draai daarom na bevestigde opruiming ook `../dreamkit-auth/scripts/image-creator-proefaccounts.py run -- node .scratch/stage17/proef.ts --reader` voor een nieuwe redacteur van Proefatelier. Controleer de opruiming, verwijder beide tijdelijke proxyaccounts, herlaad de middleware en bewijs 401 met de oude toegang. Controleer de beelden op accountgegevens. Deel alleen stagingbewijs.
4. Voeg pas na de proef project `dreamkit` toe in `IMAGE_CREATOR_PROJECTS` en de registerfixture (PR met onafhankelijke flagship-review). DKA-109 levert organisatie `2026121900000000109`, rollen `image-creator:dreamkit` en `image-creator-brand:dreamkit` op hetzelfde ZITADEL-project. Na review en uitrol zet Jaap de huisstijl van Dreamkit erin. Dat sluit item 17. Brief daarna `dreamkit-docs` voor de beheerhandleiding met de beelden en [schermnamen](../reference/schermnamen.md#huisstijlbeheer).
5. Overschrijf deze handoff voor het volgende startbare werk of de wachtende vervolgstap en behoud het doorgeefblok hieronder.

## Doorgeefblok

- **Item 9, link in de editor. Wacht op: DKD-46.** Zodra Docs de pagina voor redacteuren meldt, zie [TODO](TODO.md). Uitvoer, tier `workhorse`.

### Beheer van de host

- Lezen, deployen, stoppen en starten in Coolify kan zonder Touch-ID met de agenttoken, zie `bolster-admin/scripts/coolify/README.md`. App-UUID `9yetlddfnze4ewi8hf65yggw`. Een instelling wijzigen, zoals de SHA of een runtimevariabele, vraagt het beheertoken en Touch-ID.
- De containerlog lees je met `bolster-admin/scripts/coolify/ssh.sh`, container `9yetlddfnze4ewi8hf65yggw-app-1`; na item 17 ook `9yetlddfnze4ewi8hf65yggw-db-1`.
- In `/data/coolify/proxy/image-creator-staging.htpasswd` staat alleen `beheer`. `deelnemer-a` en `-b` van de run voor DKI-9 zijn op 17 december om 13:46 UTC weggehaald, hun oude toegang geeft `401`. De WordPress-toegang staat in `~/.local/state/dk801-proef/` tot Dreamkit die met DK-836 opruimt. De review van PR #15 zette nog twee proefbeelden op `wortelschot`; DK-836 dekt die.

## Terugkeer-check

## Extra van Jaap
