**Rol:** uitvoer

# Rond de besloten hostproef voor DKI-5 af met de beheerder [workhorse]

## Stand bij vertrek

[PR #5](https://github.com/bolsterdigital/dreamkit-image-creator/pull/5) is gemerged als e194bc2. Gebruik uitsluitend de [goedgekeurde SHA](https://github.com/bolsterdigital/dreamkit-image-creator/pull/5#issuecomment-7735387923) `b682c4447c73a08906f01556f052e86868ee8aa7`. [Auth PR #67](https://github.com/bolsterdigital/Dreamkit-Auth/pull/67) is gemerged. De SHA-256 van het listenerbestand op Auth-commit `812a15b3` komt overeen met het draaiboek.

DKA-89 is geleverd. Om 13:52 UTC op 15 december 2026 gaven beide autoritatieve deSEC-servers NXDOMAIN voor A, AAAA en CNAME. De deSEC-API gaf nul RRsets voor dit subdomein. De proxy draait met HTTP-01 en standaardafscherming. De inventaris van Docker-routerlabels, dynamische proxybestanden en Coolify-services gaf geen andere stagingroute of wildcardtreffer. Op de host heeft de Auth-listener de goedgekeurde SHA-256 `46f78700cd0f0fb3142b2391c2985bb10626134f75f303d88f04804541b5dee1`, eigenaar `root:root` en modus `0644`. De DNS-, proxy- en appgegevens voor herstel staan op de beheer-Mac onder `~/.local/state/dki-5-preflight.dee7DYPO/`, mapmodus `0700` en bestandsmodus `0600`. Actualiseer de nulmeting vóór appstart.

Coolify-app `dreamkit-image-creator-staging` staat gestopt. De API bevestigde de goedgekeurde SHA, het Compose-pad en Raw Compose. Automatische deployments, previews en aansluiting van de app op een vooraf ingesteld netwerk staan uit. De app heeft geen per-service-domeinen of runtimevariabelen. De opgeslagen Raw Compose komt na normalisatie overeen met de goedgekeurde Compose. De draaiende Coolify-versie gebruikt het Raw-veld en voegt beheerlabels toe. Coolify kan daarnaast bij deploy een eigen netwerk maken en de proxy daarop aansluiten. Leg de aan- of afwezigheid van dat appnetwerk vast, controleer dat de listener uitsluitend op `dki-5-preflight` zit en neem een tijdens de proef aangemaakt, vrijgekomen appnetwerk mee in de nacontrole. GitHub bevestigde de repo-eigen alleen-lezen deploy key. De eerdere `git ls-remote` slaagde. De registerbriefing is BA-148.

Het wachtwoordbestand en het proefnetwerk ontbreken. `htpasswd -B` is met fictieve invoer getest op macOS en ontbreekt op de server. Jaap maakt het bestand op de beheer-Mac met verborgen invoer en plaatst het volgens het draaiboek. Bij de Coolify-teaminstellingen staan SMTP en Resend uit. De vlag voor foutmail staat aan, die voor succesmail uit. Slack, Discord, Telegram, Pushover en webhook staan uit. Lees dit vlak vóór appstart opnieuw uit en leg de proefuitkomst vast bij DKA-87. Houd registratie en Portal uit.

## Opdracht

1. Begin samen met Jaap als beheerder. Lees het [leveringsbewijs van DKA-89](https://github.com/CIIICnl/_meta/blob/main/briefings/evidence/2026-12/dreamkit-auth--from--dreamkit-image-creator--2026-12-15--2.md), de [hostbrief](briefs/dki-5-host.md) en het [hostdraaiboek](../reference/staging-host.md). Laad sleutels en livegang. Actualiseer de nulmeting, controleer de bron, Compose en het herstelpad opnieuw en richt met Jaap het proefnetwerk en de tijdelijke toegang per deelnemer in. Laat wijzigingen aan de beveiligingsgrens afzonderlijk reviewen.
2. Controleer de effectieve afscherming vóór DNS. Publiceer pas na de vier weigeringen en controleer geldige TLS vóór gebruik van deelnemerstoegang. Voer de [probe en browsercontrole](../reference/staging-probe.md) per deelnemer uit. Herstel bij afwijkingen onmiddellijk de uitgangssituatie.
3. Draag het live bewijs zonder geheimen over aan Auth via DKA-87. Leg notificaties, eventuele sleutelregisterbriefings en gecontroleerde intrekking en opruiming na de proef vast. Houd DKI-5 open tot de controles zijn afgerond.
4. Overschrijf deze handoff met de bereikte stand en het concrete vervolg. Bewaar het doorgeefblok zolang de afhankelijkheden openstaan.

## Doorgeefblok

DKP-47 is geleverd en gemerged. DKI-3 wacht op DKA-87 (`dreamkit-auth--from--dreamkit-image-creator--2026-12-15.md`), vrij bij outcome delivered met bewijs. Controleer dit met `briefing-status DKA-87` en lees daarna de twee bewijsstukken en de [bouwbrief](briefs/dki-3-projecttoegang.md). Claim DKI-3, bouw één PR met tier `flagship-review` en stem de gezamenlijke stagingproef af zodra DKP-48 is geleverd. Leg de proefuitkomsten en eventuele resterende stagingstappen vast in de PR. Draag de exacte SHA over voor onafhankelijke flagship-review.

## Terugkeer-check

- [x] **DKI-7** Jaap heeft de beheerproef bevestigd en het beheeraccount gebruikt voor de repo-leestoegang en de gestopte app. De tijdelijke deelnemerstoegang volgt na DKA-89.
- [ ] **DKI-8** Geef aan wanneer je als beheerder beschikbaar bent voor de besloten hostproef. De Auth-listener staat klaar en de Coolify-app staat gestopt. Tijdens de proef maken we een apart tijdelijk wachtwoord per synthetische deelnemer aan met verborgen invoer. Jij bedient het beheeraccount en de agent controleert vanaf het toegewezen IP eerst vier weigeringen zonder toegang. Daarna kunnen DNS, TLS en de deelnemersprobe volgen.

## Extra van Jaap
