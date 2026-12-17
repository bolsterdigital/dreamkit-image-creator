# TODO

Claim werk vóór uitvoering. Top-down prioriteit. Budget 300 regels. Afgerond gaat naar `done/register.md`.

## Claimbord

- Item 16, [PR #12](https://github.com/bolsterdigital/dreamkit-image-creator/pull/12) wacht op flagship-review, daarna uitrol en `note` op DK-832.

## Open werk

### 16. Een opgeruimde proefsite blijft geregistreerd als plek waar een beeld heen mag [flagship-review]

PR #12 wacht op flagship-review. Zet na de uitrol een `note` met de SHA op DK-832 (`dreamkit--from--dreamkit-image-creator--2026-12-17.md`). Pas dan verwijdert Dreamkit de site.

Tier: de bestemmingen bepalen waar een beeld heen mag.

**Wat is er aan de hand:** `beeldproef.staging.dreamkit.eu` is een tijdelijke WordPress-site. Dreamkit verwijdert hem na de proef (DK-819), maar de origin staat dan nog bij `pilot-atelier` in `deploy/staging/compose.yaml`. Komt er later iets anders op die naam, dan mag een beeld daarheen.

**Goed gedaan:** Compose noemt alleen sites die bestaan. De bestemming gaat eruit en is uitgerold voordat Dreamkit de site verwijdert, of `pilot-atelier` krijgt een blijvende WordPress-site. Het proefscript `e2e/staging/run.ts` verwacht nu nog beide WordPress-sites en gaat mee in dezelfde PR.

**Klaar als:** `grep beeldproef deploy/staging/compose.yaml` niets geeft en staging op die versie draait.

### 9. Dreamkit Docs kan de handleiding voor de beeldmaker nog niet schrijven [workhorse]

Startbaar. Briefing DKI-9: `dreamkit-image-creator--from--dreamkit-docs--2026-12-15.md`. Voor de beelden zijn nodig: nieuwe accounts via het commando van Auth (één Touch-ID), twee nieuwe uitnodigingen van `mycel` voor dezelfde adressen, en nieuwe deelnemerstoegang op de host ([draaiboek § 2](../reference/staging-app.md#2-voorbereiden)). Gebruik voor WordPress `wortelschot`, want `beeldproef` verdwijnt na item 16.

**Wat is er aan de hand:** Docs heeft twee helpadressen gereserveerd, een voor de redacteur en een voor de beheerder van de huisstijl. Zonder schermnamen en beelden van de werkende pilot blijven die pagina's leeg, en de beeldmaker linkt er nog niet heen.

**Goed gedaan:** Docs krijgt met een briefing de schermnamen, labels en beelden van de redacteursroute: ingang, Portal-tegel, editor, export en het opgeslagen beeld in Mycel en in WordPress, met versie, route, rol en stap per beeld. Voor het beheer van de huisstijl meldt de briefing dat die route nog niet bestaat (item 17).

**Klaar als:** Docs heeft die briefing en het bewijs staat bij DKI-9. De editor linkt naar het helpadres voor redacteuren zodra Docs de pagina heeft gepubliceerd.

**Gaat mee als je `e2e/staging/` hiervoor gebruikt** ([review van PR #11](https://github.com/bolsterdigital/dreamkit-image-creator/pull/11#pullrequestreview-6389099399)): een mislukte stap krijgt een andere exitcode dan 1, want 1 betekent bij Auth dat het opruimen niet bevestigd is. Een herstelde stap telt niet meer als mislukt. `rol-weg` kan opnieuw nadat de rol al weg is. `--rehearse` negeert certificaatfouten alleen voor de lokale beeldmaker.

### 5. De beeldmaker draait alleen besloten, met fictieve organisaties [workhorse]

Voor een eerste echte organisatie is ook item 17 nodig.

**Wat is er aan de hand:** staging zit achter een extra wachtwoord en kent alleen twee synthetische projecten. Er is geen productieadres, geen productieclient bij Dreamkit ID en geen meting van gebruik. De [hostproef](../reference/staging-host.md#5-uitgevoerde-proef-op-15-december-2026) en de loginproef (DKI-3) zijn geslaagd, dus de techniek staat de livegang niet in de weg.

**Goed gedaan:** een draaiboek voor productie, naast dat voor [staging](../reference/staging-app.md), met domein, Coolify-app, eigen client en callback, geheimen, Plausible, meldingen en terugweg. Back-ups horen erin zodra de app iets bewaart; nu bewaart zij niets. Volg de skill `livegang` en [stap 5 van de uitrolvolgorde](../reference/integrations.md#uitrolvolgorde).

**Klaar als:** het draaiboek is uitgevoerd, de probe is groen op het productieadres, en een echte redacteur heeft zich daar aangemeld en een beeld gedownload.

### 17. Een echte organisatie kan haar huisstijl nog niet in de beeldmaker krijgen [flagship-review]

Tier: bepaalt per project wie een huisstijl mag lezen en wijzigen. Eerst een bouwbrief.

**Wat is er aan de hand:** de drie huisstijlen staan als fictieve bestanden in de code (`fixtures/brands/`, `src/lib/server/projects.ts`). Een nieuwe organisatie of een andere kleur vraagt nu een codewijziging en een uitrol. Het [huisstijlcontract](../reference/brand-profile.md) beschrijft een catalogus met bronnen en vaste revisies, maar die is niet gebouwd.

**Goed gedaan:** een bevoegde beheerder vult voor een project één profiel in of importeert het, ziet een voorbeeld en publiceert een revisie. De editor leest de gepubliceerde revisie. Begin met handmatige invoer; koppelingen met Mycel, WordPress en Directus volgen apart.

**Klaar als:** een bouwbrief legt opslag, beheerrecht, fontrechten en de eerste bron vast. Daarna is het item af als een tweede echte huisstijl zonder codewijziging in de editor staat.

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

- 2026-12-17, DKI-4 afgerond, [PR #11](https://github.com/bolsterdigital/dreamkit-image-creator/pull/11). Een redacteur zet een beeld met alt-tekst vanuit de beeldmaker in Media van het eigen project, op Mycel en WordPress.
- 2026-12-16, reorg-audit na tien merges. Geshipte claims kloppen. Items 9, 17 en 18 zijn nieuw opgenomen, item 5 is herschreven.
- 2026-12-16, DKI-4 stap D, [PR #10](https://github.com/bolsterdigital/dreamkit-image-creator/pull/10) uitgerold. Staging draait `6afed2a9` met een Mycel- en een WordPress-bestemming per project.
- 2026-12-16, [PR #9](https://github.com/bolsterdigital/dreamkit-image-creator/pull/9). DKI-4 stap A, een redacteur kan een beeld met alt-tekst vanuit de editor in Media zetten.
- 2026-12-16, [PR #8](https://github.com/bolsterdigital/dreamkit-image-creator/pull/8). DKI-12 anonieme bezoekers kunnen een lopende aanmelding niet meer wegdrukken.
