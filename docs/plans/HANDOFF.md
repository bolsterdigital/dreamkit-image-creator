**Rol:** uitvoer

# Pas de besloten hostconfiguratie voor DKI-5 toe met de beheerder [workhorse]

## Stand bij vertrek

[PR #5](https://github.com/bolsterdigital/dreamkit-image-creator/pull/5) is gemerged als e194bc2. Gebruik uitsluitend de [goedgekeurde SHA](https://github.com/bolsterdigital/dreamkit-image-creator/pull/5#issuecomment-7735387923) `b682c4447c73a08906f01556f052e86868ee8aa7`. [Auth PR #67](https://github.com/bolsterdigital/Dreamkit-Auth/pull/67) is goedgekeurd en gemerged. De listenerhash klopt. A en AAAA gaven op 15 december nog NXDOMAIN. De host is niet ingericht. Houd registratie en Portal uit.

## Opdracht

1. Werk met Jaap als beheerder volgens de [hostbrief](briefs/dki-5-host.md) en het [hostdraaiboek](../reference/staging-host.md). Laad sleutels en livegang. Herhaal de inventarisatie, controleer brontoegang en herstelpad en stem plaatsing van de listener af met Auth via [DKA-87](https://github.com/CIIICnl/_meta/blob/main/briefings/open/dreamkit-auth--from--dreamkit-image-creator--2026-12-15.md). Laat wijzigingen aan de beveiligingsgrens afzonderlijk reviewen.
2. Controleer de effectieve afscherming vóór DNS. Publiceer pas na de vier weigeringen en controleer geldige TLS vóór gebruik van deelnemerstoegang. Voer de [probe en browsercontrole](../reference/staging-probe.md) per deelnemer uit. Herstel bij afwijkingen onmiddellijk de uitgangssituatie.
3. Draag het live bewijs zonder geheimen over aan Auth via DKA-87. Leg notificaties, eventuele sleutelregisterbriefings en gecontroleerde intrekking en opruiming na de proef vast. Houd DKI-5 open tot de controles zijn afgerond.
4. Overschrijf deze handoff met de bereikte stand en het concrete vervolg. Bewaar het doorgeefblok zolang de afhankelijkheden openstaan.

## Doorgeefblok

DKP-47 is geleverd en gemerged. DKI-3 wacht op DKA-87 (`dreamkit-auth--from--dreamkit-image-creator--2026-12-15.md`), vrij bij outcome delivered met bewijs. Controleer dit met `briefing-status DKA-87` en lees daarna de twee bewijsstukken en de [bouwbrief](briefs/dki-3-projecttoegang.md). Claim DKI-3, bouw één PR met tier `flagship-review` en stem de gezamenlijke stagingproef af zodra DKP-48 is geleverd. Leg de proefuitkomsten en eventuele resterende stagingstappen vast in de PR. Draag de exacte SHA over voor onafhankelijke flagship-review.

## Terugkeer-check

## Extra van Jaap
