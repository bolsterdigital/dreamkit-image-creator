# Drift-log

## Open signalen

- [ESCAPE] De negatieve routeringsproef uit PR #26 wees het echte generieke 503-antwoord van Traefik af. De regressietest in `tests/production.test.ts` controleert nu de gemeten tekst inclusief LF, status en appheaders in beide fasen (PR #27).

- [UNPLANNED] PR #24 (CI-optimalisatie) op rechtstreeks verzoek van Jaap gemerged buiten het TODO-bord. Geen restwerk.

## Laatste diepe audit

Laatste diepe audit: 2026-12-21 (t/m: ### 2026-12-20 - Merge-housekeeping PR #20 (item 17))

### 2026-12-15 - Merge-housekeeping PR #1 (DKI-1)

Geen open signalen. Claim vrij, bouwbrief gearchiveerd en item 2 doorgegeven.

### 2026-12-15 - Merge-housekeeping PR #2 (DKI-2)

Geen open signalen. [PR #2](https://github.com/bolsterdigital/dreamkit-image-creator/pull/2) staat in het register, de claim is vrij en het voorbereiden van DKI-3 staat in de handoff.

### 2026-12-15 - Merge-housekeeping PR #3 (DKI-6)

Geen open signalen. Claim vrij, contract geregistreerd en resterende Portal-bevestiging apart zichtbaar. DKI-5 kan parallel starten.

### 2026-12-15 - Merge-housekeeping PR #4 (DKI-5 voorbereiding)

Geen open signalen. [PR #4](https://github.com/bolsterdigital/dreamkit-image-creator/pull/4) staat in het register, de voorbereidingsclaim is vrij en de hostbrief houdt de live controles open. De volgende actie staat bij DKA-87.

### 2026-12-15 - Merge-housekeeping PR #5 (DKI-5 hostconfiguratie)

[PR #5](https://github.com/bolsterdigital/dreamkit-image-creator/pull/5) is geregistreerd. Geen open signalen of conflict. Van vier naar vijf merges, onder de auditdrempel. De hostbrief blijft open voor toepassing.

### 2026-12-15 - Merge-housekeeping PR #6 (DKI-5 labelvorm)

[PR #6](https://github.com/bolsterdigital/dreamkit-image-creator/pull/6) is geregistreerd. Geen open signalen of conflict. Van vijf naar zes merges, onder de auditdrempel. De hostbrief blijft open voor toepassing.

### 2026-12-15 - Merge-housekeeping PR #7 (DKI-3 projecttoegang)

[PR #7](https://github.com/bolsterdigital/dreamkit-image-creator/pull/7) is geregistreerd. Geen open signalen of conflict. Van zes naar zeven merges, onder de auditdrempel. DKI-3 blijft open voor de stagingproef. De grens op aanmeldpogingen staat als voorwaarde bij TODO-item 5.

### 2026-12-16 - Merge-housekeeping PR #8 (DKI-12)

[PR #8](https://github.com/bolsterdigital/dreamkit-image-creator/pull/8) is geregistreerd. Geen open signalen of conflict. Van zeven naar acht merges, onder de auditdrempel. De voorwaarde bij TODO-item 5 is vervallen.

### 2026-12-16 - Merge-housekeeping PR #9 (DKI-4 stap A)

[PR #9](https://github.com/bolsterdigital/dreamkit-image-creator/pull/9) is geregistreerd. Geen open signalen of conflict. Van acht naar negen merges, onder de auditdrempel. DKI-4 blijft open voor de CMS-pagina's (MY-346, DK-801) en de stagingproef.

### 2026-12-16 - Merge-housekeeping PR #10 (DKI-4 stap D, bestemmingen)

[PR #10](https://github.com/bolsterdigital/dreamkit-image-creator/pull/10) is geregistreerd. Geen open signalen of conflict. Van negen naar tien merges, de auditdrempel van tien is gehaald. DKI-4 blijft open voor de uitrol en de stagingproef. Restwerk staat als item 16.

### 2026-12-17 - Merge-housekeeping PR #11 (DKI-4 stagingproef)

[PR #11](https://github.com/bolsterdigital/dreamkit-image-creator/pull/11) is geregistreerd en DKI-4 is afgerond. Geen open signalen of conflict. Eerste merge sinds de audit van 16 december, onder de auditdrempel. Restpunten van het proefscript staan bij item 9.

### 2026-12-17 - Merge-housekeeping PR #12 (item 16, bestemming beeldproef weg)

[PR #12](https://github.com/bolsterdigital/dreamkit-image-creator/pull/12) is geregistreerd en uitgerold. Geen open signalen of conflict. Tweede merge sinds de audit van 16 december, onder de auditdrempel. Geen restwerk.

### 2026-12-17 - Merge-housekeeping PR #13 (item 9, script en schermnamen)

[PR #13](https://github.com/bolsterdigital/dreamkit-image-creator/pull/13) is geregistreerd. Geen open signalen of conflict. Derde merge sinds de audit van 16 december, onder de auditdrempel. Item 9 blijft geclaimd voor de run, die op MY-355 wacht. De drie kleine punten uit de review zijn geen restwerk.

### 2026-12-17 - Merge-housekeeping PR #14 (item 17, huisstijlbeheer)

[PR #14](https://github.com/bolsterdigital/dreamkit-image-creator/pull/14) is geregistreerd. Eén open signaal, een `[ESCAPE]` over de oefenrun (item 20). Geen conflict. Vierde merge sinds de audit van 16 december, onder de auditdrempel. Item 17 blijft geclaimd voor de uitrol, die op DKA-108 wacht. Restwerk staat als item 20, 21 en 22 en bij item 5.

### 2026-12-17 - Merge-housekeeping PR #15 (item 20, oefenrun)

[PR #15](https://github.com/bolsterdigital/dreamkit-image-creator/pull/15) is geregistreerd. Geen nieuwe signalen of conflict. De check die het open `[ESCAPE]` noemt, staat nu in `npm run verify` (`tests/compose.test.ts`); het signaal blijft staan tot de audit. Vijfde merge sinds de audit van 16 december, onder de auditdrempel. Geen restwerk: de twee kleine punten uit de review zijn lokaal of cosmetisch, en de wachttijd van zestig seconden bij het aanmelden op WordPress is een vangnet in de proeftooling.

### 2026-12-18 - Merge-housekeeping PR #16 (item 21)

[PR #16](https://github.com/bolsterdigital/dreamkit-image-creator/pull/16) is geregistreerd en de claim is vrij. Geen nieuwe signalen of conflict. Zesde merge sinds de audit van 16 december, één open signaal, onder de auditdrempel. Restwerk voor onleesbare uploads staat bij item 22; de goedgekeurde stagingversie is vastgelegd bij item 17.

### 2026-12-18 - Merge-housekeeping PR #17 (item 18)

[PR #17](https://github.com/bolsterdigital/dreamkit-image-creator/pull/17) geregistreerd, claim vrij. Item 13 is startbaar. Uitrol en sharp-proef bij item 17, opslag bij 5 en 22. Zevende merge sinds de audit, twee open signalen, geen conflict. Geen auditdrempel bereikt.

### 2026-12-19 - Merge-housekeeping PR #18 (DKI-23)

[PR #18](https://github.com/bolsterdigital/dreamkit-image-creator/pull/18) geregistreerd, claim vrij. DKI-23 blijft open voor pakketnaam, openbare npm-versie en kennisgeving bij MY-367. Geen nieuw open signaal of conflict. Achtste merge sinds de audit, twee open signalen, onder de auditdrempel.

### 2026-12-19 - Merge-housekeeping PR #19 (DKI-23 pakketnaam)

[PR #19](https://github.com/bolsterdigital/dreamkit-image-creator/pull/19) geregistreerd. De naamswijziging is gemerged; de publicatie en kennisgeving aan MY-367 blijven bij DKI-23. Geen nieuw signaal of conflict. Negen merges sinds de audit, twee open signalen, onder de auditdrempel.

### 2026-12-20 - Merge-housekeeping PR #20 (item 17)

[PR #20](https://github.com/bolsterdigital/dreamkit-image-creator/pull/20) geregistreerd. Item 17 blijft open voor de eerste echte huisstijl en de Docs-briefing. Geen nieuw signaal of conflict. Tien merges sinds de audit, tegen negen na #19. Daarmee is de auditdrempel bereikt bij twee open signalen.

### 2026-12-21 - Merge-housekeeping PR #21 (item 27)

[PR #21](https://github.com/bolsterdigital/dreamkit-image-creator/pull/21) geregistreerd. Item 27 blijft geclaimd voor openbare publicatie en staginguitrol/proef. Geen nieuw signaal of conflict. Eerste merge na de audit van 21 december; onder de auditdrempel. Repo-root schoon.

### 2026-12-21 - Merge-housekeeping PR #22 (item 28)

[PR #22](https://github.com/bolsterdigital/dreamkit-image-creator/pull/22) geregistreerd. Item 28 gesloten en claim vrij. Item 29 wacht nog op DKA-111. Repo-root schoon. Van één naar twee merges sinds de audit, nul open signalen en geen conflict. Onder de auditdrempel.

### 2026-12-21 - Merge-housekeeping PR #24 (CI-optimalisatie)

[PR #24](https://github.com/bolsterdigital/dreamkit-image-creator/pull/24) geregistreerd. Ongepland werk op rechtstreeks verzoek van Jaap; de bestaande claim van item 30 blijft staan. Eén open signaal, geen conflict. Van twee naar drie merges sinds de audit, onder de auditdrempel.

### 2026-12-21 - Merge-housekeeping PR #23 (item 30)

[PR #23](https://github.com/bolsterdigital/dreamkit-image-creator/pull/23) geregistreerd. Item 30 gesloten en claim vrij. Item 29 wacht op DKA-111. Repo-root schoon. Van drie naar vier merges sinds de audit, één bestaand signaal en geen conflict. Onder de auditdrempel.

### 2026-12-21 - Merge-housekeeping PR #26 (item 29)

[PR #26](https://github.com/bolsterdigital/dreamkit-image-creator/pull/26) geregistreerd. Item 29 gesloten en claim vrij. Item 5 wacht op DKP-57, item 9 op DKD-46. Repo-root schoon. Van vier naar vijf merges sinds de audit, één bestaand signaal en geen conflict. Onder de auditdrempel.

### 2026-12-21 - Merge-housekeeping PR #27 (DKI-36)

[PR #27](https://github.com/bolsterdigital/dreamkit-image-creator/pull/27) geregistreerd. DKI-36 gesloten en claim vrij. Item 5 hervat de voorproef, item 9 wacht op DKD-46. Repo-root schoon. Van vijf naar zes merges en van één naar twee open signalen sinds de audit, geen conflict. Onder de auditdrempel.
