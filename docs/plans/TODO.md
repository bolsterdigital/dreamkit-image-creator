# TODO

Claim werk vóór uitvoering. Top-down prioriteit. Budget 300 regels. Afgerond gaat naar `done/register.md`.

## Claimbord

Geen actieve claims.

## Open werk

### 3. Richt projecttoegang en de Portal-ingang in [flagship-review]

Zie [bouwbrief](briefs/dki-3-projecttoegang.md). DKP-47 heeft het Portal-contract geleverd. Uitvoer wacht op DKA-87 (Auth-stagingclient en grants). DKP-48 levert parallel de Portal-ingang op staging. Klaar bij bewezen toegang, weigering, projectscheiding en intrekking op staging, ook voor een project zonder website of CMS.

### 4. Proef export naar CMS’en en schrijf de handleiding [flagship-review]

Start met het Mycel-uploadpad en een lichte WordPress-koppeling. Bewijs projectscheiding, alt-tekst, terugweg en uitvalgedrag. Lever de gebruikersroute als briefing aan Dreamkit Docs.

### 5. Bereid staging en livegang voor [workhorse]

Leg domein, Coolify, backup/herstel, secrets en Plausible vast volgens het integratieoverzicht. De [hostbrief](briefs/dki-5-host.md) heeft tier `flagship-review`. De besloten Coolify-app staat gestopt op de [goedgekeurde configuratie](../reference/staging-host.md) op SHA `b682c4447c73a08906f01556f052e86868ee8aa7`. BA-148 verwerkt de repo-eigen deploy key in het register. Auth heeft de listener via DKA-89 geplaatst. De hash en bestandsmodus zijn op de host gecontroleerd. De eerste appstart mislukte op 15 december op de labelvorm en is teruggedraaid. De [hostproef](../reference/staging-probe.md) wacht op flagship-review van [PR #6](https://github.com/bolsterdigital/dreamkit-image-creator/pull/6). Leg de live metingen vast vóór registratie. De publieke vrijgave volgt na werkende login- en exportproeven.

## Recently done

- 2026-12-15, [PR #5](https://github.com/bolsterdigital/dreamkit-image-creator/pull/5). DKI-5 hostconfiguratie goedgekeurd. Toepassing en live bewijs staan open.
- 2026-12-15, [PR #4](https://github.com/bolsterdigital/dreamkit-image-creator/pull/4). DKI-5 voorbereiding afgerond met stagingprobe en draaiboek.
- 2026-12-15, [PR #3](https://github.com/bolsterdigital/dreamkit-image-creator/pull/3). DKI-6 stagingroutes en beheer vastgelegd. DKP-49 bevestigde daarna beide projectsleutels.
- 2026-12-15, [PR #2](https://github.com/bolsterdigital/dreamkit-image-creator/pull/2). DKI-2 beproeft vier huisstijlbronnen en beschrijft de vertaling naar Mycel, Slides en Videostudio.
- 2026-12-15, [PR #1](https://github.com/bolsterdigital/dreamkit-image-creator/pull/1). DKI-1 levert een vierkante socialkaart met twee huisstijlen en PNG-export.
