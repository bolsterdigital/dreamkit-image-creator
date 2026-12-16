# TODO

Claim werk vóór uitvoering. Top-down prioriteit. Budget 300 regels. Afgerond gaat naar `done/register.md`.

## Claimbord

- DKI-12, grens op anonieme aanmeldpogingen. [PR #8](https://github.com/bolsterdigital/dreamkit-image-creator/pull/8) wacht op onafhankelijke flagship-review.

## Open werk

### 12. Eén anonieme bezoeker kan de aanmelding van alle anderen wegdrukken [flagship-review]

Tier: raakt de sessie en de aanmelding.

**Wat is er aan de hand:** elk bezoek zonder sessie aan een projectadres bewaart een aanmeldpoging in het geheugen van de server (`signIn` in `src/lib/server/session.ts`). Bij 10.000 pogingen maakt de oudste plaats, dus een stroom anonieme bezoeken laat lopende aanmeldingen mislukken. De lengte van de bewaarde bestemming is niet begrensd. Nu dekt Basic Auth dit af. Het blokkeert de publieke vrijgave. Principe: een anonieme aanvraag mag geen gedeelde ruimte van anderen innemen. Bron: [review van PR #7](https://github.com/bolsterdigital/dreamkit-image-creator/pull/7#pullrequestreview-6361548354).

**Goed gedaan:** een lopende aanmelding hangt niet af van wat anderen doen. Voorstel: bewaar haar versleuteld in de cookie van de eigen browser, zodat er geen gedeelde opslag is. Houd state eenmalig en aan de browser gebonden, en laat twee tabbladen naast elkaar werken. Begrens de bestemming tot een bestaand projectadres.

**Klaar als:** een test laat zien dat meer dan 10.000 anonieme pogingen een lopende aanmelding heel laten en dat het geheugengebruik begrensd blijft. De bestaande proeven in `tests/access.test.ts` en `e2e/access.spec.ts` blijven groen.

### 4. Een gemaakt beeld komt nog niet in het CMS terecht [flagship-review]

Wacht op: MY-342, DK-765

Tier: de export raakt rechten en projectscheiding.

**Wat is er aan de hand:** een redacteur kan een beeld alleen downloaden en moet het zelf in de mediabibliotheek zetten. De contracten voor beide koppelingen ontbreken nog. MY-342 staat open bij `mycel`, DK-765 staat op de TODO van `dreamkit`.

**Goed gedaan:** een redacteur stuurt een beeld met alt-tekst naar het CMS van het eigen project en komt daar terug bij het nieuwe media-item. Begin met het uploadpad van Mycel, daarna een lichte WordPress-koppeling. Een uitwerksessie schrijft eerst de bouwbrief op basis van beide contracten. Staging [draait besloten](../reference/staging-app.md) en is beschikbaar voor de proef.

**Klaar als:** projectscheiding, alt-tekst, terugweg en gedrag bij uitval zijn op staging bewezen. Dreamkit Docs heeft de gebruikersroute als briefing (DKI-9).

### 5. Bereid staging en livegang voor [workhorse]

Leg domein, Coolify, backup/herstel, secrets en Plausible vast volgens het integratieoverzicht. De [hostproef](../reference/staging-host.md#5-uitgevoerde-proef-op-15-december-2026) en de loginproef (DKI-3) zijn geslaagd. De publieke vrijgave volgt na de exportproeven (item 4) en de grens op aanmeldpogingen (item 12).

## Recently done

- 2026-12-16, DKI-3 afgerond. [Gezamenlijke proef](https://github.com/bolsterdigital/dreamkit-image-creator/pull/7#issuecomment-7761946904) met echte accounts geslaagd, vijf van vijf. Staging blijft besloten draaien voor DKI-4.
- 2026-12-15, DKI-3 besloten stagingstart geslaagd op `5c316fd`. Probe groen voor drie deelnemers.
- 2026-12-15, [PR #7](https://github.com/bolsterdigital/dreamkit-image-creator/pull/7). DKI-3 eigen sessie en toegang per project goedgekeurd.
- 2026-12-15, DKI-5 hostproef geslaagd op `ad8987d`. Daarna opgeruimd. Bewijs staat in het [draaiboek](../reference/staging-host.md#6-opruiming-op-15-december-2026) en bij DKA-87.
- 2026-12-15, [PR #6](https://github.com/bolsterdigital/dreamkit-image-creator/pull/6). DKI-5 staginglabels als lijst, zodat Coolify de Compose kan starten. Toepassing en live bewijs staan open.
- 2026-12-15, [PR #5](https://github.com/bolsterdigital/dreamkit-image-creator/pull/5). DKI-5 hostconfiguratie goedgekeurd. Toepassing en live bewijs staan open.
- 2026-12-15, [PR #4](https://github.com/bolsterdigital/dreamkit-image-creator/pull/4). DKI-5 voorbereiding afgerond met stagingprobe en draaiboek.
