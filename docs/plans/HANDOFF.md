**Rol:** uitvoer

# Bouw item 17 (huisstijlbeheer), tier flagship-review

Bouw [item 17](TODO.md) volgens de [bouwbrief](briefs/item-17-huisstijl.md): projectregister uit configuratie, Postgres voor concepten en onveranderlijke revisies, fontcatalogus, beheerrol, publiceerregels en de beheerschermen. De workhorse bouwt; een onafhankelijke flagship-sessie reviewt de exacte SHA en merget.

## Stand bij vertrek

17 december 2026. De bouwbrief staat op `main`. Jaap kreeg vier keuzes met advies in Dash ([Huisstijlbeheer: vier keuzes voor item 17](https://dash-links.jaapstronks.nl/open/document/dreamkit-image-creator-item-17-keuzes)): alleen open fonts, logo later, een aparte beheerrol, Dreamkit als eerste organisatie. Dreamkit Auth maakt de beheerrol voor staging (DKA-108); de code wacht daar niet op, de stagingproef wel. MY-355 is nog niet geleverd, dus de run van item 9 wacht nog. Staging draait ongewijzigd `d47ba94`.

## Opdracht

1. Claim item 17 op het claimbord in `TODO.md`.
2. Lees Jaaps antwoorden: `~/.claude/bin/dash-doc stand dreamkit-image-creator-item-17-keuzes` en `~/.claude/bin/dash-doc terugkoppeling dreamkit-image-creator-item-17-keuzes`. Nog geen antwoord: bouw volgens het advies. Wijkt een antwoord af, pas de scope aan volgens § Beslissingen van Jaap in de brief, noem het in de PR en sluit af met `dash-doc verwerkt`.
3. Bouw op een branch volgens de brief, stap A tot en met F, met de tests en de UI-gate. Laad `ui-action-layout`. Werk [schermnamen](../reference/schermnamen.md) en het [stagingdraaiboek](../reference/staging-app.md) bij (database, eerste vulling, `pg_dump`).
4. `npm run verify` en `npx playwright test` groen. Open de PR met in de body de UI-gate per actiegroep en de regel "wacht op flagship-review". Niet zelf mergen en niet uitrollen.
5. Overschrijf deze handoff met de review-en-merge-sessie voor die PR (rol `stuur`, tier `flagship-review`). Neem het doorgeefblok over en zet de uitrol en stagingproef van item 17 er als punt bij.

## Doorgeefblok

- **Item 9, de run voor de handleiding. Wacht op: MY-355.** Uitvoer, tier `workhorse`, op de MacBook met Jaap erbij voor één Touch-ID. Het script is gemerged met PR #13.
  1. Maak `deelnemer-a` en `deelnemer-b` op de host ([draaiboek § 2](../reference/staging-app.md#2-voorbereiden)).
  2. Draai één keer volgens [§ 6](../reference/staging-app.md#6-beelden-voor-de-handleiding): `../dreamkit-auth/scripts/image-creator-proefaccounts.py run -- node e2e/staging/run.ts --beelden`. Exit `0` is alles geslaagd, `3` een stap niet, `4` het script zelf, `1` komt van Auth (lees stderr).
  3. Haal beide deelnemers van de host en controleer `401` op hun oude toegang.
  4. Kies de beelden, zet ze met `beelden.md` en `beelden.json` in `docs/reports/dki-9-handleiding/` en commit.
  5. Lever aan `dreamkit-docs` met een briefing: link naar die map op een vaste commit, naar [schermnamen](../reference/schermnamen.md), en meld dat de Portal-tegel alleen als label komt en dat het beheer van de huisstijl in item 17 gebouwd wordt. Registreer daarna het bewijs op DKI-9 (`briefings.sh evidence` en `close --outcome delivered`). Daarna mag Dreamkit het account op `wortelschot` verwijderen (DK-832).
  6. Meld de nieuwe proefbeelden en lidmaatschappen aan `mycel` en de beelden op `wortelschot` aan `dreamkit`, met de item-id's uit `.scratch/dki-9/uitkomst.json`.
- **Item 17, uitrol en stagingproef.** Na de merge. Wacht op: DKA-108. Database en geheim op staging, eerste vulling, dan de [stagingproef](briefs/item-17-huisstijl.md#stagingproef). Daarna de briefing aan Dreamkit Auth voor het project van de eerste echte organisatie.
- **Item 18, bouwbrief fotolayout.** Na item 17 (Jaap, 17 december). Begint met kijken welke beelden drie organisaties de afgelopen maand maakten.

### Beheer van de host

- Lezen, deployen, stoppen en starten in Coolify kan zonder Touch-ID met de agenttoken, zie `bolster-admin/scripts/coolify/README.md`. App-UUID `9yetlddfnze4ewi8hf65yggw`. Een instelling wijzigen, zoals de SHA, vraagt het beheertoken en Touch-ID.
- De containerlog lees je met `bolster-admin/scripts/coolify/ssh.sh`, container `9yetlddfnze4ewi8hf65yggw-app-1`.
- In `/data/coolify/proxy/image-creator-staging.htpasswd` staat alleen `beheer`. De WordPress-accounts staan in `~/.local/state/dk801-proef/`.

## Terugkeer-check

Geen open punten.

## Extra van Jaap
