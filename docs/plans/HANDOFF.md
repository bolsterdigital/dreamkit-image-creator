**Rol:** uitvoer

# Gezamenlijke proef DKI-3 afronden, tier flagship-review

Wacht op: DKA-95

## Stand bij vertrek

15 december 2026. De beeldmaker draait besloten op `https://beeldmaker-staging.dreamkit.eu`, op de goedgekeurde SHA `5c316fd31c1eb1de7a996d7551058805dc177e10`. De [uitkomsten van de start](https://github.com/bolsterdigital/dreamkit-image-creator/pull/7#issuecomment-7752524120) staan in PR #7. De probe slaagde voor deelnemer A, B en C. Er heeft nog niemand met een echt account ingelogd.

Auth doet de aanmelding in DKA-95, in één run met aanmaken en opruimen. De [proefregel](https://github.com/bolsterdigital/Dreamkit-Auth/blob/main/docs/reference/proefaccounts.md#de-proefregel) laat niet toe dat een wachtwoord of tweede factor bewaard wordt, dus deze repo kan de accounts niet overnemen. De host blijft tot die tijd open achter Basic Auth. De toegang per deelnemer staat alleen op de MacBook in `~/.local/state/dki-3-staging/`.

Modelkeuze: geen signalen. Deze sessie verwerkt bewijs en beheert de host. Vraagt de uitkomst een wijziging in `src/`, `deploy/`, `Dockerfile` of de lockfile, dan volgt een nieuwe PR met flagship-review.

## Opdracht

1. Controleer `~/.claude/bin/briefing-status DKA-95` en lees het bewijs. Claim daarna DKI-3 op het claimbord.
2. Leg de vijf gevallen naast [§ 4 van het draaiboek](../reference/staging-app.md#4-gezamenlijke-proef) en de matrix in de [bouwbrief](briefs/dki-3-projecttoegang.md). Controleer in de containerlog dat er geen `unexpected audience` of `grant lookup failed` staat. Zet tijd, SHA en uitkomst in PR #7, zonder persoonsgegevens, tokens of cookies.
3. Klopt de matrix, sluit DKI-3 dan af in `TODO.md` en `done/`. Storing en sessieverval zijn met de synthetische issuer bewezen in `e2e/access.spec.ts`. Verwijs daarnaar.
4. Beslis of staging blijft draaien voor DKI-4. Zo niet, ruim op volgens [§ 5](../reference/staging-app.md#5-stoppen-en-terugdraaien), inclusief A-record, wachtwoordbestand en de toegangsbestanden op de MacBook. Blijft de host open, vervang dan de toegang van de deelnemers die klaar zijn.
5. Overschrijf deze handoff. Daarna is DKI-4 (export naar CMS'en) het volgende item.

## Doorgeefblok

### Als de aanmelding in DKA-95 mislukt

- Wijkt de audience-set af, dan weigert de app en noemt de log de gevonden ID's. Pas de set alleen aan na afstemming met Auth en een nieuwe flagship-review.
- Meldt de browser te veel omleidingen, dan geeft de grantlookup waarschijnlijk 401. De app logt dat geval niet. Controleer dan met Auth de scope en audience van het toegangstoken.

### Beheer van de host

- Lezen en deployen in Coolify kan zonder Touch-ID met de agenttoken, zie `bolster-admin/scripts/coolify/README.md`. Een instelling wijzigen vraagt het beheertoken en Touch-ID.
- DK-780 werkt het sleutelregister in de hub bij. Daar hoeft hier niets voor te gebeuren.

### DKI-5

De hostproef is afgerond. Het item blijft open voor de livegang. De publieke vrijgave volgt na werkende login- en exportproeven en vraagt eerst een grens op anonieme aanmeldpogingen, zie TODO-item 5.

### DKI-9

Dreamkit Docs vraagt in `dreamkit-image-creator--from--dreamkit-docs--2026-12-15.md` om schermnamen en beelden van de werkende pilot. Dat kan pas na de stagingproef van DKI-3 en de export naar CMS'en (TODO-item 4). De briefing blijft tot dan open.

## Terugkeer-check

Geen open punten.

## Extra van Jaap
