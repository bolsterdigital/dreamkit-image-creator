**Rol:** uitvoer

# Besloten stagingstart en gezamenlijke proef DKI-3, tier flagship-review

## Stand bij vertrek

15 december 2026. [PR #7](https://github.com/bolsterdigital/dreamkit-image-creator/pull/7) is gemerged als `583ea38`. De [flagship-review](https://github.com/bolsterdigital/dreamkit-image-creator/pull/7#pullrequestreview-6361548354) keurt `5c316fd31c1eb1de7a996d7551058805dc177e10` goed voor staging, inclusief Compose. Er draait nog niets. De Coolify-app `dreamkit-image-creator-staging` staat gestopt op de oude SHA en heeft geen clientgeheim. Er zijn geen proefaccounts en niemand heeft de beeldmakerrol.

Modelkeuze: geen signalen. De code is al door het flagship goedgekeurd. Deze sessie past alleen die SHA toe. Vraagt de proef een wijziging in `src/`, `deploy/`, `Dockerfile` of de lockfile, dan volgt een nieuwe PR met flagship-review.

## Opdracht

Jaap moet erbij zijn voor Touch-ID bij het clientgeheim en voor de Coolify-instellingen.

1. Claim DKI-3 op het claimbord. Volg [§ 2 van het draaiboek](../reference/staging-app.md#2-voorbereiden): host leeg, wachtwoordbestand, exacte SHA en clientgeheim als runtimevariabele.
2. Start vóór DNS en controleer de weigering. Publiceer daarna het A-record en draai per deelnemer `node scripts/staging.ts 5c316fd31c1eb1de7a996d7551058805dc177e10`.
3. Vraag Dreamkit Auth met een briefing om de proefaccounts A, B en C zodra de probe slaagt.
4. Meet de vier gevallen uit [§ 4](../reference/staging-app.md#4-gezamenlijke-proef) vanuit Portal. Leg SHA, tijd en uitkomst vast in PR #7, zonder persoonsgegevens, tokens of cookies.
5. Sluit DKI-3 als de matrix in de [bouwbrief](briefs/dki-3-projecttoegang.md) klopt. Leg vast of staging blijft draaien voor DKI-4 of volgens § 5 wordt opgeruimd.
6. Overschrijf deze handoff.

## Doorgeefblok

### DKI-3 bij de eerste aanmelding

- Bevestig de audience-set. Wijkt die af, dan weigert de app en noemt de log de gevonden ID's. Pas de set alleen aan na afstemming met Auth en een nieuwe flagship-review.
- Meldt de browser te veel omleidingen, dan geeft de grantlookup waarschijnlijk 401. De app logt dat geval niet. Controleer dan met Auth de scope en audience van het toegangstoken.
- Direct na de start kan Traefik kort 404 geven. Wacht op 401 en tel 404 niet als weigering.

### DKI-5

De hostproef is afgerond. Het item blijft open voor de livegang. De publieke vrijgave volgt na werkende login- en exportproeven en vraagt eerst een grens op anonieme aanmeldpogingen, zie TODO-item 5.

### DKI-9

Dreamkit Docs vraagt in `dreamkit-image-creator--from--dreamkit-docs--2026-12-15.md` om schermnamen en beelden van de werkende pilot. Dat kan pas na de stagingproef van DKI-3 en de export naar CMS'en (TODO-item 4). De briefing blijft tot dan open.

## Terugkeer-check

Geen open punten.

## Extra van Jaap
