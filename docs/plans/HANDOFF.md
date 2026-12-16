**Rol:** uitvoer

# Bouw DKI-4 stap A, de export in de editor

## Stand bij vertrek

16 december 2026. MY-342 en DK-765 zijn geleverd en verwerkt. De [bouwbrief](briefs/dki-4-beeld-naar-cms.md) en het [berichtcontract](../reference/cms-export.md) liggen vast. Er is nog niets gebouwd. Staging draait besloten op `e2827b0aefe5d98164d2c65a401ebb8e56b6aac0`.

Mycel en WordPress gebruiken dezelfde vensterroute. De koppeling is in Chromium, Firefox en WebKit gemeten met losse proefpagina's, nog niet met de beeldmaker zelf.

## Opdracht

1. Claim DKI-4 stap A op het claimbord in [TODO.md](TODO.md) en werk op een branch.
2. Bouw [stap A](briefs/dki-4-beeld-naar-cms.md#stap-a-wat-je-bouwt) uit de bouwbrief, met het [scherm](briefs/dki-4-beeld-naar-cms.md#scherm) en de [proeven](briefs/dki-4-beeld-naar-cms.md#proeven-bij-stap-a). Laad `ui-action-layout` voor het scherm. Compose blijft zonder bestemmingen.
3. Wijkt de bouw af van het berichtcontract, pas het contract dan in dezelfde PR aan en noem de reden. Mycel en Dreamkit bouwen erop.
4. Open één PR met de UI-gate en de uitkomst per proef. Merge haar niet.
5. Overschrijf deze handoff met de review-en-mergesessie voor die PR, tier `flagship-review`. Neem daarin op dat die sessie na de merge stap B uitvoert: de twee briefings aan `mycel` en `dreamkit` volgens [§ Opdracht aan de ontvangers](briefs/dki-4-beeld-naar-cms.md#opdracht-aan-de-ontvangers). Neem het doorgeefblok over.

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
