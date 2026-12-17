**Rol:** stuur

# Bouwbrief item 17 (eigen huisstijl), tier flagship-review

Schrijf de bouwbrief voor [item 17](TODO.md): een bevoegde beheerder zet de huisstijl van een echte organisatie in de beeldmaker, zonder codewijziging. Jaap koos op 17 december dat item 17 vóór item 18 (fotolayout) gaat. Het bouwen zelf is `flagship-review`: de workhorse bouwt, een flagship-sessie reviewt en merget.

## Stand bij vertrek

17 december 2026. [PR #13](https://github.com/bolsterdigital/dreamkit-image-creator/pull/13) is gemerged als `2e88165` (script en schermnamen voor item 9). De run van item 9 wacht op MY-355 in `mycel`, en dat wacht weer op MY-353. Staging draait ongewijzigd `d47ba94`. `docs/plans/briefs/` is leeg.

## Opdracht

1. Lees item 17 in `TODO.md`, het [huisstijlcontract](../reference/brand-profile.md), het [integratieoverzicht](../reference/integrations.md), `fixtures/brands/` en `src/lib/server/projects.ts`. De repo-`CLAUDE.md` zegt: wijzigingen aan auth, tenantgrenzen of credentials krijgen een afzonderlijke briefing en onafhankelijke flagship-review.
2. Schrijf de bouwbrief in `docs/plans/briefs/item-17-huisstijl.md`. Leg vast: opslag van profielen en gepubliceerde revisies, wie per project een huisstijl mag lezen en wijzigen (welke rol in Dreamkit ID of Portal), fontrechten, en de eerste bron (handmatige invoer of import, met voorbeeld en publiceren). Beschrijf de beheerschermen; laad daarvoor `ui-action-layout`. Die schermen worden later de tweede helppagina van Dreamkit Docs.
3. Vraagt het beheerrecht een nieuwe rol of grant bij Dreamkit ID of Portal, maak dan per integratie-eigenaar een briefing (`~/.claude/bin/meta briefings.sh new --from dreamkit-image-creator --to <repo> --topic <slug>`, daarna `publish`). Bouw dat deel niet zelf.
4. Moet Jaap iets beslissen (bijvoorbeeld fontrechten of wie beheerder is bij een klant), zet die vragen met advies in een document in Dash (skill `dash-documenten`) en link het in het slotbericht.
5. Werk item 17 in `TODO.md` bij met de link naar de brief, en overschrijf deze handoff. Is MY-355 dan geleverd (`~/.claude/bin/briefing-status MY-355`), dan wordt het eerste punt uit het doorgeefblok de opdracht; anders gaat het met de `Wacht op:`-regel mee. Neem het doorgeefblok over.

## Doorgeefblok

- **Item 9, de run voor de handleiding. Wacht op: MY-355.** Uitvoer, tier `workhorse`, op de MacBook met Jaap erbij voor één Touch-ID. Het script is gemerged met PR #13.
  1. Maak `deelnemer-a` en `deelnemer-b` op de host ([draaiboek § 2](../reference/staging-app.md#2-voorbereiden)).
  2. Draai één keer volgens [§ 6](../reference/staging-app.md#6-beelden-voor-de-handleiding): `../dreamkit-auth/scripts/image-creator-proefaccounts.py run -- node e2e/staging/run.ts --beelden`. Exit `0` is alles geslaagd, `3` een stap niet, `4` het script zelf, `1` komt van Auth (lees stderr).
  3. Haal beide deelnemers van de host en controleer `401` op hun oude toegang.
  4. Kies de beelden, zet ze met `beelden.md` en `beelden.json` in `docs/reports/dki-9-handleiding/` en commit.
  5. Lever aan `dreamkit-docs` met een briefing: link naar die map op een vaste commit, naar [schermnamen](../reference/schermnamen.md), en meld dat de Portal-tegel alleen als label komt en dat het beheer van de huisstijl nog niet bestaat (item 17). Registreer daarna het bewijs op DKI-9 (`briefings.sh evidence` en `close --outcome delivered`). Daarna mag Dreamkit het account op `wortelschot` verwijderen (DK-832).
  6. Meld de nieuwe proefbeelden en lidmaatschappen aan `mycel` en de beelden op `wortelschot` aan `dreamkit`, met de item-id's uit `.scratch/dki-9/uitkomst.json`.
- **Item 18, bouwbrief fotolayout.** Na item 17 (Jaap, 17 december). Begint met kijken welke beelden drie organisaties de afgelopen maand maakten.

### Beheer van de host

- Lezen, deployen, stoppen en starten in Coolify kan zonder Touch-ID met de agenttoken, zie `bolster-admin/scripts/coolify/README.md`. App-UUID `9yetlddfnze4ewi8hf65yggw`. Een instelling wijzigen, zoals de SHA, vraagt het beheertoken en Touch-ID.
- De containerlog lees je met `bolster-admin/scripts/coolify/ssh.sh`, container `9yetlddfnze4ewi8hf65yggw-app-1`.
- In `/data/coolify/proxy/image-creator-staging.htpasswd` staat alleen `beheer`. De WordPress-accounts staan in `~/.local/state/dk801-proef/`.

## Terugkeer-check

Geen open punten.

## Extra van Jaap
