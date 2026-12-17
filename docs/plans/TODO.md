# TODO

Claim werk vóór uitvoering. Top-down prioriteit. Budget 300 regels. Afgerond gaat naar `done/register.md`.

## Claimbord

- Item 17, mbp, sinds 2026-12-17: gemerged met [PR #14](https://github.com/bolsterdigital/dreamkit-image-creator/pull/14) (`5beb0a1`), uitrol wacht op DKA-108, project `dreamkit` op DKA-109.
- Item 20, mbp, sinds 2026-12-17: [PR #15](https://github.com/bolsterdigital/dreamkit-image-creator/pull/15) wacht op review.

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

Tier: bepaalt per project wie een huisstijl mag lezen en wijzigen. Gaat vóór item 18 (Jaap, 17 december). Bouwbrief: [item-17-huisstijl.md](briefs/item-17-huisstijl.md). Jaap koos in Dash ([Huisstijlbeheer: vier keuzes voor item 17](https://dash-links.jaapstronks.nl/open/document/dreamkit-image-creator-item-17-keuzes)) het advies, plus eigen fontbestanden met licentie. Dreamkit Auth levert de beheerrol voor de stagingproef (DKA-108) en het project `dreamkit` met Jaap als beheerder (DKA-109).

**Wat is er aan de hand:** de catalogus en de beheerschermen zijn gemerged met [PR #14](https://github.com/bolsterdigital/dreamkit-image-creator/pull/14), maar niet uitgerold. Staging draait nog `d47ba94`, met drie fictieve huisstijlen in de code. Zonder de beheerrol uit DKA-108 opent niemand het beheer.

**Goed gedaan:** een bevoegde beheerder vult voor een project één profiel in of importeert het, ziet een voorbeeld en publiceert een revisie. De editor leest de gepubliceerde revisie. Begin met handmatige invoer; koppelingen met Mycel, WordPress en Directus volgen apart.

**Klaar als:** de brief is gebouwd, gereviewd en op staging beproefd, en de huisstijl van de eerste echte organisatie staat via de beheerschermen in de editor, zonder codewijziging.

### 18. Een redacteur kan alleen tekst op een kleurvlak maken [workhorse]

Eerst een bouwbrief.

**Wat is er aan de hand:** de editor heeft één vierkante kaart zonder foto, logo of ander formaat. Het [productplan](https://dash-links.jaapstronks.nl/open/document/dreamkit-image-creation-kit) noemt foto met tekstlaag en een staande versie (4:5) als basis van de eerste versie. Zonder fotolayout heeft de ingebouwde editor in Mycel (item 13) weinig zin, want die draait om foto's uit de eigen bibliotheek.

**Goed gedaan:** eerst kijken welke beelden drie organisaties de afgelopen maand maakten, zoals het productplan voorstelt. Daarna één fotolayout met eigen uitsnede en een melding bij een te kleine foto, in dezelfde renderer als voorbeeld en export.

**Klaar als:** een redacteur kiest een foto van de eigen computer, stelt de uitsnede in en exporteert een PNG waarvan de tekst leesbaar is volgens de contrastcontrole. De browserproeven dekken dat.

### 13. Een Mycel-redacteur moet het CMS uit om een beeld te maken [workhorse]

Nog niet starten. Wacht op de fotolayout van item 18.

**Wat is er aan de hand:** DKI-4 opent de beeldmaker in een tweede venster. Het [productplan](https://dash-links.jaapstronks.nl/open/document/dreamkit-image-creation-kit) wil dat de redacteur in Mycel blijft en een foto uit de eigen bibliotheek kiest. Nu vraagt het ook een rol in Dreamkit ID per redacteur.

**Goed gedaan:** de editor is een gedeeld pakket dat in de Mycel-pagina onder Media draait, met de huisstijl en foto's van de site. Het pakket heeft een licentie die bij AGPL past, kent de lettertypen uit de Mycel-catalogus en werkt binnen het beveiligingsbeleid van het beheer. De eisen staan in het [Mycel-contract](https://github.com/bolsterdigital/mycel-planning/blob/5bee4add2f93c18608b81358816e24fc5a61ad5a/reference/beeldmaker-contract.md).

**Klaar als:** er ligt een bouwbrief met gekozen licentie en pakketgrens, op basis van wat redacteuren in de [stagingproef van DKI-4](done/dki-4-beeld-naar-cms.md#uitkomst-17-december-2026) hinderde.

### 20. De oefenrun voor de stagingproef start niet meer [workhorse]

**Wat is er aan de hand:** sinds [PR #14](https://github.com/bolsterdigital/dreamkit-image-creator/pull/14) faalt `node e2e/staging/run.ts --rehearse`. `e2e/staging/editor.ts` leest de bestemmingen uit Compose tot aan `networks:`, maar daar staat nu `depends_on:` tussen. De lokale app krijgt ook geen database en geen projectregister, en start daarom niet. De beeldenroute van item 9 is nog nooit geoefend, en een echte run kost twee uitnodigingen en een Touch-ID. De echte run zelf gebruikt deze code niet.

**Goed gedaan:** de oefenrun krijgt een verse, gevulde database zoals `e2e/serve.ts` die maakt, en leest bestemmingen en register uit Compose zonder op de volgorde van de velden te leunen. Een unit-test leest beide waarden uit de echte Compose, zodat een volgende wijziging daar in CI opvalt.

**Klaar als:** `node e2e/staging/run.ts --rehearse --beelden` eindigt met `0`, en die unit-test draait in `npm run verify`.

### 21. Een kapot eigen lettertype legt de editor van een heel project stil [workhorse]

Vóór de eerste klantorganisatie. Uit de review van PR #14.

**Wat is er aan de hand:** de server controleert van een lettertypebestand alleen de eerste vier bytes; de echte leestest zit in de browser. Komt een onleesbaar bestand er toch in, dan laat de publiceerstap het door. De editor laadt alle lettertypen van het project samen (`Editor.svelte`), dus daarna werkt geen enkel profiel, tot een beheerder een ander lettertype publiceert. Verwante kleinigheid: een verminkt formulier (`version=abc`, een NUL-teken in de naam) geeft 500 in plaats van een melding.

**Goed gedaan:** kan de browser een lettertype niet laden, dan heeft de publiceerstap geen publiceerknop. In de editor valt alleen het profiel met dat lettertype uit, met een melding. Verminkte formulierwaarden geven 400.

**Klaar als:** browserproeven met een bestand dat alleen de juiste eerste bytes heeft dekken de publiceerstap en de editor met een tweede, gezond profiel, en een test dekt de 400.

### 22. Een eigen lettertype kan niet meer weg [workhorse]

Oppakken bij de eerste vraag erom, of samen met de opslagkeuze van item 5.

**Wat is er aan de hand:** een verkeerd geüpload bestand of een verlopen licentie blijft staan, want een trigger weigert wijzigen en verwijderen. De combinatie van naam en gewicht blijft daarmee ook bezet.

**Goed gedaan:** een beheerder verwijdert een eigen lettertype dat in geen enkel concept en geen enkele revisie staat. Wordt het wel gebruikt, dan zegt het scherm in welk profiel.

**Klaar als:** tests dekken verwijderen, weigeren bij gebruik en weigeren via een ander project.

## Recently done

- 2026-12-17, item 9, run voor de handleiding. 27 beelden met versie, route, rol en stap in `docs/reports/dki-9-handleiding/` (`0b69f82`), één run op staging, acht van acht. DKI-9 geleverd; Docs heeft DKD-46, opruimen via MY-363 en DK-836.
- 2026-12-17, item 17, [PR #14](https://github.com/bolsterdigital/dreamkit-image-creator/pull/14). Een beheerder kan per project huisstijlen maken, vergelijken en publiceren, met eigen lettertypen. Nog niet uitgerold; dat wacht op DKA-108.
- 2026-12-17, item 9, [PR #13](https://github.com/bolsterdigital/dreamkit-image-creator/pull/13). Het script voor de beelden van de handleiding en de schermnamen staan klaar; de run wacht op MY-355.
- 2026-12-17, item 16, [PR #12](https://github.com/bolsterdigital/dreamkit-image-creator/pull/12) uitgerold. Een beeld kan niet meer naar de tijdelijke proefsite `beeldproef`. Staging draait `d47ba94`.
- 2026-12-17, DKI-4 afgerond, [PR #11](https://github.com/bolsterdigital/dreamkit-image-creator/pull/11). Een redacteur zet een beeld met alt-tekst vanuit de beeldmaker in Media van het eigen project, op Mycel en WordPress.
- 2026-12-16, reorg-audit na tien merges. Geshipte claims kloppen. Items 9, 17 en 18 zijn nieuw opgenomen, item 5 is herschreven.
