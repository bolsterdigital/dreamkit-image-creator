# TODO

Claim werk vóór uitvoering. Top-down prioriteit. Budget 300 regels. Afgerond gaat naar `done/register.md`.

## Claimbord

- Item 17, mbp, sinds 2026-12-17: gebouwd in [PR #14](https://github.com/bolsterdigital/dreamkit-image-creator/pull/14), wacht op flagship-review. Uitrol en stagingproef wachten op DKA-108, project `dreamkit` op DKA-109.
- Item 9, mbp, sinds 2026-12-17: het script is gemerged met [PR #13](https://github.com/bolsterdigital/dreamkit-image-creator/pull/13). De run wacht op de uitnodigingen van `mycel` (MY-355, na MY-353).

## Open werk

### 9. Dreamkit Docs kan de handleiding voor de beeldmaker nog niet schrijven [workhorse]

Briefing DKI-9: `dreamkit-image-creator--from--dreamkit-docs--2026-12-15.md`. Het script en de labels zijn gemerged met [PR #13](https://github.com/bolsterdigital/dreamkit-image-creator/pull/13) (`2e88165`): `e2e/staging/beelden.ts`, [schermnamen](../reference/schermnamen.md) en [draaiboek § 6](../reference/staging-app.md#6-beelden-voor-de-handleiding). Nog te doen: één run met nieuwe accounts van Auth (één Touch-ID), twee nieuwe uitnodigingen van `mycel` (MY-355) en nieuwe deelnemerstoegang op de host. De Portal-tegel wordt niet gefotografeerd, want aanmelden bij Portal maakt daar een gebruiker.

**Wat is er aan de hand:** Docs heeft twee helpadressen gereserveerd, een voor de redacteur en een voor de beheerder van de huisstijl. Zonder schermnamen en beelden van de werkende pilot blijven die pagina's leeg, en de beeldmaker linkt er nog niet heen.

**Goed gedaan:** Docs krijgt met een briefing de schermnamen, labels en beelden van de redacteursroute: ingang, Portal-tegel (alleen als label), editor, export en het opgeslagen beeld in Mycel en in WordPress, met versie, route, rol en stap per beeld. Voor het beheer van de huisstijl meldt de briefing dat die route nog niet bestaat (item 17).

**Klaar als:** Docs heeft die briefing en het bewijs staat bij DKI-9. De editor linkt naar het helpadres voor redacteuren zodra Docs de pagina heeft gepubliceerd.

### 5. De beeldmaker draait alleen besloten, met fictieve organisaties [workhorse]

Voor een eerste echte organisatie is ook item 17 nodig.

**Wat is er aan de hand:** staging zit achter een extra wachtwoord en kent alleen twee synthetische projecten. Er is geen productieadres, geen productieclient bij Dreamkit ID en geen meting van gebruik. De [hostproef](../reference/staging-host.md#5-uitgevoerde-proef-op-15-december-2026) en de loginproef (DKI-3) zijn geslaagd, dus de techniek staat de livegang niet in de weg.

**Goed gedaan:** een draaiboek voor productie, naast dat voor [staging](../reference/staging-app.md), met domein, Coolify-app, eigen client en callback, geheimen, Plausible, meldingen en terugweg. Back-ups horen erin: sinds item 17 bewaart de app de huisstijlcatalogus en eigen lettertypen in Postgres ([stagingdraaiboek § 7](../reference/staging-app.md#7-database-eerste-vulling-back-up-en-terugzetten)). Volg de skill `livegang` en [stap 5 van de uitrolvolgorde](../reference/integrations.md#uitrolvolgorde).

**Klaar als:** het draaiboek is uitgevoerd, de probe is groen op het productieadres, en een echte redacteur heeft zich daar aangemeld en een beeld gedownload.

### 17. Een echte organisatie kan haar huisstijl nog niet in de beeldmaker krijgen [flagship-review]

Tier: bepaalt per project wie een huisstijl mag lezen en wijzigen. Gaat vóór item 18 (Jaap, 17 december). Bouwbrief: [item-17-huisstijl.md](briefs/item-17-huisstijl.md). Jaap koos in Dash ([Huisstijlbeheer: vier keuzes voor item 17](https://dash-links.jaapstronks.nl/open/document/dreamkit-image-creator-item-17-keuzes)) het advies, plus eigen fontbestanden met licentie. Dreamkit Auth levert de beheerrol voor de stagingproef (DKA-108) en het project `dreamkit` met Jaap als beheerder (DKA-109).

**Wat is er aan de hand:** de drie huisstijlen staan als fictieve bestanden in de code (`fixtures/brands/`, `src/lib/server/projects.ts`). Een nieuwe organisatie of een andere kleur vraagt nu een codewijziging en een uitrol. Het [huisstijlcontract](../reference/brand-profile.md) beschrijft een catalogus met bronnen en vaste revisies, maar die is niet gebouwd.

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

## Recently done

- 2026-12-17, item 9, [PR #13](https://github.com/bolsterdigital/dreamkit-image-creator/pull/13). Het script voor de beelden van de handleiding en de schermnamen staan klaar; de run wacht op MY-355.
- 2026-12-17, item 16, [PR #12](https://github.com/bolsterdigital/dreamkit-image-creator/pull/12) uitgerold. Een beeld kan niet meer naar de tijdelijke proefsite `beeldproef`. Staging draait `d47ba94`.
- 2026-12-17, DKI-4 afgerond, [PR #11](https://github.com/bolsterdigital/dreamkit-image-creator/pull/11). Een redacteur zet een beeld met alt-tekst vanuit de beeldmaker in Media van het eigen project, op Mycel en WordPress.
- 2026-12-16, reorg-audit na tien merges. Geshipte claims kloppen. Items 9, 17 en 18 zijn nieuw opgenomen, item 5 is herschreven.
- 2026-12-16, DKI-4 stap D, [PR #10](https://github.com/bolsterdigital/dreamkit-image-creator/pull/10) uitgerold als `6afed2a9`, met een Mycel- en een WordPress-bestemming per project.
