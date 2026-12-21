# TODO

Claim werk vóór uitvoering. Top-down prioriteit. Budget 300 regels. Afgerond gaat naar `done/register.md`.

## Claimbord

- DKI-36: mbp, herstel productieprobe, 21 december 2026.

## Open werk

### DKI-36. De productieprobe weigert Traefiks generieke 503 [flagship-review]

Blokkeert hervatting item 5. [Brief](briefs/dki-36-probe-traefik-503.md), [werkelijk bewijs](../reports/item-5-productievoorproef-2026-12-21.md#eerste-anonieme-buitenproef-en-stop).

**Wat is er aan de hand:** de bedoelde host is aantoonbaar beschermd, maar de negatieve hostproef weigert de generieke proxytekst `no available server` bij 503. De productie-app is gestopt.

**Goed gedaan:** beperk de acceptatie van die tekst tot status 503 binnen de bestaande negatieve-routeringscontrole. Test tegenproeven op appheaders, vervuilde body, andere status en credentials.

**Klaar als:** gerichte tests, CI en onafhankelijke flagship-review op de actuele SHA zijn groen en het herstel kan via item 5 worden beproefd.

### 9. De editor linkt nog niet naar de handleiding voor redacteuren [workhorse]

Wacht op: DKD-46. Docs heeft de [27 beelden en schermnamen](../reports/dki-9-handleiding/beelden.md) uit DKI-9.

**Wat is er aan de hand:** redacteuren kunnen vanuit de editor nog geen uitleg vinden. Docs heeft https://docs.dreamkit.eu/handleidingen/nl/beeldmaker-afbeelding-in-huisstijl/ gereserveerd. De publicatie is nog niet bevestigd.

**Goed gedaan:** na bevestiging krijgt de editor een onderstreepte tekstlink naar de handleiding waar een redacteur uitleg zoekt. Het adres bevat geen sessie- of projectgegevens. Werk de schermnamen en browserproeven bij.

**Klaar als:** de link op staging staat en een browserproef bevestigt dat hij naar de gepubliceerde pagina leidt.

### 5. De beschermde productievoorproef wacht op herstel [workhorse]

DKP-57 geleverd: [Portal-configuratie, proef en activeringsrecept](../reference/production-app.md#portal-dkp-57--dki-35). [Item 29](done/item-29-productiecompose.md) is goedgekeurd op `bbd5a45`. Gebruiksmeting staat standaard uit. Wacht op [PR #27](https://github.com/bolsterdigital/dreamkit-image-creator/pull/27) (onafhankelijke review en merge). [Eerste productievoorproef](../reports/item-5-productievoorproef-2026-12-21.md): build, bootstrap, gescheiden rollen, projectkopie en dump geslaagd; app gestopt, DB gezond, DNS nog afwezig. Herhaal init/kopie niet.

**Goed gedaan:** volg het [productiedraaiboek](../reference/production-app.md) met de skill `livegang`. Herhaal de capaciteitsproef BA-164/DKI-34 (`dreamkit-image-creator--from--bolster-admin--2026-12-21--3.md`). De preflight gaf 67% schijfgebruik. Meet schijf, RAM, swap, overige services en rollbackruimte vóór, tijdens en na productiebuild, runtime en eerste back-up. Meld bytes, piek en uitkomst of blokkade aan Bolster. Vereis vóór vrijgave de beschermde proef, DINF-13, herstel- en meldingsproeven en Jaaps akkoord.

**Klaar als:** een redacteur via Portal inlogt en een beeld downloadt, de productieprobe slaagt, Plausible de meting ontvangt, de eerste back-up is bevestigd en BA-164 het bewijs voor DKI-34 heeft ontvangen.

### 22. Een eigen lettertype of logo kan niet meer weg [flagship-review]

Bij de eerste vraag of bij de opslagkeuze van item 5. De migratie wijzigt de verwijderbeveiliging van bestanden en kan bij een fout revisies onbruikbaar maken.

**Wat is er aan de hand:** een verkeerd bestand of een upload met verlopen licentie blijft staan. De combinatie van naam en gewicht blijft bezet. Eigen lettertypen laat niet zien welk bestand de browser niet kan lezen.

**Goed gedaan:** beheerders kunnen ongebruikte bestanden van hun eigen project verwijderen. Bij gebruik zien ze welk profiel het bestand nodig heeft. Markeer onleesbare lettertypen bij de betreffende upload.

**Klaar als:** tests voor logo’s en lettertypen verwijdering toestaan bij ongebruikte bestanden en weigeren bij verwijzingen in concepten of revisies en bij toegang vanuit een ander project. Een aparte test wijst het onleesbare lettertype aan.

## Recently done

- 2026-12-21, item 29. [PR #26](https://github.com/bolsterdigital/dreamkit-image-creator/pull/26) levert de gescheiden productie-Compose en probe. [Beoordeling](https://github.com/bolsterdigital/dreamkit-image-creator/pull/26#pullrequestreview-6443267784) geslaagd. Uitrol volgt in item 5.
- 2026-12-21, item 30. [PR #23](https://github.com/bolsterdigital/dreamkit-image-creator/pull/23) meet alleen de eerste geldige preview en een aangevraagde PNG-download. [Browserproef](../reports/item-30/acceptatie.md) geslaagd. Ontvangst op productie volgt in item 5.
- 2026-12-21, item 28. [PR #22](https://github.com/bolsterdigital/dreamkit-image-creator/pull/22) scheidt de databaserechten. [Kopie en herstel](../reports/item-28/acceptatie.md) zijn onafhankelijk beproefd. De echte overdracht volgt in item 5.
- 2026-12-21, item 27. Compactere titelregelafstand [op besloten staging beproefd](../reports/item-27/acceptatie.md), 0.1.1 openbaar gepubliceerd en schone installatie geverifieerd. Mycel heeft MY-370.
- 2026-12-21, item 17 en DKI-26. Jaap bevestigde de eerste gepubliceerde [Dreamkit-huisstijl in de editor](done/item-17-huisstijl.md#eerste-echte-huisstijl-op-21-december-2026). Beheerhandleiding overgedragen via DKD-48.
