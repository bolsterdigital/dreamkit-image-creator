# TODO

Claim werk vóór uitvoering. Top-down prioriteit. Budget 300 regels. Afgerond gaat naar `done/register.md`.

## Claimbord

Vrij.

## Open werk

### 4. Een gemaakt beeld komt nog niet in het CMS terecht [flagship-review] → [bouwbrief](briefs/dki-4-beeld-naar-cms.md)

Tier: de export raakt rechten en projectscheiding.

**Wat is er aan de hand:** een redacteur kan een beeld alleen downloaden en moet het zelf in de mediabibliotheek zetten. De alt-tekst gaat daarbij verloren.

**Goed gedaan:** een redacteur opent de beeldmaker vanuit Media, kiest **Zet in Media** en vindt het beeld met alt-tekst terug in het CMS van het eigen project. Mycel en WordPress gebruiken hetzelfde [berichtcontract](../reference/cms-export.md). De export in de editor is klaar ([PR #9](https://github.com/bolsterdigital/dreamkit-image-creator/pull/9)). De CMS-pagina's in Mycel (MY-346) en WordPress (DK-801) zijn klaar, elk met twee proefsites. De bestemmingen staan op `main` ([PR #10](https://github.com/bolsterdigital/dreamkit-image-creator/pull/10)). Nu volgen de uitrol en de stagingproef (stap D).

**Klaar als:** projectscheiding, alt-tekst, terugweg en gedrag bij uitval zijn op staging bewezen voor beide CMS'en. Dreamkit Docs heeft de gebruikersroute als briefing (DKI-9).

### 5. Bereid staging en livegang voor [workhorse]

Leg domein, Coolify, backup/herstel, secrets en Plausible vast volgens het integratieoverzicht. De [hostproef](../reference/staging-host.md#5-uitgevoerde-proef-op-15-december-2026) en de loginproef (DKI-3) zijn geslaagd. De publieke vrijgave volgt na de exportproeven (item 4).

### 13. Een Mycel-redacteur moet het CMS uit om een beeld te maken [workhorse]

Nog niet starten. Wacht op een geslaagde proef van item 4 en een fotolayout in de editor.

**Wat is er aan de hand:** DKI-4 opent de beeldmaker in een tweede venster. Het [productplan](https://dash-links.jaapstronks.nl/open/document/dreamkit-image-creation-kit) wil dat de redacteur in Mycel blijft en een foto uit de eigen bibliotheek kiest. Nu vraagt het ook een rol in Dreamkit ID per redacteur.

**Goed gedaan:** de editor is een gedeeld pakket dat in de Mycel-pagina onder Media draait, met de huisstijl en foto's van de site. Het pakket heeft een licentie die bij AGPL past, kent de lettertypen uit de Mycel-catalogus en werkt binnen het beveiligingsbeleid van het beheer. De eisen staan in het [Mycel-contract](https://github.com/bolsterdigital/mycel-planning/blob/5bee4add2f93c18608b81358816e24fc5a61ad5a/reference/beeldmaker-contract.md).

**Klaar als:** er ligt een bouwbrief met gekozen licentie en pakketgrens, op basis van wat redacteuren in de proef van item 4 hinderde.

### 16. Een opgeruimde proefsite blijft geregistreerd als plek waar een beeld heen mag [flagship-review]

Nog niet starten. Wacht op een geslaagde stagingproef van item 4.

Tier: de bestemmingen bepalen waar een beeld heen mag.

**Wat is er aan de hand:** `beeldproef.staging.dreamkit.eu` is een tijdelijke WordPress-site. Dreamkit verwijdert hem na de proef (DK-819), maar de origin staat dan nog bij `pilot-atelier` in `deploy/staging/compose.yaml`. Komt er later iets anders op die naam, dan mag een beeld daarheen.

**Goed gedaan:** Compose noemt alleen sites die bestaan. De bestemming gaat eruit en is uitgerold voordat Dreamkit de site verwijdert, of `pilot-atelier` krijgt een blijvende WordPress-site.

**Klaar als:** `grep beeldproef deploy/staging/compose.yaml` niets geeft en staging op die versie draait.

## Recently done

- 2026-12-16, [PR #10](https://github.com/bolsterdigital/dreamkit-image-creator/pull/10). DKI-4 stap D, beide projecten hebben in Compose een Mycel- en een WordPress-bestemming. Nog niet uitgerold.
- 2026-12-16, [PR #9](https://github.com/bolsterdigital/dreamkit-image-creator/pull/9). DKI-4 stap A, een redacteur kan een beeld met alt-tekst vanuit de editor in Media zetten. Nog niet uitgerold.
- 2026-12-16, [PR #8](https://github.com/bolsterdigital/dreamkit-image-creator/pull/8). DKI-12 anonieme bezoekers kunnen een lopende aanmelding niet meer wegdrukken. Staging draait op `e2827b0`.
- 2026-12-16, DKI-3 afgerond. [Gezamenlijke proef](https://github.com/bolsterdigital/dreamkit-image-creator/pull/7#issuecomment-7761946904) met echte accounts geslaagd, vijf van vijf. Staging blijft besloten draaien voor DKI-4.
- 2026-12-15, DKI-3 besloten stagingstart geslaagd op `5c316fd`. Probe groen voor drie deelnemers.
