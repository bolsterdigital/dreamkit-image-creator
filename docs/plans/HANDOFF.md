**Rol:** uitvoer

# DKI-4 stap D, bestemmingen in Compose en de stagingproef, tier flagship-review

Wacht op: MY-346, DK-801

## Stand bij vertrek

16 december 2026. [PR #9](https://github.com/bolsterdigital/dreamkit-image-creator/pull/9) is na [flagship-review](https://github.com/bolsterdigital/dreamkit-image-creator/pull/9#pullrequestreview-6368405711) gemerged als `529126bb7275112a7d7663be07e004fe92cf7eff`. De editor kan een beeld aan een CMS-pagina geven. De pagina's zelf zijn uitgezet bij `mycel` (MY-346) en `dreamkit` (DK-801). Beide sturen een briefing terug met origin, twee proefsites, proefaccounts en SHA.

Staging draait besloten op `e2827b0aefe5d98164d2c65a401ebb8e56b6aac0`, dus nog zonder de export. Er is nu geen onafhankelijk werk dat alvast kan.

## Opdracht

1. Controleer beide sleutels met `~/.claude/bin/briefing-status MY-346` en `DK-801`. Niet geleverd: niet beginnen. Wel geleverd: lees het bewijs en de briefings die zij terugstuurden.
2. Zet de bestemmingen van `pilot-atelier` en `pilot-collectie` in `deploy/staging/compose.yaml` als `IMAGE_CREATOR_DESTINATIONS`, met de exacte origins uit die briefings. Open één PR. Hij bepaalt waar een beeld heen mag, dus een onafhankelijke flagship-sessie reviewt en merget.
3. Na die merge: rol de gemergde SHA uit volgens het [draaiboek](../reference/staging-app.md), vraag Auth om proefaccounts en doe de [stagingproef](briefs/dki-4-beeld-naar-cms.md#stagingproef). Eerst Mycel, dan WordPress. Let bij het aanmelden op de loginpagina's met wachtwoord en tweede factor: alleen de eerste loginpagina is al gecontroleerd op de header die de vensters scheidt.
4. Geslaagd: lever Dreamkit Docs de schermnamen en beelden (DKI-9) en rond DKI-4 af.
5. Overschrijf deze handoff bij overdracht en neem het doorgeefblok over. Na stap 2 is dat de review-en-merge van de PR.

## Doorgeefblok

### Beheer van de host

- Lezen en deployen in Coolify kan zonder Touch-ID met de agenttoken, zie `bolster-admin/scripts/coolify/README.md`. Een instelling wijzigen, zoals de SHA, vraagt het beheertoken en Touch-ID.
- De containerlog lees je met `bolster-admin/scripts/coolify/ssh.sh`, container `9yetlddfnze4ewi8hf65yggw-app-1`.
- Een nieuwe proef met accounts vraagt weer een toegang per deelnemer, zie [§ 2](../reference/staging-app.md#2-voorbereiden). Auth heeft het [script](https://github.com/bolsterdigital/Dreamkit-Auth/blob/main/docs/reports/dka-95/README.md#opnieuw-draaien) om de proef te herhalen.
- Een aanmelding met een echt account is op de huidige SHA nog niet gedaan. Dat gebeurt bij de stagingproef van DKI-4.

### DKI-9

Dreamkit Docs vraagt in `dreamkit-image-creator--from--dreamkit-docs--2026-12-15.md` om schermnamen en beelden van de werkende pilot. Dat kan pas na de stagingproef van DKI-4. De briefing blijft tot dan open.

## Terugkeer-check

Geen open punten.

## Extra van Jaap
