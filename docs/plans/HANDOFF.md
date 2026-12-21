**Rol:** stuur
Wacht op: DKP-57 (dreamkit-portal--from--dreamkit-image-creator--2026-12-21.md), vrij bij outcome delivered

# Productie-uitrol item 5, tier workhorse

## Stand bij vertrek

21 december 2026. Item 29 is gemerged in [PR #26](https://github.com/bolsterdigital/dreamkit-image-creator/pull/26) op `03fa65667bd81d7b23c7f1669edced5e5a6415d1`. De [onafhankelijk goedgekeurde SHA](https://github.com/bolsterdigital/dreamkit-image-creator/pull/26#pullrequestreview-6443267784) is `bbd5a45b5eff3a82984cc088cc6cbf7fa55bc3ad`. Alleen TODO en handoff verschillen tussen beide versies. [Volledige PR-verificatie](https://github.com/bolsterdigital/dreamkit-image-creator/actions/runs/50828106166), lokale tests en de twee lokale Docker-stacks zijn groen. Staging en de productiehost zijn niet gewijzigd. DKA-111 is geleverd. Portal moet de getoetste configuratie met SHA en activerings- en herstelrecept leveren.

## Opdracht

1. Lees het leveringsbewijs van DKP-57, [item 5](TODO.md) en het [productiedraaiboek](../reference/production-app.md). Laad `livegang` en `ci-inrichting`. Controleer goedkeuring en CI van de toe te passen SHA en herhaal de capaciteitsmeting vóór de build. DKI-34 is geadopteerd met preflight 67%. Houd het bij item 5 tot echte metingen van build, runtime en eerste back-up met bytes en piek aan BA-164 zijn teruggeleverd.
2. Voer de beschermde voorproef uit volgens § 3 en 4. Controleer de effectieve beschermde Raw Compose vóór routeractivatie, eigen credentials, database, projectkopie en terugweg. Vraag Infra pas met het beschermde routerbewijs om DNS-publicatie. Verifieer alle adressen, grant, Portal-route, Plausible-ontvangst op de juiste site en beide back-updoelen met herstelproef.
3. Vereis voor vrijgave het bewijs van DINF-13, de werkelijke meldingsproeven en Jaaps akkoord volgens § 5. Pas daarna § 6 toe. Vraag na de vrijgaveprobe Infra om monitoractivatie en Portal om activering. Laat de eigenaren hun onderdeel uitvoeren. Bewijs de eerste echte download en de nachtelijke back-upcyclus. Volg bij afwijking de stop- en herstelroute.
4. Werk de briefings met bewijs bij, behoud de wachtende punten en overschrijf deze handoff voor het passende vervolg.

## Doorgeefblok

- **Item 9, link in de editor. Wacht op: DKD-46** (`dreamkit-docs--from--dreamkit-image-creator--2026-12-17.md`, vrij bij `outcome: delivered`). De briefing is geadopteerd, op 21 december nog niet geleverd. Zodra Docs de pagina meldt, zie [TODO](TODO.md). Uitvoer, tier `workhorse`.

### Beheer van de staginghost

- Lezen, deployen, stoppen en starten in Coolify kan zonder Touch-ID met de agenttoken, zie `bolster-admin/scripts/coolify/README.md`. App-UUID `9yetlddfnze4ewi8hf65yggw`. Een instelling wijzigen, zoals de SHA of een runtimevariabele, vraagt het beheertoken en Touch-ID.
- De containerlog lees je met `bolster-admin/scripts/coolify/ssh.sh`, container `9yetlddfnze4ewi8hf65yggw-app-1` en `9yetlddfnze4ewi8hf65yggw-db-1`.
- In `/data/coolify/proxy/image-creator-staging.htpasswd` staat alleen `beheer`. `deelnemer-a` en `-b` zijn op 20 december weggehaald. Beide oude toegangen gaven om 19:50 UTC `401`. DK-836 is geleverd. Het WordPress-proefaccount, de lokale toegang en de dertig proefbeelden op `wortelschot` zijn verwijderd.

## Terugkeer-check

## Extra van Jaap
