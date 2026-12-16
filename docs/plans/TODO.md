# TODO

Claim werk vóór uitvoering. Top-down prioriteit. Budget 300 regels. Afgerond gaat naar `done/register.md`.

## Claimbord

- DKI-3, afronding van de gezamenlijke proef: MacBook, Claude Code, 2026-12-16.

## Open werk

### 3. Richt projecttoegang en de Portal-ingang in [flagship-review]

Zie [bouwbrief](briefs/dki-3-projecttoegang.md). DKA-87 (Auth-client en grants), DKP-47 (Portal-contract) en DKP-48 (Portal-ingang) zijn geleverd. De bouw is [gemerged](https://github.com/bolsterdigital/dreamkit-image-creator/pull/7) en [goedgekeurd](https://github.com/bolsterdigital/dreamkit-image-creator/pull/7#pullrequestreview-6361548354) voor staging op `5c316fd31c1eb1de7a996d7551058805dc177e10`. De app [draait besloten](https://github.com/bolsterdigital/dreamkit-image-creator/pull/7#issuecomment-7752524120) op die SHA, volgens het [draaiboek](../reference/staging-app.md). Open staat de gezamenlijke proef met echte accounts. Die wacht op DKA-95 bij Auth. Klaar bij bewezen toegang, weigering, projectscheiding en intrekking op staging, ook voor een project zonder website of CMS.

### 4. Proef export naar CMS’en en schrijf de handleiding [flagship-review]

Start met het Mycel-uploadpad en een lichte WordPress-koppeling. Bewijs projectscheiding, alt-tekst, terugweg en uitvalgedrag. Lever de gebruikersroute als briefing aan Dreamkit Docs.

### 5. Bereid staging en livegang voor [workhorse]

Leg domein, Coolify, backup/herstel, secrets en Plausible vast volgens het integratieoverzicht. De [hostproef](../reference/staging-host.md#5-uitgevoerde-proef-op-15-december-2026) is geslaagd en de host is op 15 december [opgeruimd](../reference/staging-host.md#6-opruiming-op-15-december-2026). De publieke vrijgave volgt na werkende login- en exportproeven.

Voorwaarde vóór de publieke vrijgave, uit de [review van PR #7](https://github.com/bolsterdigital/dreamkit-image-creator/pull/7#pullrequestreview-6361548354): zonder Basic Auth kan één anonieme bezoeker met 10.000 aanmeldpogingen de lopende aanmeldingen van anderen wegdrukken. De lengte van de bewaarde bestemming is ook niet begrensd. Klaar als een test laat zien dat zo'n stroom een lopende aanmelding heel laat en het geheugengebruik begrensd blijft. Deze wijziging raakt de sessie en krijgt `flagship-review`.

## Recently done

- 2026-12-15, DKI-3 besloten stagingstart geslaagd op `5c316fd`. Probe groen voor drie deelnemers. De proef met accounts staat open.
- 2026-12-15, [PR #7](https://github.com/bolsterdigital/dreamkit-image-creator/pull/7). DKI-3 eigen sessie en toegang per project goedgekeurd. De stagingproef staat open.
- 2026-12-15, DKI-5 hostproef geslaagd op `ad8987d`. Daarna opgeruimd. Bewijs staat in het [draaiboek](../reference/staging-host.md#6-opruiming-op-15-december-2026) en bij DKA-87.
- 2026-12-15, [PR #6](https://github.com/bolsterdigital/dreamkit-image-creator/pull/6). DKI-5 staginglabels als lijst, zodat Coolify de Compose kan starten. Toepassing en live bewijs staan open.
- 2026-12-15, [PR #5](https://github.com/bolsterdigital/dreamkit-image-creator/pull/5). DKI-5 hostconfiguratie goedgekeurd. Toepassing en live bewijs staan open.
- 2026-12-15, [PR #4](https://github.com/bolsterdigital/dreamkit-image-creator/pull/4). DKI-5 voorbereiding afgerond met stagingprobe en draaiboek.
