**Rol:** uitvoer

# DKI-4 stap D voor Mycel, bestemmingen in Compose en de stagingproef, tier flagship-review

## Stand bij vertrek

16 december 2026. [PR #9](https://github.com/bolsterdigital/dreamkit-image-creator/pull/9) is na [flagship-review](https://github.com/bolsterdigital/dreamkit-image-creator/pull/9#pullrequestreview-6368405711) gemerged als `529126bb7275112a7d7663be07e004fe92cf7eff`. De editor kan een beeld aan een CMS-pagina geven.

Mycel is klaar (MY-346, geleverd). Adres, twee proefsites, uitnodigingen en SHA staan in briefing DKI-14, `dreamkit-image-creator--from--mycel--2026-12-16.md` in `_meta`. WordPress volgt apart, zie het doorgeefblok.

Staging draait besloten op `e2827b0aefe5d98164d2c65a401ebb8e56b6aac0`, dus nog zonder de export.

## Opdracht

1. Lees DKI-14 en claim item 4 in de [TODO](TODO.md).
2. Zet de twee Mycel-bestemmingen in `deploy/staging/compose.yaml` als `IMAGE_CREATOR_DESTINATIONS`, met `name`, `origin` en `site` exact uit DKI-14. Werk de regel over bestemmingen in het [draaiboek](../reference/staging-app.md#1-hoe-de-toegang-werkt) bij. Open één PR. Hij bepaalt waar een beeld heen mag, dus een onafhankelijke flagship-sessie reviewt en merget.
3. Na die merge: rol de gemergde SHA uit volgens het [draaiboek](../reference/staging-app.md) en vraag Auth om de proefaccounts, met precies de adressen uit DKI-14. Doe daarna de Mycel-rijen van de [stagingproef](briefs/dki-4-beeld-naar-cms.md#stagingproef). Let bij het aanmelden op de loginpagina's met wachtwoord en tweede factor: alleen de eerste loginpagina is al gecontroleerd op de header die de vensters scheidt.
4. Geslaagd: sluit DKI-14 met bewijs. DKI-4 blijft open tot de WordPress-proef ook geslaagd is.
5. Overschrijf deze handoff bij overdracht en neem het doorgeefblok over. Na stap 2 is dat de review-en-merge van de PR.

## Doorgeefblok

### DKI-4 stap D voor WordPress

- Zelfde route als hierboven: de WordPress-bestemmingen in een eigen Compose-PR (`flagship-review`), uitrol, en de WordPress-rijen van de stagingproef. Daarna is DKI-4 klaar en volgt DKI-9.
- Wacht op: de terugbriefing van `dreamkit` met de origins van twee proefsites, vrij zodra `~/.claude/bin/meta briefings.sh open dreamkit-image-creator` haar toont.
- Wacht niet tot DK-801 zelf gesloten is. `dreamkit` sluit die pas na onze stagingproef, dus `briefing-status DK-801` blijft tot dan "niet geleverd". De code staat in [PR #774](https://github.com/bolsterdigital/dreamkit/pull/774), die op flagship-review wacht.

### Beheer van de host

- Lezen en deployen in Coolify kan zonder Touch-ID met de agenttoken, zie `bolster-admin/scripts/coolify/README.md`. Een instelling wijzigen, zoals de SHA, vraagt het beheertoken en Touch-ID.
- De containerlog lees je met `bolster-admin/scripts/coolify/ssh.sh`, container `9yetlddfnze4ewi8hf65yggw-app-1`.
- Een nieuwe proef met accounts vraagt weer een toegang per deelnemer, zie [§ 2](../reference/staging-app.md#2-voorbereiden). Auth heeft het [script](https://github.com/bolsterdigital/Dreamkit-Auth/blob/main/docs/reports/dka-95/README.md#opnieuw-draaien) om de proef te herhalen.
- Een aanmelding met een echt account is op de huidige SHA nog niet gedaan. Dat gebeurt bij de stagingproef van DKI-4.

### DKI-9

Dreamkit Docs vraagt in `dreamkit-image-creator--from--dreamkit-docs--2026-12-15.md` om schermnamen en beelden van de werkende pilot. Dat kan pas als de stagingproef van DKI-4 voor beide CMS'en is geslaagd. De briefing blijft tot dan open.

## Terugkeer-check

Geen open punten.

## Extra van Jaap
