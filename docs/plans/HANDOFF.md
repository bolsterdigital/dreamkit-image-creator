**Rol:** uitvoer

# Uitvoer item 20 en de run van item 9, tier workhorse

Herstel de oefenrun van het stagingscript (item 20) en maak daarna met Jaap erbij de beelden voor de handleiding (item 9, DKI-9). Op de MacBook; de run vraagt één Touch-ID van Jaap.

## Stand bij vertrek

17 december 2026. [PR #14](https://github.com/bolsterdigital/dreamkit-image-creator/pull/14) (item 17) is na flagship-review gemerged als `5beb0a1`. Niets uitgerold: staging draait `d47ba94`, zonder huisstijlbeheer. De uitnodigingen van `mycel` staan open (MY-355, geleverd op 17 december, bewijs gelezen). De oefenrun start sinds PR #14 niet meer, en de beeldenroute (`--beelden`) is nog nooit geoefend. Een uitnodiging werkt voor één run, dus eerst oefenen.

## Opdracht

1. Bouw [item 20](TODO.md) op een branch. Adres: `e2e/staging/editor.ts` (`destinations()` en de omgeving van de lokale app). Voorbeeld voor de database en de vulling: `e2e/serve.ts` en `tests/support/db.ts`. Start Postgres zoals de README zegt.
2. Oefen met `node e2e/staging/run.ts --rehearse --beelden` tot exit `0` en bekijk de beelden in `.scratch/dki-9/beelden/`. Dit zet proefbeelden op `wortelschot`. Open daarna de PR voor item 20.
3. Maak `deelnemer-a` en `deelnemer-b` op de host ([draaiboek § 2](../reference/staging-app.md#2-voorbereiden)).
4. Vraag Jaap of de Touch-ID nu schikt en draai één keer, vanaf de branch, volgens [§ 6](../reference/staging-app.md#6-beelden-voor-de-handleiding): `../dreamkit-auth/scripts/image-creator-proefaccounts.py run -- node e2e/staging/run.ts --beelden`. Exit `0` is alles geslaagd, `3` een stap niet, `4` het script zelf, `1` komt van Auth (lees stderr). Mislukt een stap, dan wacht het script op herstel; stop het niet.
5. Haal beide deelnemers van de host en controleer `401` op hun oude toegang.
6. Kies de beelden, zet ze met `beelden.md` en `beelden.json` in `docs/reports/dki-9-handleiding/` en commit.
7. Lever aan `dreamkit-docs` met een briefing: link naar die map op een vaste commit, naar [schermnamen](../reference/schermnamen.md), en meld dat de Portal-tegel alleen als label komt en dat het huisstijlbeheer gebouwd is maar nog niet op staging staat (beelden na de stagingproef van item 17). Registreer daarna het bewijs op DKI-9 (`briefings.sh evidence` en `close --outcome delivered`). Daarna mag Dreamkit het account op `wortelschot` verwijderen (DK-832).
8. Meld de nieuwe proefbeelden en lidmaatschappen aan `mycel` en de beelden op `wortelschot` aan `dreamkit`, met de item-id's uit `.scratch/dki-9/uitkomst.json`.
9. Overschrijf deze handoff met de review-en-merge-sessie voor de PR van item 20 (tier `workhorse`) en neem het doorgeefblok over. Kan Jaap nu niet bij de Touch-ID, dan gaan stap 3 tot en met 8 naar het doorgeefblok.

## Doorgeefblok

- **Item 17, uitrol en stagingproef. Wacht op: DKA-108.** [PR #14](https://github.com/bolsterdigital/dreamkit-image-creator/pull/14) is gemerged als `5beb0a1`. Uitvoer, tier `flagship-review`. De goedgekeurde SHA is `0f37c9e3a8e3bb24e633c52acc1c8c04d934bfec`; latere appcode vraagt een eigen goedkeuring voordat zij mee uitgerold wordt.
  1. Maak het databasewachtwoord aan als 1Password-item in `Dreamkit-Infra`, zet het als runtimevariabele `IMAGE_CREATOR_DB_PASSWORD` (Build time uit) en brief `dreamkit` in dezelfde sessie (`--topic sleutelregister-image-creator-db --size S`). Zie [stagingdraaiboek § 2](../reference/staging-app.md#2-voorbereiden), stap 6 en 7.
  2. Rol de goedgekeurde SHA uit, controleer de migratielog en het interne netwerk (§ 3, stap 5) en vul de catalogus volgens [§ 7](../reference/staging-app.md#7-database-eerste-vulling-back-up-en-terugzetten). Maak meteen een eerste `pg_dump`.
  3. Doe de [stagingproef](briefs/item-17-huisstijl.md#stagingproef) met de proefaccounts van Auth (één Touch-ID) en leg haar vast in `done/item-17-huisstijl.md`.
  4. Daarna, zodra DKA-109 het organisatie-ID geeft: project `dreamkit` in `IMAGE_CREATOR_PROJECTS` (PR, flagship-review), dan zet Jaap de huisstijl van Dreamkit erin. Dat sluit item 17. Brief daarna `dreamkit-docs` voor de helppagina van de beheerder, met [schermnamen § Huisstijlbeheer](../reference/schermnamen.md#huisstijlbeheer).
- **Item 21, kapot eigen lettertype.** Startbaar, uitvoer, tier `workhorse`. Vóór de eerste klantorganisatie. Zie [TODO](TODO.md).
- **Item 18, bouwbrief fotolayout.** Startbaar: item 17 is gemerged (volgorde van Jaap, 17 december). Stuur, tier `workhorse`. Begint met kijken welke beelden drie organisaties de afgelopen maand maakten. Het logo hoort hierbij (keuze 2 van item 17).

### Beheer van de host

- Lezen, deployen, stoppen en starten in Coolify kan zonder Touch-ID met de agenttoken, zie `bolster-admin/scripts/coolify/README.md`. App-UUID `9yetlddfnze4ewi8hf65yggw`. Een instelling wijzigen, zoals de SHA of een runtimevariabele, vraagt het beheertoken en Touch-ID.
- De containerlog lees je met `bolster-admin/scripts/coolify/ssh.sh`, container `9yetlddfnze4ewi8hf65yggw-app-1`; na item 17 ook `9yetlddfnze4ewi8hf65yggw-db-1`.
- In `/data/coolify/proxy/image-creator-staging.htpasswd` staat alleen `beheer`. De WordPress-accounts staan in `~/.local/state/dk801-proef/`.

## Terugkeer-check

Geen open punten.

## Extra van Jaap
