**Rol:** uitvoer

# Rond de besloten hostproef voor DKI-5 af met de beheerder [workhorse]

Wacht op: DKA-89

## Stand bij vertrek

[PR #5](https://github.com/bolsterdigital/dreamkit-image-creator/pull/5) is gemerged als e194bc2. Gebruik uitsluitend de [goedgekeurde SHA](https://github.com/bolsterdigital/dreamkit-image-creator/pull/5#issuecomment-7735387923) `b682c4447c73a08906f01556f052e86868ee8aa7`. [Auth PR #67](https://github.com/bolsterdigital/Dreamkit-Auth/pull/67) is gemerged. De SHA-256 van het listenerbestand op Auth-commit `812a15b3` komt overeen met het draaiboek.

Herinventarisatie op 15 december 2026. Beide autoritatieve deSEC-servers gaven NXDOMAIN voor A, AAAA en CNAME. De deSEC-API meldde nul RRsets voor dit subdomein. De proxy draait met HTTP-01 en standaardafscherming. Bij de nulmeting waren er geen treffers op de staginghost of wildcardregels in de bekeken Docker-routerlabels en dynamische proxybestanden. Bewaar vóór de appstart de actuele uitgangssituatie op de afgeschermde beheerlocatie volgens het draaiboek.

Coolify-app `dreamkit-image-creator-staging` is via Jaaps beheeraccount aangemaakt en gestopt. Coolify las de goedgekeurde SHA, Raw Compose, het juiste Compose-pad en uitgeschakelde automatische deployments en previews terug. Extra netwerk, per-service-domeinen en runtimevariabelen zijn leeg of uit. De repo-eigen deploy key is alleen-lezen en `git ls-remote` slaagde. De registerbriefing is BA-148. Er is nog geen listenerbestand, wachtwoordbestand of proefnetwerk. `htpasswd -B` is met fictieve invoer getest op macOS en is op de server niet aanwezig. Houd registratie en Portal uit.

## Opdracht

1. Lees het leveringsbewijs van [DKA-89](https://github.com/CIIICnl/_meta/blob/main/briefings/open/dreamkit-auth--from--dreamkit-image-creator--2026-12-15--2.md) en verifieer de listenerhash en bestandsmodus op de server. Werk met Jaap als beheerder volgens de [hostbrief](briefs/dki-5-host.md) en het [hostdraaiboek](../reference/staging-host.md). Laad sleutels en livegang, herhaal de inventarisatie en controleer brontoegang, werkelijk gebruikte Compose-definitie en herstelpad. Richt daarna het proefnetwerk en de toegang per deelnemer in. Laat wijzigingen aan de beveiligingsgrens afzonderlijk reviewen.
2. Controleer de effectieve afscherming vóór DNS. Publiceer pas na de vier weigeringen en controleer geldige TLS vóór gebruik van deelnemerstoegang. Voer de [probe en browsercontrole](../reference/staging-probe.md) per deelnemer uit. Herstel bij afwijkingen onmiddellijk de uitgangssituatie.
3. Draag het live bewijs zonder geheimen over aan Auth via DKA-87. Leg notificaties, eventuele sleutelregisterbriefings en gecontroleerde intrekking en opruiming na de proef vast. Houd DKI-5 open tot de controles zijn afgerond.
4. Overschrijf deze handoff met de bereikte stand en het concrete vervolg. Bewaar het doorgeefblok zolang de afhankelijkheden openstaan.

## Doorgeefblok

DKP-47 is geleverd en gemerged. DKI-3 wacht op DKA-87 (`dreamkit-auth--from--dreamkit-image-creator--2026-12-15.md`), vrij bij outcome delivered met bewijs. Controleer dit met `briefing-status DKA-87` en lees daarna de twee bewijsstukken en de [bouwbrief](briefs/dki-3-projecttoegang.md). Claim DKI-3, bouw één PR met tier `flagship-review` en stem de gezamenlijke stagingproef af zodra DKP-48 is geleverd. Leg de proefuitkomsten en eventuele resterende stagingstappen vast in de PR. Draag de exacte SHA over voor onafhankelijke flagship-review.

## Terugkeer-check

- [x] **DKI-7** Jaap heeft de beheerproef bevestigd en het beheeraccount gebruikt voor de repo-leestoegang en de gestopte app. De tijdelijke deelnemerstoegang volgt na DKA-89.

## Extra van Jaap
