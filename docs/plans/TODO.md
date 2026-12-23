# TODO

Claim werk vóór uitvoering. Top-down prioriteit. Budget 300 regels. Afgerond gaat naar `done/register.md`.

## Claimbord

- **DKI-40, repo openbaar maken.** Gebouwd op branch `dki-40-open-source`, wacht op flagship-review. Tot de merge geen planning in `docs/plans` wijzigen zonder de verhuizing bij te werken, zie item 40.

## Open werk

### 40. De repo is privé en verbruikt betaalde Actions-minuten [flagship-review]

**Wat is er aan de hand:** de repo verbruikte in december 574 betaalde minuten en het Actions-budget van Bolster is vrijwel op. Jaap gaf op 23 december akkoord om de beeldmaker openbaar te maken (briefing `dreamkit-image-creator--from--bolster-admin--2026-12-23.md`).

**Goed gedaan:** de bestaande repo wordt openbaar met behoud van historie, de app onder AGPL-3.0 en het editorpakket onder MIT. Planning en operationeel bewijs staan in het privé `dreamkit-image-creator-planning`. De beoordeling van historie, afbeeldingen, PR's en logs staat in de PR.

**Klaar als:** de repo publiek is, de forkinstellingen zijn teruggelezen, een run daarna netto $0 kost in het billingrapport en een uitrol daarna is geslaagd.

### 5. De beschermde productievoorproef wacht op gezamenlijke toegangsacceptatie [workhorse]

DKA-112, DKP-59 en DINF-13 zijn geleverd, de gezamenlijke proef kan beginnen. De [beschermde TLS-probe met werkelijke toegang](../reports/item-5-productievoorproef-2026-12-21.md#dns-en-volledige-beschermde-tls-probe) is geslaagd. Gebruik probe `148e86d` met runtime `bbd5a45`. App en DB healthy. Gebruiksmeting staat uit tot de gecontroleerde proef.

- **Toegang (DKA-112):** [Auth-recept](https://github.com/bolsterdigital/Dreamkit-Auth/blob/f9d4379/docs/reference/dreamkit-image-creator.md#begeleide-productieproef-dka-112) met A/B/C en intrekkingen.
- **Portal (DKI-37):** gebruik Portal-SHA `5caac5091905675deb4e871c038926ee43dbe4a1` met het [gecorrigeerde kandidaatrecept](https://github.com/bolsterdigital/Dreamkit-Dashboard/blob/5caac5091905675deb4e871c038926ee43dbe4a1/docs/reference/image-creator.md#uitvoerbare-ge%C3%AFsoleerde-kandidaatproef-dkp-59). De echte Auth-readbacks uit de gezamenlijke run zijn vereist vóór vrijgave; fixtures tellen niet.
- **Back-up (DKI-34):** [dumps op beide doelen en herstel bewezen](../reports/item-5-productievoorproef-2026-12-21.md#eerste-geplande-back-ups-en-herstel-dki-34). Alleen de capaciteit tijdens een back-uprun is nog niet gemeten, zie BA-190 (`bolster-admin--from--dreamkit-image-creator--2026-12-23.md`).
- **Back-upbewaking (DKI-38, DINF-13):** [bewijs en herhaalrecept](https://github.com/bolsterdigital/dreamkit-infra/blob/7e3dc14a27b7d5a7881a4d193e16bea69d528f3f/docs/reports/dinf-13-backupstatus-2026-12-22.md).

**Goed gedaan:** volg het [draaiboek](../reference/production-app.md) met `livegang`. Toets Auth, Portal, echte PNG en Plausible in de gezamenlijke gecontroleerde run. Controleer BA-174 voor de meting tijdens een back-uprun en de meldingsproeven. Vereis die en Jaaps akkoord vóór vrijgave.

**Klaar als:** een redacteur via Portal inlogt en een beeld downloadt, de productieprobe slaagt, Plausible de meting ontvangt en BA-164 het volledige bewijs van DKI-34 heeft, inclusief de meting tijdens een back-uprun (`dreamkit-image-creator--from--bolster-admin--2026-12-21--3.md`).

### 9. De editor linkt nog niet naar de handleiding voor redacteuren [workhorse]

Wacht op: DKD-46. Docs heeft de [27 beelden en schermnamen](../reports/dki-9-handleiding/beelden.md) uit DKI-9.

**Wat is er aan de hand:** redacteuren kunnen vanuit de editor nog geen uitleg vinden. Docs heeft https://docs.dreamkit.eu/handleidingen/nl/beeldmaker-afbeelding-in-huisstijl/ gereserveerd. De publicatie is nog niet bevestigd.

**Goed gedaan:** na bevestiging krijgt de editor een onderstreepte tekstlink naar de handleiding waar een redacteur uitleg zoekt. Het adres bevat geen sessie- of projectgegevens. Werk de schermnamen en browserproeven bij.

**Klaar als:** de link op staging staat en een browserproef bevestigt dat hij naar de gepubliceerde pagina leidt.

### 22. Een eigen lettertype of logo kan niet meer weg [flagship-review]

Bij de eerste vraag of bij de opslagkeuze van item 5. De migratie wijzigt de verwijderbeveiliging van bestanden en kan bij een fout revisies onbruikbaar maken.

**Wat is er aan de hand:** een verkeerd bestand of een upload met verlopen licentie blijft staan. De combinatie van naam en gewicht blijft bezet. Eigen lettertypen laat niet zien welk bestand de browser niet kan lezen.

**Goed gedaan:** beheerders kunnen ongebruikte bestanden van hun eigen project verwijderen. Bij gebruik zien ze welk profiel het bestand nodig heeft. Markeer onleesbare lettertypen bij de betreffende upload.

**Klaar als:** tests voor logo’s en lettertypen verwijdering toestaan bij ongebruikte bestanden en weigeren bij verwijzingen in concepten of revisies en bij toegang vanuit een ander project. Een aparte test wijst het onleesbare lettertype aan.

## Recently done

- 2026-12-21, DKI-36. [PR #27](https://github.com/bolsterdigital/dreamkit-image-creator/pull/27#pullrequestreview-6444971904) herkent de gemeten Traefik-weigering. Hervatting volgt in item 5.
- 2026-12-21, item 29. [PR #26](https://github.com/bolsterdigital/dreamkit-image-creator/pull/26) levert de gescheiden productie-Compose en probe. [Beoordeling](https://github.com/bolsterdigital/dreamkit-image-creator/pull/26#pullrequestreview-6443267784) geslaagd. Uitrol volgt in item 5.
- 2026-12-21, item 30. [PR #23](https://github.com/bolsterdigital/dreamkit-image-creator/pull/23) meet alleen de eerste geldige preview en een aangevraagde PNG-download. [Browserproef](../reports/item-30/acceptatie.md) geslaagd. Ontvangst op productie volgt in item 5.
- 2026-12-21, item 28. [PR #22](https://github.com/bolsterdigital/dreamkit-image-creator/pull/22) scheidt de databaserechten. [Kopie en herstel](../reports/item-28/acceptatie.md) zijn onafhankelijk beproefd. De echte overdracht volgt in item 5.
- 2026-12-21, item 27. Compactere titelregelafstand [op besloten staging beproefd](../reports/item-27/acceptatie.md), 0.1.1 openbaar gepubliceerd en schone installatie geverifieerd. Mycel heeft MY-370.
