**Rol:** uitvoer

# Bouw de besloten staginghost voor DKI-5, tier flagship-review

## Stand bij vertrek

De voorbereiding is gemerged via [PR #4](https://github.com/bolsterdigital/dreamkit-image-creator/pull/4) als `8e92fd8`. A en AAAA geven NXDOMAIN. De probe stopt met `ENOTFOUND` en exit 1. De hostinrichting en de live controles staan nog open.

## Opdracht

1. Lees de [notities bij DKA-87](https://github.com/CIIICnl/_meta/blob/main/briefings/open/dreamkit-auth--from--dreamkit-image-creator--2026-12-15.md). Op 15 december is Auth gevraagd de voorgestelde listenerrespons te bevestigen of een vervangend contract vast te leggen. De hostbouw wacht op die specifieke bevestiging. De volledige levering van DKA-87 volgt pas na de live hostcontrole.
2. Claim het hostwerk zodra de listenerrespons is afgestemd. Volg de [hostbrief](briefs/dki-5-host.md) en lever de hostconfiguratie voor onafhankelijke flagship-review. Auth levert de listener via zijn eigen reviewroute.
3. Draag de exacte SHA over voor review en overschrijf deze handoff. Toepassing volgt na akkoord. Registratie volgt na de live controles en de onafhankelijke review van de Auth-specificatie. Houd Portal uitgeschakeld.

## Doorgeefblok

DKP-47 is geleverd en gemerged. DKI-3 wacht op DKA-87 (`dreamkit-auth--from--dreamkit-image-creator--2026-12-15.md`), vrij bij outcome delivered met bewijs. Controleer dit met `briefing-status DKA-87` en lees daarna de twee bewijsstukken en de [bouwbrief](briefs/dki-3-projecttoegang.md). Claim DKI-3, bouw één PR met tier `flagship-review` en stem de gezamenlijke stagingproef af zodra DKP-48 is geleverd. Leg de proefuitkomsten en eventuele resterende stagingstappen vast in de PR. Draag de exacte SHA over voor onafhankelijke flagship-review.

## Terugkeer-check

## Extra van Jaap
