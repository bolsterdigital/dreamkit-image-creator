# TODO

Claim werk vóór uitvoering. Top-down prioriteit. Budget 300 regels. Afgerond gaat naar `done/register.md`.

## Claimbord

- Item 29 - op mbp - `item-29-productiecompose` - [PR #26](https://github.com/bolsterdigital/dreamkit-image-creator/pull/26), herstel gepusht (`bbd5a45`), [CI groen](https://github.com/bolsterdigital/dreamkit-image-creator/actions/runs/50828106166), wacht op onafhankelijke flagship-review.

## Open werk

### 29. Er is nog geen afzonderlijke productie-Compose en probe [flagship-review]

DKA-111 geleverd op 21 december.

**Goed gedaan:** [bouwbrief](briefs/item-29-productiecompose.md). Productie krijgt eigen resources, credentials, projectregister en probe, zonder stagingdata of -routes. Neem de goedgekeurde versie met gebruiksmeting op in de productieproef.

**Klaar als:** de configuratie en probe zijn onafhankelijk door het flagship beoordeeld en de exacte SHA kan volgens het draaiboek worden toegepast.

### 9. De editor linkt nog niet naar de handleiding voor redacteuren [workhorse]

Wacht op: DKD-46. Docs heeft de [27 beelden en schermnamen](../reports/dki-9-handleiding/beelden.md) uit DKI-9.

**Wat is er aan de hand:** redacteuren kunnen vanuit de editor nog geen uitleg vinden. Docs heeft https://docs.dreamkit.eu/handleidingen/nl/beeldmaker-afbeelding-in-huisstijl/ gereserveerd. De publicatie is nog niet bevestigd.

**Goed gedaan:** na bevestiging krijgt de editor een onderstreepte tekstlink naar de handleiding waar een redacteur uitleg zoekt. Het adres bevat geen sessie- of projectgegevens. Werk de schermnamen en browserproeven bij.

**Klaar als:** de link op staging staat en een browserproef bevestigt dat hij naar de gepubliceerde pagina leidt.

### 5. De beeldmaker draait alleen op besloten staging [workhorse]

**Wat is er aan de hand:** twee proefprojecten en Dreamkit staan achter een extra wachtwoord. De [hostproef](../reference/staging-host.md#5-uitgevoerde-proef-op-15-december-2026) en loginproef zijn geslaagd. DINF-12 en BA-163 zijn geleverd: productieadres, Plausible-site, routerinventaris en back-up-/herstelrecept staan in het draaiboek. DKA-111 is geleverd. DKI-32 en DKI-33 bevatten de bevestigde waarden, DKI-34 de preflight op 67% schijfgebruik (11,92 GiB vrij). De ontvangst- en echte buildproef ontbreken. Meting staat standaard uit.

**Goed gedaan:** volg het [productiedraaiboek](../reference/production-app.md) met de skill `livegang`. Wacht op item 29 en DKP-57 (Portal-ingang). Volg de capaciteitsproef BA-164/DKI-34 (`dreamkit-image-creator--from--bolster-admin--2026-12-21--3.md`) met herhaalde preflight en metingen voor, tijdens en na productiebuild/runtime en de eerste backup, meld bytes/piek en restblokkade of geslaagd terug aan Bolster. Controleer ook DINF-13 (onafhankelijke backupbewaking vóór vrijgave). Dreamkit start met Postgres en de bestaande off-host back-ups. Vóór vrijgave volgen de productieproef, restore, notificaties en Jaaps akkoord.

**Klaar als:** het draaiboek is uitgevoerd, de probe groen is op productie, een echte redacteur vanuit Portal zich daar heeft aangemeld en een beeld heeft gedownload, de meting zichtbaar is en de eerste back-upcyclus is bevestigd. Voor DKI-34 zijn schijf/RAM/swap, draaiende services en ruimte voor een vorige release vóór, tijdens en na de build en eerstvolgende backup gemeten en aan BA-164 teruggegeven, inclusief eventuele restblokkade.

### 22. Een eigen lettertype of logo kan niet meer weg [flagship-review]

Bij de eerste vraag of bij de opslagkeuze van item 5. De migratie wijzigt de verwijderbeveiliging van bestanden en kan bij een fout revisies onbruikbaar maken.

**Wat is er aan de hand:** een verkeerd bestand of een upload met verlopen licentie blijft staan. De combinatie van naam en gewicht blijft bezet. Eigen lettertypen laat niet zien welk bestand de browser niet kan lezen.

**Goed gedaan:** beheerders kunnen ongebruikte bestanden van hun eigen project verwijderen. Bij gebruik zien ze welk profiel het bestand nodig heeft. Markeer onleesbare lettertypen bij de betreffende upload.

**Klaar als:** tests voor logo’s en lettertypen verwijdering toestaan bij ongebruikte bestanden en weigeren bij verwijzingen in concepten of revisies en bij toegang vanuit een ander project. Een aparte test wijst het onleesbare lettertype aan.

## Recently done

- 2026-12-21, item 30. [PR #23](https://github.com/bolsterdigital/dreamkit-image-creator/pull/23) meet alleen de eerste geldige preview en een aangevraagde PNG-download. [Browserproef](../reports/item-30/acceptatie.md) geslaagd. Ontvangst op productie volgt in item 5.
- 2026-12-21, item 28. [PR #22](https://github.com/bolsterdigital/dreamkit-image-creator/pull/22) scheidt de databaserechten. [Kopie en herstel](../reports/item-28/acceptatie.md) zijn onafhankelijk beproefd. De echte overdracht volgt in item 5.
- 2026-12-21, item 27. Compactere titelregelafstand [op besloten staging beproefd](../reports/item-27/acceptatie.md), 0.1.1 openbaar gepubliceerd en schone installatie geverifieerd. Mycel heeft MY-370.
- 2026-12-21, item 17 en DKI-26. Jaap bevestigde de eerste gepubliceerde [Dreamkit-huisstijl in de editor](done/item-17-huisstijl.md#eerste-echte-huisstijl-op-21-december-2026). Beheerhandleiding overgedragen via DKD-48.
- 2026-12-20, item 17, [PR #20](https://github.com/bolsterdigital/dreamkit-image-creator/pull/20). Dreamkit staat op [staging](../reference/staging-app.md) zonder CMS-bestemming.
