**Rol:** stuur

# Review-en-merge PR #3, tier workhorse

## Stand bij vertrek

15 december 2026. [PR #3](https://github.com/bolsterdigital/dreamkit-image-creator/pull/3) levert het routecontract van DKI-6 op `736c09f6ad2789ccd38c7e55a4432af380a67c54`. Lokale `npm run verify` en 13 Portal-contractproeven zijn geslaagd. De gekozen host gaf NXDOMAIN voor A en AAAA. De Bolster Coolify-lijst telde 20 apps zonder beeldmaker-match. Beide waarden beschrijven de uitgangsstand vóór inrichting.

## Opdracht

1. Review de exacte PR-SHA op routes, afscherming, eigenaar en server-side injectie. Controleer het bewijs en de GitHub-checks. Merge bij akkoord volgens de repo-werkwijze.
2. Lees [DKP-49](https://github.com/CIIICnl/_meta/blob/main/briefings/open/dreamkit-portal--from--dreamkit-image-creator--2026-12-15--3.md) terug. Sluit DKI-6 via `briefings.sh evidence` en `close --outcome delivered` zodra Portal de twee stagingsleutels en projectbronnen met bewijs heeft bevestigd en het contract klopt. Voeg bij DKA-87 een triagenotitie met de versievaste contractlink en Portal-bevestiging toe. Herstel een afwijking eerst in het contract. Houd DKI-6 open zolang een criterium wacht.
3. Bewaar de voorbereiding van de tijdelijke host onder DKI-5 als parallel spoor vóór Auth-registratie. Het routecontract geeft de controles voor DNS, TLS, afscherming en de listener. Auth voert de registratie en live proef uit onder DKA-87 na onafhankelijke flagship-review van de registratiespecificatie.
4. Werk merge-housekeeping af en overschrijf dit bestand met het eerstvolgende startbare vervolg. Bewaar de DKI-3-opdracht hieronder zolang de Auth-levering ontbreekt.

## Doorgeefblok

DKP-47 is geleverd en gemerged. DKI-3 wacht op DKA-87 (`dreamkit-auth--from--dreamkit-image-creator--2026-12-15.md`), vrij bij outcome delivered. Lees daarna de twee bewijsstukken en de [bouwbrief](briefs/dki-3-projecttoegang.md). Claim DKI-3, bouw één PR met tier `flagship-review` en stem de gezamenlijke stagingproef af zodra DKP-48 is geleverd. Leg de proefuitkomsten en eventuele resterende stagingstappen vast in de PR. Draag de exacte SHA over voor onafhankelijke flagship-review.

## Terugkeer-check

## Extra van Jaap
