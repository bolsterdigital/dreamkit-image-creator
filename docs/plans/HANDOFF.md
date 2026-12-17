**Rol:** stuur

# Review-en-merge PR #14, tier flagship-review

Review [PR #14](https://github.com/bolsterdigital/dreamkit-image-creator/pull/14) (item 17, huisstijlbeheer) als onafhankelijke flagship-sessie, en merge de goedgekeurde SHA. De PR verandert de toegang (een beheerrol per project, OIDC-scope `profile`), voegt Postgres toe met onveranderlijke revisies en eigen fontbestanden, en de beheerschermen.

## Stand bij vertrek

17 december 2026. PR #14 staat open op `item-17-huisstijlbeheer`, head `0f37c9e` bij vertrek; `npm run verify` (68 unit-tests) en `npx playwright test` (50 proeven, de beheersuite 4× herhaald) zijn lokaal groen, CI liep nog. Jaap koos in Dash ook eigen fontbestanden met licentie; de afwijkingen staan bovenaan de PR-body en in § Beslissingen van de [bouwbrief](briefs/item-17-huisstijl.md). Het Dash-document is als verwerkt gemarkeerd. Briefing DKA-109 (project `dreamkit` met Jaap als beheerder) staat open bij Auth, geblokkeerd door DKA-108. Staging draait ongewijzigd `d47ba94`.

## Opdracht

1. Lees de PR-body, de [bouwbrief](briefs/item-17-huisstijl.md) en de diff per commit (A tot en met F, dan docs en de UI-gate; alleen de head is getest). Controleer dat CI groen is op de head-SHA.
2. Review vooral: `src/lib/server/access.ts` (beide rollen uit één actieve toekenning), `requireBrandAdmin` in elke `load` en elke action onder `src/routes/projects/[projectKey]/huisstijl/`, de projectgrens in `src/lib/server/brands.ts` (elke query op `project_key`), de register-lezer (`projects.ts`, `json.ts`), het terugkeerpatroon en de naamclaim in `session.ts`, de fontupload en -levering (`lettertypen/+page.server.ts`, `fonts/[fontId]/+server.ts`), de migratie en triggers (`src/lib/server/db/migrations.ts`) en de Postgres-dienst in `deploy/staging/compose.yaml`. Beoordeel ook of eigen fonts in `bytea` (in plaats van objectopslag) verantwoord is voor deze versie.
3. Draai lokaal met Postgres zoals de README zegt: `npm run verify` en `npx playwright test`. Bekijk de UI-gate-screenshots in `docs/reports/item-17/`.
4. Leg het oordeel met de beoordeelde SHA vast in de PR. Bij akkoord en groene CI: merge precies die SHA (merge commit, zoals eerdere PR's) en doe `merge-housekeeping`. Item 17 blijft open tot de stagingproef en de eerste echte organisatie; zet het claimbord op "gemerged, uitrol wacht op DKA-108". Niet uitrollen in deze sessie. Bij bevindingen: vastleggen in de PR, niet mergen, en de handoff maken voor de herstelsessie (uitvoer, workhorse).
5. Overschrijf deze handoff met de volgende opdracht uit het doorgeefblok die niet wacht, of met de stub als alles wacht. Neem het doorgeefblok over.

## Doorgeefblok

- **Item 17, uitrol en stagingproef. Wacht op: DKA-108.** Na de merge van PR #14. Uitvoer, tier `flagship-review` voor de uitrol (goedgekeurde SHA).
  1. Maak het databasewachtwoord aan als 1Password-item in `Dreamkit-Infra`, zet het als runtimevariabele `IMAGE_CREATOR_DB_PASSWORD` (Build time uit) en brief `dreamkit` in dezelfde sessie (`--topic sleutelregister-image-creator-db --size S`). Zie [stagingdraaiboek § 2](../reference/staging-app.md#2-voorbereiden), stap 6 en 7.
  2. Rol de goedgekeurde SHA uit, controleer de migratielog en het interne netwerk (§ 3, stap 5) en vul de catalogus volgens [§ 7](../reference/staging-app.md#7-database-eerste-vulling-back-up-en-terugzetten). Maak meteen een eerste `pg_dump`.
  3. Doe de [stagingproef](briefs/item-17-huisstijl.md#stagingproef) met de proefaccounts van Auth (één Touch-ID) en leg haar vast in `done/item-17-huisstijl.md`.
  4. Daarna, zodra DKA-109 het organisatie-ID geeft: project `dreamkit` in `IMAGE_CREATOR_PROJECTS` (PR, flagship-review), dan zet Jaap de huisstijl van Dreamkit erin. Dat sluit item 17. Brief daarna `dreamkit-docs` voor de helppagina van de beheerder, met [schermnamen § Huisstijlbeheer](../reference/schermnamen.md#huisstijlbeheer).
- **Item 9, de run voor de handleiding. Wacht op: MY-355.** Uitvoer, tier `workhorse`, op de MacBook met Jaap erbij voor één Touch-ID. Het script is gemerged met PR #13.
  1. Maak `deelnemer-a` en `deelnemer-b` op de host ([draaiboek § 2](../reference/staging-app.md#2-voorbereiden)).
  2. Draai één keer volgens [§ 6](../reference/staging-app.md#6-beelden-voor-de-handleiding): `../dreamkit-auth/scripts/image-creator-proefaccounts.py run -- node e2e/staging/run.ts --beelden`. Exit `0` is alles geslaagd, `3` een stap niet, `4` het script zelf, `1` komt van Auth (lees stderr).
  3. Haal beide deelnemers van de host en controleer `401` op hun oude toegang.
  4. Kies de beelden, zet ze met `beelden.md` en `beelden.json` in `docs/reports/dki-9-handleiding/` en commit.
  5. Lever aan `dreamkit-docs` met een briefing: link naar die map op een vaste commit, naar [schermnamen](../reference/schermnamen.md), en meld dat de Portal-tegel alleen als label komt en dat het beheer van de huisstijl met item 17 komt (beelden na de stagingproef). Registreer daarna het bewijs op DKI-9 (`briefings.sh evidence` en `close --outcome delivered`). Daarna mag Dreamkit het account op `wortelschot` verwijderen (DK-832).
  6. Meld de nieuwe proefbeelden en lidmaatschappen aan `mycel` en de beelden op `wortelschot` aan `dreamkit`, met de item-id's uit `.scratch/dki-9/uitkomst.json`.
- **Item 18, bouwbrief fotolayout.** Na de merge van item 17 (Jaap, 17 december). Stuur, tier `workhorse`. Begint met kijken welke beelden drie organisaties de afgelopen maand maakten. Het logo hoort hierbij (keuze 2 van item 17).

### Beheer van de host

- Lezen, deployen, stoppen en starten in Coolify kan zonder Touch-ID met de agenttoken, zie `bolster-admin/scripts/coolify/README.md`. App-UUID `9yetlddfnze4ewi8hf65yggw`. Een instelling wijzigen, zoals de SHA of een runtimevariabele, vraagt het beheertoken en Touch-ID.
- De containerlog lees je met `bolster-admin/scripts/coolify/ssh.sh`, container `9yetlddfnze4ewi8hf65yggw-app-1`; na item 17 ook `9yetlddfnze4ewi8hf65yggw-db-1`.
- In `/data/coolify/proxy/image-creator-staging.htpasswd` staat alleen `beheer`. De WordPress-accounts staan in `~/.local/state/dk801-proef/`.

## Terugkeer-check

Geen open punten.

## Extra van Jaap
