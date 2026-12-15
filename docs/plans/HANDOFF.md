**Rol:** stuur

# Review en merge de besloten hostconfiguratie voor DKI-5

## Stand bij vertrek

Auth heeft de listenerrespons bevestigd bij [DKA-87](https://github.com/CIIICnl/_meta/blob/main/briefings/open/dreamkit-auth--from--dreamkit-image-creator--2026-12-15.md). [Auth PR #67](https://github.com/bolsterdigital/Dreamkit-Auth/pull/67) is gemerged. De Image Creator-PR op branch [dki-5-staging-host](https://github.com/bolsterdigital/dreamkit-image-creator/pulls?q=is%3Apr+head%3Adki-5-staging-host) wacht op onafhankelijke flagship-review. Publieke A en AAAA geven NXDOMAIN. De host is nog niet ingericht.

## Opdracht

1. Review de exacte PR-SHA tegen de [hostbrief](briefs/dki-5-host.md), het [hostdraaiboek](../reference/staging-host.md) en de [probe](../reference/staging-probe.md). Beoordeel de effectieve proxygrens, poort, TLS-volgorde, logging, deelnemerstoegang en terugweg. Lees ook de reviewstatus van de Auth-listener terug.
2. Leg het oordeel met de exacte SHA vast in de PR. Merge na akkoord op die SHA en groene CI. Houd registratie en Portal uit.
3. Overschrijf deze handoff met de toepassing door de beheerder volgens het hostdraaiboek. Bewaar de beoordeelde SHA. Leg de live probe, browsercontrole, registerwijzigingen indien van toepassing en opruiming vast. Draag het live bewijs over aan Auth via DKA-87.

## Doorgeefblok

DKP-47 is geleverd en gemerged. DKI-3 wacht op DKA-87 (`dreamkit-auth--from--dreamkit-image-creator--2026-12-15.md`), vrij bij outcome delivered met bewijs. Controleer dit met `briefing-status DKA-87` en lees daarna de twee bewijsstukken en de [bouwbrief](briefs/dki-3-projecttoegang.md). Claim DKI-3, bouw één PR met tier `flagship-review` en stem de gezamenlijke stagingproef af zodra DKP-48 is geleverd. Leg de proefuitkomsten en eventuele resterende stagingstappen vast in de PR. Draag de exacte SHA over voor onafhankelijke flagship-review.

## Terugkeer-check

## Extra van Jaap
