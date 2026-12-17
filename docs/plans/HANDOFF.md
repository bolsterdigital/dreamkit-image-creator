**Rol:** uitvoer

# Uitvoer item 16, bestemming `beeldproef` uit Compose, tier flagship-review

Bouw TODO-item 16 tot een PR. Dreamkit wacht hierop om de tijdelijke site te verwijderen (DK-832).

## Stand bij vertrek

17 december 2026. DKI-4 is afgerond: [PR #11](https://github.com/bolsterdigital/dreamkit-image-creator/pull/11) is gemerged als `a9c9046` na [flagship-review](https://github.com/bolsterdigital/dreamkit-image-creator/pull/11#pullrequestreview-6389099399). Er komt geen extra stagingproef. Staging draait `6afed2a9`. Het claimbord is vrij.

## Opdracht

1. Claim item 16 in `TODO.md` en push dat naar `main`.
2. Haal op een branch de regel van `beeldproef` uit `IMAGE_CREATOR_DESTINATIONS` in `deploy/staging/compose.yaml`. `pilot-atelier` houdt `proefatelier` op Mycel over. Let op de komma in de JSON.
3. Pas `e2e/staging/run.ts` aan: `beeldproef` staat daar als site van account A. De stappen moeten met één WordPress-site werken, ook `--rehearse` en `alleen-download` voor `pilot-atelier`. Werk ook § 1 van het [draaiboek](../reference/staging-app.md) bij, dat per project een WordPress-site noemt.
4. Controleer met `docker compose config` en `readDestinations` dat precies de drie andere bestemmingen overblijven. Draai `npm run verify` en `node e2e/staging/run.ts --rehearse`.
5. Open de PR met "wacht op flagship-review". Nog niet uitrollen: het draaiboek staat alleen een goedgekeurde SHA toe.
6. Overschrijf deze handoff met de review-en-merge-sessie voor die PR, tier `flagship-review`. Neem daarin de stappen na de merge op: uitrollen volgens het draaiboek, de probe draaien, `grep beeldproef deploy/staging/compose.yaml` geeft niets, en daarna een `note` met de SHA op DK-832: `~/.claude/bin/meta briefings.sh note dreamkit--from--dreamkit-image-creator--2026-12-17.md --text "…"`. Neem het doorgeefblok over.

## Doorgeefblok

- **Item 9** [workhorse], startbaar (DKI-9). Voor de beelden van de redacteursroute zijn nieuwe accounts via het commando van Auth nodig (één Touch-ID), twee nieuwe Mycel-uitnodigingen voor dezelfde adressen (aanvragen bij `mycel`) en nieuwe deelnemerstoegang op de host (draaiboek § 2: stop en start met zes seconden ertussen, daarna oude toegang `401`). Gebruik voor WordPress `wortelschot`. Het account daar blijft staan tot DKI-9 geleverd is (afspraak in DK-832). De restpunten van het proefscript staan bij het item.
- **Items 17 en 18.** Eerst een bouwbrief. Overleg met Jaap welke van de twee voorgaat: eigen huisstijl (17) of fotolayout (18).

### Beheer van de host

- Lezen, deployen, stoppen en starten in Coolify kan zonder Touch-ID met de agenttoken, zie `bolster-admin/scripts/coolify/README.md`. App-UUID `9yetlddfnze4ewi8hf65yggw`. Een instelling wijzigen, zoals de SHA, vraagt het beheertoken en Touch-ID.
- De containerlog lees je met `bolster-admin/scripts/coolify/ssh.sh`, container `9yetlddfnze4ewi8hf65yggw-app-1`.
- In `/data/coolify/proxy/image-creator-staging.htpasswd` staat alleen `beheer`. De WordPress-accounts staan in `~/.local/state/dk801-proef/`.

## Terugkeer-check

Geen open punten.

## Extra van Jaap
