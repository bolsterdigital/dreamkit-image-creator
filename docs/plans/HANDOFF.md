**Rol:** uitvoer

# DKI-36 productieprobe 503, tier flagship-review

## Stand bij vertrek

21 december 2026. [Eerste beschermde toepassing](../reports/item-5-productievoorproef-2026-12-21.md): productieapp op de gereviewde SHA `bbd5a45b5eff3a82984cc088cc6cbf7fa55bc3ad` gebouwd, eigen DB gezond en uitsluitend echte Dreamkit-project gekopieerd. Alle elf bedoelde HTTPS-routes gaven de juiste productie-Basic-challenge. De negatieve hostprobe kreeg een generieke Traefik-503 (`no available server`), die het exacte probecontract niet accepteert. App gestopt, DB en dumps behouden, DNS NXDOMAIN. Staging en Portal onaangetast.

## Opdracht

1. Claim DKI-36 en voer de [bouwbrief](briefs/dki-36-probe-traefik-503.md) uit op een branch. Laad de relevante verificatie-afspraken en bouw de kleinst mogelijke status-/body-aanpassing met de gerichte tegenproeven.
2. Verifieer, open één PR voor onafhankelijke flagship-review. Houd de productieapp gestopt en behoud de bestaande DB.
3. Overschrijf deze handoff voor die onafhankelijke PR-review en merge. Daarna item 5 hervatten volgens het doorgeefblok, met behoud van wachtende punten.

## Doorgeefblok

- **Item 5, beschermde productievoorproef. Wacht op: DKI-36** (goedgekeurde en gemergde probe). Stuur, tier `workhorse`. Lees [bewijs en hervatting](../reports/item-5-productievoorproef-2026-12-21.md) en [productiedraaiboek](../reference/production-app.md). Controleer nieuwe probe-SHA/CI en ongewijzigde runtime-inputs van de goedgekeurde image, capaciteit, exacte effectieve Raw Compose, eigen htpasswd en DB/rollen nog intact. Hervat uitsluitend de beschermde app zonder bootstrap/kopie. Herhaal alle anonieme IP/SNI-routes en negatieve routing met de beoordeelde probe (TLS-uitzondering alleen vóór DNS voor anonieme aanvragen). Pas bij geslaagd resultaat Infra om DNS-publicatie vragen. Daarna valide TLS-probe, Auth/Portal A/B/C, intrekkingen en mailroutes, Plausible-ontvangst, beide off-host backupdoelen en restore, BA-164/DKI-34 nameting eerste backup. DINF-13 en daadwerkelijke meldingsproeven en Jaaps akkoord vóór vrijgave. Na geslaagde vrijgaveprobe afzonderlijke briefing aan Portal/Infra voor activering/monitor. Echte download en nachtelijke backup bewijzen. Zie § 3–6. Herhaal geen bootstrap of projectkopie. Bij afwijking stop productieapp en behoud database.

- **Item 9, link in de editor. Wacht op: DKD-46** (`dreamkit-docs--from--dreamkit-image-creator--2026-12-17.md`, vrij bij `outcome: delivered`). De briefing is geadopteerd, op 21 december nog niet geleverd. Zodra Docs de pagina meldt, zie [TODO](TODO.md). Uitvoer, tier `workhorse`.

### Beheer van de staginghost

- Lezen, deployen, stoppen en starten in Coolify kan zonder Touch-ID met de agenttoken, zie `bolster-admin/scripts/coolify/README.md`. App-UUID `9yetlddfnze4ewi8hf65yggw`. Een instelling wijzigen, zoals de SHA of een runtimevariabele, vraagt het beheertoken en Touch-ID.
- De containerlog lees je met `bolster-admin/scripts/coolify/ssh.sh`, container `9yetlddfnze4ewi8hf65yggw-app-1` en `9yetlddfnze4ewi8hf65yggw-db-1`.
- In `/data/coolify/proxy/image-creator-staging.htpasswd` staat alleen `beheer`. `deelnemer-a` en `-b` zijn op 20 december weggehaald. Beide oude toegangen gaven om 19:50 UTC `401`. DK-836 is geleverd. Het WordPress-proefaccount, de lokale toegang en de dertig proefbeelden op `wortelschot` zijn verwijderd.

## Terugkeer-check

## Extra van Jaap
