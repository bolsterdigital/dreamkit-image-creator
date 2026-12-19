# TODO

Claim werk vóór uitvoering. Top-down prioriteit. Budget 300 regels. Afgerond gaat naar `done/register.md`.

## Claimbord

- DKI-23, mbp, sinds 2026-12-19: [PR #19](https://github.com/bolsterdigital/dreamkit-image-creator/pull/19), naamswijziging voor de npm-publicatie, wacht op onafhankelijke review.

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

**Wat is er aan de hand:** de catalogus en de beheerschermen zijn gemerged met [PR #14](https://github.com/bolsterdigital/dreamkit-image-creator/pull/14), maar niet uitgerold. Staging draait nog `d47ba94`, met drie fictieve huisstijlen in de code. De goedgekeurde versie met lettertypen en fotolayout is `e4d2dd7a6ceb247879e8c703c095e7e013e7240a` ([PR #17](https://github.com/bolsterdigital/dreamkit-image-creator/pull/17)). Test vóór uitrol sharp op de doelarchitectuur en controleer bij de stagingproef ook logobeheer, preview en beide PNG-formaten. Zonder de beheerrol uit DKA-108 opent niemand het beheer.

**Goed gedaan:** een bevoegde beheerder vult voor een project één profiel in of importeert het, ziet een voorbeeld en publiceert een revisie. De editor leest de gepubliceerde revisie. Begin met handmatige invoer; koppelingen met Mycel, WordPress en Directus volgen apart.

**Klaar als:** de brief is gebouwd, gereviewd en op staging beproefd, en de huisstijl van de eerste echte organisatie staat via de beheerschermen in de editor, zonder codewijziging.

### DKI-23. De Mycel-editor kan de renderfuncties en bediening nog niet hergebruiken [workhorse]

Bouwbrief: [item 13, stap A](briefs/item-13-mycel-editor.md#a-gedeeld-pakket-dki-23-image-creator). Mycel heeft MY-367 voor intake en bouwt zijn eigen adapter zodra de pakketversie beschikbaar is. PR #18 is gemerged als `3e9cfd4` na onafhankelijke review. Jaap gaf 19 december toestemming voor openbare MIT-publicatie van 0.1.0. De npm-scope `@dreamkit` is al in gebruik bij swordev/dreamkit. De naam `dreamkit-image-editor` is onafhankelijk gereviewd en gemerged in [PR #19](https://github.com/bolsterdigital/dreamkit-image-creator/pull/19) (`ffa7061`); het archief uit die bron is geïnspecteerd. Vervolg: npm-aanmelding (DKI-24), publicatie en Mycel de exacte versie melden.

**Wat is er aan de hand:** de zelfstandige editor is gekoppeld aan de projectroutes en het CMS-berichtprotocol. Mycel heeft een editor nodig die met eigen huisstijlassets, mediakiezer, sessie en uploadroute werkt.

**Goed gedaan:** één MIT-gelicenseerd Svelte-pakket bevat de generieke editor en rendering. De zelfstandige app gebruikt het pakket via haar hostadapter. Een schone pakketconsument bewijst lokale rendering met de Mycel-CSP, in beide talen. Mycel krijgt een exact vastgepinde openbare pakketversie met bron en licentie.

**Klaar als:** stap A is gebouwd, onafhankelijk gereviewd en gemerged, de pakketproef en regressieproeven zijn groen, de versie is beschikbaar voor Mycel en de ontvanger heeft versie, integriteit en SHA. De Mycel-aansluiting loopt in de ontvangende repo.

### 22. Een eigen lettertype of logo kan niet meer weg [workhorse]

Oppakken bij de eerste vraag erom, of samen met de opslagkeuze van item 5.

**Wat is er aan de hand:** een verkeerd geüpload bestand of een verlopen licentie blijft staan, want een trigger weigert wijzigen en verwijderen. De combinatie van naam en gewicht blijft daarmee ook bezet. Het scherm Eigen lettertypen laat nog niet zien welk bestand de browser niet kan lezen.

**Goed gedaan:** een beheerder verwijdert een eigen lettertype of logo dat in geen enkel concept en geen enkele revisie staat. Wordt het wel gebruikt, dan zegt het scherm in welk profiel. Toon bij een onleesbaar bestand welke upload het betreft.

**Klaar als:** tests dekken voor beide soorten bestanden de melding bij een onleesbaar lettertype, verwijderen, weigeren bij gebruik en weigeren via een ander project.

## Recently done

- 2026-12-18, item 13, [bouwbrief ingebouwde Mycel-editor](briefs/item-13-mycel-editor.md). MIT-pakket en hostadapters gekozen; bouw volgt in DKI-23 en Mycel.

- 2026-12-18, item 18, [PR #17](https://github.com/bolsterdigital/dreamkit-image-creator/pull/17). Foto met tekst en projectlogo in twee formaten. Uitrol met item 17 op `e4d2dd7`.
- 2026-12-18, item 21, [PR #16](https://github.com/bolsterdigital/dreamkit-image-creator/pull/16). Een onleesbaar eigen lettertype schakelt alleen het betrokken profiel uit. De publiceerstap wacht op de browsercontrole en verminkte formulieren geven 400.
- 2026-12-17, item 20, [PR #15](https://github.com/bolsterdigital/dreamkit-image-creator/pull/15). De oefenrun van de stagingproef start weer, met register, bestemmingen en een gevulde catalogus zoals staging; een unit-test leest beide waarden uit de echte Compose.
- 2026-12-17, item 9, run voor de handleiding. 27 beelden met versie, route, rol en stap in `docs/reports/dki-9-handleiding/` (`0b69f82`), één run op staging, acht van acht. DKI-9 geleverd; Docs heeft DKD-46, opruimen via MY-363 en DK-836.
- 2026-12-17, item 17, [PR #14](https://github.com/bolsterdigital/dreamkit-image-creator/pull/14). Een beheerder kan per project huisstijlen maken, vergelijken en publiceren, met eigen lettertypen. Nog niet uitgerold; dat wacht op DKA-108.
