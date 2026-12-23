# TODO

Claim werk vóór uitvoering. Top-down prioriteit. Budget 300 regels. Afgerond gaat naar `done/register.md`.

## Claimbord

- item 5 (alleen DKI-34): mbp, 2026-12-23, back-up- en capaciteitsmeting.

## Open werk

### 5. De beschermde productievoorproef wacht op gezamenlijke toegangsacceptatie [workhorse]

Wacht op: DKA-112 en DKP-59. DINF-19 geleverd. De [beschermde TLS-probe met werkelijke toegang](../reports/item-5-productievoorproef-2026-12-21.md#dns-en-volledige-beschermde-tls-probe) is geslaagd, alle elf routes en twintig negatieve controles. Gebruik probe `148e86d` met runtime `bbd5a45`. App en DB healthy, correcte productieclient/callback/scopes. [Portal is voorbereid](../reference/production-app.md#portal-dkp-57--dki-35). DKA-112 levert een gecontroleerd proefaccountrecept met A/B/C, intrekkingen en mailbewijs. DKP-59 levert een geïsoleerde Portal-kandidaatproef met de echte Auth-readbacks. Gebruiksmeting staat uit tot de gecontroleerde proef.

**Goed gedaan:** volg het [draaiboek](../reference/production-app.md) met `livegang`. Toets Auth, Portal, echte PNG en Plausible in de gezamenlijke gecontroleerde run. Controleer BA-174 voor de eerste back-up en meldingsproeven. Vereis herstel, DINF-13 en Jaaps akkoord vóór vrijgave.

**Klaar als:** een redacteur via Portal inlogt en een beeld downloadt, de productieprobe slaagt, Plausible de meting ontvangt en BA-164 het bewijs van DKI-34 heeft, inclusief de eerste back-up (`dreamkit-image-creator--from--bolster-admin--2026-12-21--3.md`).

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
