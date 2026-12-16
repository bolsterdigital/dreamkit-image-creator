**Rol:** stuur

# Review-en-merge PR #8 (DKI-12 aanmeldpogingen), tier flagship-review

## Stand bij vertrek

16 december 2026. [PR #8](https://github.com/bolsterdigital/dreamkit-image-creator/pull/8) staat open op `e2827b0aefe5d98164d2c65a401ebb8e56b6aac0`, gebouwd door de workhorse, CI groen. Een lopende aanmelding staat niet meer in het geheugen van de server maar versleuteld in een cookie van de eigen browser. De PR-tekst noemt het bewijs, één afwijking van het voorstel en vijf aandachtspunten.

Staging draait besloten op `5c316fd31c1eb1de7a996d7551058805dc177e10` voor DKI-4. Alleen het account `beheer` werkt nog, voor de probe.

## Opdracht

1. Review PR #8 onafhankelijk op de exacte SHA, met de lens `security`. Lees DKI-12 in [TODO.md](TODO.md). Kijk vooral naar `src/lib/server/session.ts` en naar de afwijking bij de bestemming (aandachtspunt 1 in de PR).
2. Leg het oordeel met de beoordeelde SHA vast in de PR en noem of die SHA op staging mag.
3. Merge bij akkoord met groene checks alleen die SHA en doe `merge-housekeeping`. Rond DKI-12 af in TODO.md en haal de voorwaarde uit item 5. Vraag bij bezwaar gericht herstel.
4. Na akkoord krijgt staging de nieuwe SHA volgens [§ 2 en § 3 van het draaiboek](../reference/staging-app.md#2-voorbereiden). Een instelling wijzigen in Coolify, zoals de SHA, vraagt Touch-ID van Jaap. `deploy/`, `Dockerfile` en de lockfile zijn niet gewijzigd. Werk daarna de draaiende SHA in het draaiboek bij.
5. Overschrijf deze handoff. Neem het doorgeefblok over. Zijn MY-342 en DK-765 dan nog niet geleverd, dan is er na de uitrol geen startbare opdracht.

## Doorgeefblok

### DKI-4 wacht op twee contracten

- **MY-342** bij `mycel`: welke themawaarden en welk uploadpad de beeldmaker kan gebruiken, alt-tekst en de terugweg naar Media.
- **DK-765** op de TODO van `dreamkit`: hetzelfde voor WordPress Media.

Controleer met `~/.claude/bin/briefing-status MY-342` en `DK-765`. Zijn beide geleverd, dan is een uitwerksessie voor de bouwbrief de volgende stap.

### Beheer van de host

- Lezen en deployen in Coolify kan zonder Touch-ID met de agenttoken, zie `bolster-admin/scripts/coolify/README.md`. Een instelling wijzigen vraagt het beheertoken en Touch-ID.
- De containerlog lees je met `bolster-admin/scripts/coolify/ssh.sh`, container `9yetlddfnze4ewi8hf65yggw-app-1`.
- Een nieuwe proef met accounts vraagt weer een toegang per deelnemer, zie [§ 2](../reference/staging-app.md#2-voorbereiden). Auth heeft het [script](https://github.com/bolsterdigital/Dreamkit-Auth/blob/main/docs/reports/dka-95/README.md#opnieuw-draaien) om de proef te herhalen.

### DKI-9

Dreamkit Docs vraagt in `dreamkit-image-creator--from--dreamkit-docs--2026-12-15.md` om schermnamen en beelden van de werkende pilot. Dat kan pas na DKI-4. De briefing blijft tot dan open.

## Terugkeer-check

Geen open punten.

## Extra van Jaap
