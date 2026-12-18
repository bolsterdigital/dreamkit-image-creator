# TODO

Claim werk vóór uitvoering. Top-down prioriteit. Budget 300 regels. Afgerond gaat naar `done/register.md`.

## Claimbord

- Item 18, mbp, sinds 2026-12-18: fotolayout en logobeheer, tier flagship-review.

- Item 17, mbp, sinds 2026-12-17: gemerged met [PR #14](https://github.com/bolsterdigital/dreamkit-image-creator/pull/14) (`5beb0a1`), uitrol wacht op DKA-108, project `dreamkit` op DKA-109.

## Open werk

### 9. De editor linkt nog niet naar de handleiding voor redacteuren [workhorse]

Wacht op: DKD-46. De beelden en schermnamen zijn geleverd: DKI-9 is gesloten met bewijs, de beelden staan in [`docs/reports/dki-9-handleiding/`](../reports/dki-9-handleiding/beelden.md) (`0b69f82`), en Docs heeft ze met briefing DKD-46. De beelden van het huisstijlbeheer volgen na de stagingproef van item 17.

**Wat is er aan de hand:** Docs heeft voor redacteuren het helpadres https://docs.dreamkit.eu/handleidingen/nl/beeldmaker-afbeelding-in-huisstijl/ gereserveerd. Zolang de pagina niet gepubliceerd is, linkt de editor er niet heen, en vindt een redacteur geen uitleg vanuit de beeldmaker.

**Goed gedaan:** zodra Docs de publicatie meldt, krijgt de editor een onderstreepte tekstlink naar die pagina, op de plek waar een redacteur uitleg zoekt, zonder sessie- of projectgegevens in het adres. Schermnamen en de browserproeven gaan mee.

**Klaar als:** de link staat op staging en een browserproef dekt dat hij naar het gepubliceerde adres gaat.

### 5. De beeldmaker draait alleen besloten, met fictieve organisaties [workhorse]

Voor een eerste echte organisatie is ook item 17 nodig.

**Wat is er aan de hand:** staging zit achter een extra wachtwoord en kent alleen twee synthetische projecten. Er is geen productieadres, geen productieclient bij Dreamkit ID en geen meting van gebruik. De [hostproef](../reference/staging-host.md#5-uitgevoerde-proef-op-15-december-2026) en de loginproef (DKI-3) zijn geslaagd, dus de techniek staat de livegang niet in de weg.

**Goed gedaan:** een draaiboek voor productie, naast dat voor [staging](../reference/staging-app.md), met domein, Coolify-app, eigen client en callback, geheimen, Plausible, meldingen en terugweg. Back-ups horen erin: sinds item 17 bewaart de app de huisstijlcatalogus en eigen lettertypen in Postgres ([stagingdraaiboek § 7](../reference/staging-app.md#7-database-eerste-vulling-back-up-en-terugzetten)). Geef de app daar een beperkte databaserol: op staging is zij superuser, dus de triggers op revisies houden alleen fouten tegen. Kies dan ook of eigen lettertypen in Postgres blijven of naar objectopslag gaan, samen met het logo. Volg de skill `livegang` en [stap 5 van de uitrolvolgorde](../reference/integrations.md#uitrolvolgorde).

**Klaar als:** het draaiboek is uitgevoerd, de probe is groen op het productieadres, en een echte redacteur heeft zich daar aangemeld en een beeld gedownload.

### 17. Een echte organisatie kan haar huisstijl nog niet in de beeldmaker krijgen [flagship-review]

Tier: bepaalt per project wie een huisstijl mag lezen en wijzigen. Moest gemerged zijn vóór item 18 (Jaap, 17 december). Bouwbrief: [item-17-huisstijl.md](briefs/item-17-huisstijl.md). Jaap koos in Dash ([Huisstijlbeheer: vier keuzes voor item 17](https://dash-links.jaapstronks.nl/open/document/dreamkit-image-creator-item-17-keuzes)) het advies, plus eigen fontbestanden met licentie. Dreamkit Auth levert de beheerrol voor de stagingproef (DKA-108) en het project `dreamkit` met Jaap als beheerder (DKA-109).

**Wat is er aan de hand:** de catalogus en de beheerschermen zijn gemerged met [PR #14](https://github.com/bolsterdigital/dreamkit-image-creator/pull/14), maar niet uitgerold. Staging draait nog `d47ba94`, met drie fictieve huisstijlen in de code. [PR #16](https://github.com/bolsterdigital/dreamkit-image-creator/pull/16) is ook gemerged en gereviewd: de goedgekeurde versie voor de uitrol is nu `c839abb8d2750beb522a86e1f6f6454d4c9388af`. Zonder de beheerrol uit DKA-108 opent niemand het beheer.

**Goed gedaan:** een bevoegde beheerder vult voor een project één profiel in of importeert het, ziet een voorbeeld en publiceert een revisie. De editor leest de gepubliceerde revisie. Begin met handmatige invoer; koppelingen met Mycel, WordPress en Directus volgen apart.

**Klaar als:** de brief is gebouwd, gereviewd en op staging beproefd, en de huisstijl van de eerste echte organisatie staat via de beheerschermen in de editor, zonder codewijziging.

### 18. Een redacteur kan alleen tekst op een kleurvlak maken [flagship-review]

Bouwbrief: [item-18-fotolayout.md](briefs/item-18-fotolayout.md). Tier vanwege projectgebonden logobestanden en de nieuwe beheer- en leesroutes. De bouw kan vóór DKA-108 met synthetische projecten.

**Wat is er aan de hand:** de editor heeft één vierkante kaart zonder foto, logo of ander formaat. Zonder fotolayout heeft de ingebouwde editor in Mycel (item 13) weinig zin. De praktijkverkenning van Republiek, Vers Beton en CIIIC in de brief ondersteunt een foto met vaste contrasterende tekstlaag en ruimte voor een optioneel logo.

**Goed gedaan:** één fotolayout, vierkant en staand 4:5, lokale foto met eigen uitsnede per formaat en resolutiewaarschuwing. Beheer publiceert een optioneel logo als projectgebonden onveranderlijk asset. Voorbeeld en PNG-export gebruiken dezelfde renderer, met contrastcontrole en behoud van de bestaande kaart en CMS-export.

**Klaar als:** een redacteur kiest een lokale foto, past de uitsnede aan, ziet een waarschuwing bij te weinig pixels en exporteert beide formaten met leesbare tekst en het gepubliceerde logo. Bestaande profielen zonder logo en de kleurkaart blijven werken. De tests in de bouwbrief zijn groen, inclusief projectgrenzen, beheerpublicatie, daadwerkelijke PNG- en CMS-export en de UI-gate op 320 CSS px en 200% tekst. Onafhankelijke flagship-review en merge zijn voltooid; stagingproef volgt bij de uitrol met item 17.

### 13. Een Mycel-redacteur moet het CMS uit om een beeld te maken [workhorse]

Nog niet starten. Wacht op de fotolayout van item 18.

**Wat is er aan de hand:** DKI-4 opent de beeldmaker in een tweede venster. Het [productplan](https://dash-links.jaapstronks.nl/open/document/dreamkit-image-creation-kit) wil dat de redacteur in Mycel blijft en een foto uit de eigen bibliotheek kiest. Nu vraagt het ook een rol in Dreamkit ID per redacteur.

**Goed gedaan:** de editor is een gedeeld pakket dat in de Mycel-pagina onder Media draait, met de huisstijl en foto's van de site. Het pakket heeft een licentie die bij AGPL past, kent de lettertypen uit de Mycel-catalogus en werkt binnen het beveiligingsbeleid van het beheer. De eisen staan in het [Mycel-contract](https://github.com/bolsterdigital/mycel-planning/blob/5bee4add2f93c18608b81358816e24fc5a61ad5a/reference/beeldmaker-contract.md).

**Klaar als:** er ligt een bouwbrief met gekozen licentie en pakketgrens, op basis van wat redacteuren in de [stagingproef van DKI-4](done/dki-4-beeld-naar-cms.md#uitkomst-17-december-2026) hinderde.

### 22. Een eigen lettertype kan niet meer weg [workhorse]

Oppakken bij de eerste vraag erom, of samen met de opslagkeuze van item 5.

**Wat is er aan de hand:** een verkeerd geüpload bestand of een verlopen licentie blijft staan, want een trigger weigert wijzigen en verwijderen. De combinatie van naam en gewicht blijft daarmee ook bezet. Het scherm Eigen lettertypen laat nog niet zien welk bestand de browser niet kan lezen.

**Goed gedaan:** een beheerder verwijdert een eigen lettertype dat in geen enkel concept en geen enkele revisie staat. Wordt het wel gebruikt, dan zegt het scherm in welk profiel. Toon bij een onleesbaar bestand welke upload het betreft.

**Klaar als:** tests dekken de melding bij een onleesbaar lettertype, verwijderen, weigeren bij gebruik en weigeren via een ander project.

## Recently done

- 2026-12-18, item 21, [PR #16](https://github.com/bolsterdigital/dreamkit-image-creator/pull/16). Een onleesbaar eigen lettertype schakelt alleen het betrokken profiel uit. De publiceerstap wacht op de browsercontrole en verminkte formulieren geven 400. Goedgekeurde stagingversie `c839abb`, uitrol via item 17.
- 2026-12-17, item 20, [PR #15](https://github.com/bolsterdigital/dreamkit-image-creator/pull/15). De oefenrun van de stagingproef start weer, met register, bestemmingen en een gevulde catalogus zoals staging; een unit-test leest beide waarden uit de echte Compose.
- 2026-12-17, item 9, run voor de handleiding. 27 beelden met versie, route, rol en stap in `docs/reports/dki-9-handleiding/` (`0b69f82`), één run op staging, acht van acht. DKI-9 geleverd; Docs heeft DKD-46, opruimen via MY-363 en DK-836.
- 2026-12-17, item 17, [PR #14](https://github.com/bolsterdigital/dreamkit-image-creator/pull/14). Een beheerder kan per project huisstijlen maken, vergelijken en publiceren, met eigen lettertypen. Nog niet uitgerold; dat wacht op DKA-108.
- 2026-12-17, item 9, [PR #13](https://github.com/bolsterdigital/dreamkit-image-creator/pull/13). Het script voor de beelden van de handleiding en de schermnamen staan klaar; de run wacht op MY-355.
