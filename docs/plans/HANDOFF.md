**Rol:** stuur

# Review-en-merge PR #9 (DKI-4 stap A, export in de editor), tier flagship-review

## Stand bij vertrek

16 december 2026. [PR #9](https://github.com/bolsterdigital/dreamkit-image-creator/pull/9) staat open op `75c4c301c8603d8d5dd3575d6aeb0b7f5f1a2c53`, gebouwd door de workhorse, CI groen. Een redacteur die de beeldmaker vanuit een CMS-pagina opent, kan het beeld met alt-tekst in Media van het eigen project zetten. De PR-tekst noemt de uitkomst per proef, de UI-gate, drie aanvullingen op het berichtcontract en één afwijking van de brief.

Staging draait besloten op `e2827b0aefe5d98164d2c65a401ebb8e56b6aac0`. Compose heeft in deze PR nog geen bestemmingen, dus uitrollen hoeft pas bij stap D.

## Opdracht

1. Review PR #9 onafhankelijk op de exacte SHA, met de lens `security` en daarnaast `contract`. Lees de [bouwbrief](briefs/dki-4-beeld-naar-cms.md) en het [berichtcontract](../reference/cms-export.md), in de versie van de PR. Kijk vooral naar `src/lib/cms.ts`, `src/lib/server/destinations.ts` en de voorbeeldpagina `e2e/cms/media-page.js`, want Mycel en Dreamkit nemen die over.
2. Controleer de UI-gate volgens `ui-action-layout`. Leg het oordeel met de beoordeelde SHA vast in de PR.
3. Merge bij akkoord met groene checks alleen die SHA en doe `merge-housekeeping`. Haal de claim voor stap A van het claimbord. DKI-4 zelf blijft open voor stap C en D. Vraag bij bezwaar gericht herstel.
4. Voer daarna stap B uit: twee briefings, aan `mycel` en aan `dreamkit`, volgens [§ Opdracht aan de ontvangers](briefs/dki-4-beeld-naar-cms.md#opdracht-aan-de-ontvangers). Noem de merge-SHA, het contract, de voorbeeldpagina en de drie aanvullingen uit de PR. Publiceer ze met `briefings.sh publish`.
5. Overschrijf deze handoff en neem het doorgeefblok over. Stap D wacht op beide briefings. Zet dan `Wacht op:` met hun sleutels erin.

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
