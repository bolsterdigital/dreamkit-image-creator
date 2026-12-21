# TODO

Claim werk vóór uitvoering. Top-down prioriteit. Budget 300 regels. Afgerond gaat naar `done/register.md`.

## Claimbord

- Item 27, mbp, sinds 2026-12-21. [PR #21](https://github.com/bolsterdigital/dreamkit-image-creator/pull/21) is onafhankelijk gereviewd en gemerged (`a05f171`). [Lokale proef](../reports/item-27/acceptatie.md#onafhankelijke-review-en-lokale-proef-met-de-echte-huisstijl-21-december) met Dreamkit revisie 1 geslaagd. Publicatie wacht op npm-aanmelding, staginguitrol op Touch-ID.

## Open werk

### 27. De regels van een grote titel staan te ver uit elkaar [workhorse]

**Wat is er aan de hand:** Jaap zag in de eerste echte Dreamkit-voorbeeldkaart op staging te veel wit tussen de regels van een grote titel. De nieuwe renderer met compactere regelafstand is gemerged. Publicatie en stagingproef volgen nog.

**Goed gedaan:** volg de [bouwbrief](briefs/item-27-titelregelafstand.md), vergelijk de echte uitvoer met een kleinere regelafstand en toets de lettertypen, lange teksten en kaartformaten. De algemene ontwerpregel staat in `ui-action-layout`.

**Klaar als:** de gereviewde beelden laten compacte, leesbare meerregelige titels zien; preview en PNG blijven gelijk en dezelfde pakketrenderer is op staging en voor Mycel beschikbaar.

### 28. De app heeft nog te ruime databaserechten [flagship-review]

**Wat is er aan de hand:** staging gebruikt een superuser voor migraties en normale aanvragen. Productie vraagt een eigen beperkte runtime-rol en een veilige overdracht van uitsluitend het echte Dreamkit-profiel.

**Goed gedaan:** [bouwbrief](briefs/item-28-productiedatabase.md). Splits migratie van runtime, ontwerp en toets consistente projectkopie uit staging, houd de catalogus in Postgres.

**Klaar als:** rechten, interoperabiliteit, projectkopie en herstel zijn beproefd en onafhankelijk door het flagship beoordeeld.

### 30. De beeldmaker heeft nog geen gebruiksmeting [flagship-review]

**Wat is er aan de hand:** de eerste productie-uitrol vraagt een geaggregeerde gebruiksmeting, met een gecontroleerde gegevensgrens naar Plausible.

**Goed gedaan:** volg de [bouwbrief](briefs/item-30-gebruiksmeting.md). Bereid de integratie voor, gebruik het sitecontract van DINF-12 en test ook staging en foutpaden.

**Klaar als:** onafhankelijk beoordeelde browserproef bevestigt alleen de vaste pageview en succesvolle download zonder gegevens van project, account of inhoud; de werkelijke ontvangst volgt in item 5.

### 29. Er is nog geen afzonderlijke productie-Compose en probe [flagship-review]

Wacht op: DKA-111 en item 28.

**Goed gedaan:** [bouwbrief](briefs/item-29-productiecompose.md). Productie krijgt eigen resources, credentials, projectregister en probe, zonder stagingdata of -routes. Neem de goedgekeurde versie met gebruiksmeting op in de productieproef.

**Klaar als:** de configuratie en probe zijn onafhankelijk door het flagship beoordeeld en de exacte SHA kan volgens het draaiboek worden toegepast.

### 9. De editor linkt nog niet naar de handleiding voor redacteuren [workhorse]

Wacht op: DKD-46. Docs heeft de [27 beelden en schermnamen](../reports/dki-9-handleiding/beelden.md) uit DKI-9.

**Wat is er aan de hand:** redacteuren kunnen vanuit de editor nog geen uitleg vinden. Docs heeft https://docs.dreamkit.eu/handleidingen/nl/beeldmaker-afbeelding-in-huisstijl/ gereserveerd. De publicatie is nog niet bevestigd.

**Goed gedaan:** na bevestiging krijgt de editor een onderstreepte tekstlink naar de handleiding waar een redacteur uitleg zoekt. Het adres bevat geen sessie- of projectgegevens. Werk de schermnamen en browserproeven bij.

**Klaar als:** de link op staging staat en een browserproef bevestigt dat hij naar de gepubliceerde pagina leidt.

### 5. De beeldmaker draait alleen op besloten staging [workhorse]

**Wat is er aan de hand:** twee proefprojecten en Dreamkit staan achter een extra wachtwoord. De [hostproef](../reference/staging-host.md#5-uitgevoerde-proef-op-15-december-2026) en loginproef zijn geslaagd. Productieadres, productieclient en gebruiksmeting ontbreken.

**Goed gedaan:** volg het [productiedraaiboek](../reference/production-app.md) met de skill `livegang`. Wacht op items 27, 28, 29 en 30 en de voorbereidingsbriefings DINF-12 (DNS en Plausible), BA-163 (Coolify en backups), DKA-111 (productieclient) en DKP-57 (Portal-ingang). Eerste productieproject is Dreamkit; de catalogus blijft in Postgres met de bestaande off-host back-upketen. Vóór vrijgave volgen de productieproef, restore, notificaties en Jaaps akkoord.

**Klaar als:** het draaiboek is uitgevoerd, de probe groen is op productie, een echte redacteur vanuit Portal zich daar heeft aangemeld en een beeld heeft gedownload, de meting zichtbaar is en de eerste back-upcyclus is bevestigd.

### 22. Een eigen lettertype of logo kan niet meer weg [flagship-review]

Bij de eerste vraag of bij de opslagkeuze van item 5. De migratie wijzigt de verwijderbeveiliging van bestanden en kan bij een fout revisies onbruikbaar maken.

**Wat is er aan de hand:** een verkeerd bestand of een upload met verlopen licentie blijft staan. De combinatie van naam en gewicht blijft bezet. Eigen lettertypen laat niet zien welk bestand de browser niet kan lezen.

**Goed gedaan:** beheerders kunnen ongebruikte bestanden van hun eigen project verwijderen. Bij gebruik zien ze welk profiel het bestand nodig heeft. Markeer onleesbare lettertypen bij de betreffende upload.

**Klaar als:** tests voor logo’s en lettertypen verwijdering toestaan bij ongebruikte bestanden en weigeren bij verwijzingen in concepten of revisies en bij toegang vanuit een ander project. Een aparte test wijst het onleesbare lettertype aan.

## Recently done

- 2026-12-21, item 17 en DKI-26. Jaap bevestigde de eerste gepubliceerde [Dreamkit-huisstijl in de editor](done/item-17-huisstijl.md#eerste-echte-huisstijl-op-21-december-2026). Beheerhandleiding overgedragen via DKD-48.

- 2026-12-20, item 17, [PR #20](https://github.com/bolsterdigital/dreamkit-image-creator/pull/20). Dreamkit staat op [staging](../reference/staging-app.md) zonder CMS-bestemming.
- 2026-12-20, item 17. [Stagingproef met twee proefprojecten](done/item-17-huisstijl.md) geslaagd, inclusief logo en fotokaart.
- 2026-12-19, DKI-23 en DKI-24. [dreamkit-image-editor@0.1.0](../reports/dki-23/acceptatie.md#publicatie-19-december-2026) gepubliceerd onder MIT en geverifieerd. Mycel heeft MY-369 naast MY-367.
- 2026-12-18, item 13. [Bouwbrief ingebouwde Mycel-editor](done/item-13-mycel-editor.md) afgerond.
