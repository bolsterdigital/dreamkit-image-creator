**Rol:** stuur

# Review-en-merge PR #27, tier flagship-review

## Stand bij vertrek

21 december 2026. [PR #27](https://github.com/bolsterdigital/dreamkit-image-creator/pull/27) op `148e86da5acf4d2845b75b4b92c848e8870ac837` herkent exact de generieke Traefik-503-tekst. `node --test tests/production.test.ts` (8/8) en `npm run verify` (97/97, format/check/build) groen. Zie [DKI-36](briefs/dki-36-probe-traefik-503.md) en [eerste productietoepassing](../reports/item-5-productievoorproef-2026-12-21.md). App gestopt, DB gezond, Coolify `degraded:unhealthy` zolang de appcontainer bewust gestopt is, DNS NXDOMAIN. DKI-35 geleverd en geregistreerd, capaciteitsbewijs BA-174 bij Bolster.

## Opdracht

1. Review PR #27 onafhankelijk op de actuele head-SHA tegen de brief. Laad `ci-inrichting` en `werkwijze` en controleer de werkelijke 503-routerweigering, dat `refusedRouting` alleen de exacte gemeten tekst bij 503 accepteert, plus tegenproeven op appheaders, vervuilde inhoud, verkeerde realm en HTTP-redirect. Controleer expliciet dat de goedgekeurde productie-image `bbd5a45b5eff3a82984cc088cc6cbf7fa55bc3ad` en Compose herbruikbaar zijn met de nieuwe probe (diff en feitelijke runtime-buildinputs). Controleer verplichte CI op exacte head.
2. Leg het reviewoordeel en de beoordeelde SHA vast in de PR; bij akkoord en groen controlebewijs merge uitsluitend die SHA. Doe merge-housekeeping. Laat de app nog gestopt en behoud de bestaande DB.
3. Sluit DKI-36 bij acceptatie en maak item 5 weer de concrete handoff volgens het doorgeefblok, inclusief BA-174, DKI-34 en DINF-13. Overschrijf deze handoff voor het passende vervolg.

## Doorgeefblok

- **Item 5, beschermde productievoorproef. Wacht op: PR #27** (goedgekeurde en gemergde probe). Stuur, tier `workhorse`. Lees [bewijs en hervatting](../reports/item-5-productievoorproef-2026-12-21.md) en [productiedraaiboek](../reference/production-app.md). Controleer nieuwe probe-SHA/CI en ongewijzigde runtime-inputs van de goedgekeurde image, capaciteit, exacte effectieve Raw Compose, eigen htpasswd en DB/rollen nog intact. Hervat uitsluitend de beschermde app zonder bootstrap/kopie. Herhaal alle anonieme IP/SNI-routes en negatieve routing met de beoordeelde probe (TLS-uitzondering alleen vóór DNS voor anonieme aanvragen). Op de beheer-Mac staat de bij de eerste proef gebruikte wrapper in `.scratch/item-5-pre-dns.ts`: importeert `probe` uit de werkboom, stuurt alleen anoniem en stopt op het moment dat de probe om toegang zou vragen. Controleer de code en import vóór hergebruik. Pas bij geslaagd resultaat Infra om DNS-publicatie vragen. Daarna valide TLS-probe, Auth/Portal A/B/C, intrekkingen en mailroutes, Plausible-ontvangst, beide off-host backupdoelen en restore, BA-164/DKI-34 nameting eerste backup. BA-174 vraagt Bolster reeds om de nakomende backupmeting en meldingsproeven. DINF-13 en daadwerkelijke meldingsproeven en Jaaps akkoord vóór vrijgave. Na geslaagde vrijgaveprobe afzonderlijke briefing aan Portal/Infra voor activering/monitor. Echte download en nachtelijke backup bewijzen. Zie § 3–6. Herhaal geen bootstrap of projectkopie. Bij afwijking stop productieapp en behoud database.

- **Item 9, link in de editor. Wacht op: DKD-46** (`dreamkit-docs--from--dreamkit-image-creator--2026-12-17.md`, vrij bij `outcome: delivered`). De briefing is geadopteerd, op 21 december nog niet geleverd. Zodra Docs de pagina meldt, zie [TODO](TODO.md). Uitvoer, tier `workhorse`.

### Beheer van de staginghost

- Lezen, deployen, stoppen en starten in Coolify kan zonder Touch-ID met de agenttoken, zie `bolster-admin/scripts/coolify/README.md`. App-UUID `9yetlddfnze4ewi8hf65yggw`. Een instelling wijzigen, zoals de SHA of een runtimevariabele, vraagt het beheertoken en Touch-ID.
- De containerlog lees je met `bolster-admin/scripts/coolify/ssh.sh`, container `9yetlddfnze4ewi8hf65yggw-app-1` en `9yetlddfnze4ewi8hf65yggw-db-1`.
- In `/data/coolify/proxy/image-creator-staging.htpasswd` staat alleen `beheer`. `deelnemer-a` en `-b` zijn op 20 december weggehaald. Beide oude toegangen gaven om 19:50 UTC `401`. DK-836 is geleverd. Het WordPress-proefaccount, de lokale toegang en de dertig proefbeelden op `wortelschot` zijn verwijderd.

## Terugkeer-check

## Extra van Jaap
