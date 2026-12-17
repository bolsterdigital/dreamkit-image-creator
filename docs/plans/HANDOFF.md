**Rol:** stuur

# Review-en-merge PR #13, tier workhorse

Onafhankelijke review van [PR #13](https://github.com/bolsterdigital/dreamkit-image-creator/pull/13): het script voor de beelden van de handleiding (item 9, DKI-9) en de drie restpunten uit de review van PR #11. Werkt op elke machine; een oefenrun zet beelden in Media van `wortelschot`.

## Stand bij vertrek

17 december 2026. PR #13 staat open op branch `item-9-handleidingbeelden`. `npm run verify` was groen, beide oefenruns slaagden (DKI-4 5 van 5, beelden 8 van 8). De Mycel-stappen zijn niet te oefenen. De run zelf wacht op twee nieuwe uitnodigingen van `mycel` (MY-355, geblokkeerd op MY-353). Staging draait ongewijzigd `d47ba94`; deze PR raakt geen appcode, Compose of CI.

## Opdracht

1. Lees PR #13 en de [review van PR #11](https://github.com/bolsterdigital/dreamkit-image-creator/pull/11#pullrequestreview-6389099399) met de drie restpunten.
2. Review tegen de bewering in de PR: een mislukte stap geeft nooit exitcode 1, `rol-weg` en de intrekking zijn herhaalbaar, `--rehearse` accepteert alleen het eigen certificaat, en geen beeld of uitvoer bevat een accountadres of geheim. Kijk vooral naar `redact`, de foutafhandeling bovenin `run.ts` en `hide()` in `beelden.ts`. Draai `npm run verify`; een oefenrun (`node e2e/staging/run.ts --rehearse --beelden`) is optioneel.
3. Leg het oordeel met de beoordeelde SHA vast in de PR. Merge bij akkoord met groene checks alleen die SHA, en doe `merge-housekeeping`. Laat de claim van item 9 staan: de run volgt nog.
4. Overschrijf deze handoff. Is MY-355 dan geleverd (`~/.claude/bin/briefing-status MY-355`), dan wordt het eerste punt uit het doorgeefblok de opdracht. Zo niet, dan gaat het met de `Wacht op:`-regel mee en kies je het volgende startbare werk. Neem het doorgeefblok over.

## Doorgeefblok

- **Item 9, de run voor de handleiding. Wacht op: MY-355.** Uitvoer, tier `workhorse`, op de MacBook met Jaap erbij voor één Touch-ID. Na de merge van PR #13:
  1. Maak `deelnemer-a` en `deelnemer-b` op de host ([draaiboek § 2](../reference/staging-app.md#2-voorbereiden)).
  2. Draai één keer volgens [§ 6](../reference/staging-app.md#6-beelden-voor-de-handleiding): `../dreamkit-auth/scripts/image-creator-proefaccounts.py run -- node e2e/staging/run.ts --beelden`. Exit `0` is alles geslaagd, `3` een stap niet, `4` het script zelf, `1` komt van Auth (lees stderr).
  3. Haal beide deelnemers van de host en controleer `401` op hun oude toegang.
  4. Kies de beelden, zet ze met `beelden.md` en `beelden.json` in `docs/reports/dki-9-handleiding/` en commit.
  5. Lever aan `dreamkit-docs` met een briefing: link naar die map op een vaste commit, naar [schermnamen](../reference/schermnamen.md), en meld dat de Portal-tegel alleen als label komt en dat het beheer van de huisstijl nog niet bestaat (item 17). Registreer daarna het bewijs op DKI-9 (`briefings.sh evidence` en `close --outcome delivered`). Daarna mag Dreamkit het account op `wortelschot` verwijderen (DK-832).
  6. Meld de nieuwe proefbeelden en lidmaatschappen aan `mycel` en de beelden op `wortelschot` aan `dreamkit`, met de item-id's uit `.scratch/dki-9/uitkomst.json`.
- **Items 17 en 18.** Eerst een bouwbrief. Overleg met Jaap welke van de twee voorgaat: eigen huisstijl (17) of fotolayout (18).

### Beheer van de host

- Lezen, deployen, stoppen en starten in Coolify kan zonder Touch-ID met de agenttoken, zie `bolster-admin/scripts/coolify/README.md`. App-UUID `9yetlddfnze4ewi8hf65yggw`. Een instelling wijzigen, zoals de SHA, vraagt het beheertoken en Touch-ID.
- De containerlog lees je met `bolster-admin/scripts/coolify/ssh.sh`, container `9yetlddfnze4ewi8hf65yggw-app-1`.
- In `/data/coolify/proxy/image-creator-staging.htpasswd` staat alleen `beheer`. De WordPress-accounts staan in `~/.local/state/dk801-proef/`.

## Terugkeer-check

Geen open punten.

## Extra van Jaap
