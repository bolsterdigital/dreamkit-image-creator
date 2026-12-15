**Rol:** stuur

# Review-en-merge PR #4, tier workhorse

## Stand bij vertrek

[PR #4](https://github.com/bolsterdigital/dreamkit-image-creator/pull/4) levert de voorbereiding van DKI-5 op `b13ecd404631d6062f1dae78ba242f130756a679`. Lokaal npm run verify groen, 9 tests. Op 15 december geen deSEC-record, A en AAAA NXDOMAIN, nul matches op 20 Bolster Coolify-apps. De probe stopt met ENOTFOUND. Geen infrastructuur gewijzigd. DKP-49 bevestigd, DKI-6 geleverd met bewijs in _meta 3c362808, terugmelding bij DKA-87 in d6770375.

## Opdracht

1. Review onafhankelijk de exacte SHA tegen het routecontract. Controleer TLS, alle vier paden op alle adressen, de verwerking van proxytoegang, de listenerproef, opruiming en terugweg. Herhaal npm run verify en de DNS-stop zolang de host ontbreekt.
2. Leg het oordeel met SHA vast bij de PR. Merge bij akkoord en groene verplichte checks alleen die SHA en voer merge-housekeeping uit. Sluit uitsluitend het voorbereidingsdeel van DKI-5.
3. Draag de aparte hostbrief over. Stem eerst de voorgestelde listenerrespons af met Auth via DKA-87. Inrichting en listener vereisen onafhankelijke flagship-review. Registratie wacht op live controles en review van de Auth-specificatie. Geen publieke vrijgave.
4. Overschrijf deze handoff en behoud de open afhankelijkheden.

## Doorgeefblok

Wacht op: DKA-87 voor DKI-3.

DKP-47 is geleverd en gemerged. DKI-3 wacht op DKA-87 (`dreamkit-auth--from--dreamkit-image-creator--2026-12-15.md`), vrij bij outcome delivered. Lees daarna de twee bewijsstukken en de [bouwbrief](briefs/dki-3-projecttoegang.md). Claim DKI-3, bouw één PR met tier `flagship-review` en stem de gezamenlijke stagingproef af zodra DKP-48 is geleverd. Leg de proefuitkomsten en eventuele resterende stagingstappen vast in de PR. Draag de exacte SHA over voor onafhankelijke flagship-review.

## Terugkeer-check

## Extra van Jaap
