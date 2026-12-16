**Rol:** stuur

# Uitwerksessie DKI-4 (beeld naar het CMS), zodra de contracten er zijn

Wacht op: MY-342, DK-765

## Stand bij vertrek

16 december 2026. [PR #8](https://github.com/bolsterdigital/dreamkit-image-creator/pull/8) (DKI-12) is goedgekeurd en gemerged als `c64e325`. Staging draait sinds 07:11 UTC besloten op `e2827b0aefe5d98164d2c65a401ebb8e56b6aac0` en de probe is groen. Een aanmelding met een echt account is op deze SHA nog niet gedaan. Dat gebeurt bij de exportproef van DKI-4.

Er is geen startbare opdracht zolang een van beide contracten ontbreekt. Er is geen werk dat onafhankelijk hiervan kan beginnen.

## Opdracht

1. Controleer beide contracten met `~/.claude/bin/briefing-status MY-342` en `DK-765`. Is er een niet geleverd, stop dan en meld welke.
2. Lees het bewijs bij beide briefings en item 4 in [TODO.md](TODO.md). Lees ook het [integratieoverzicht](../reference/integrations.md).
3. Schrijf de bouwbrief voor DKI-4 in `docs/plans/briefs/`. Begin met het uploadpad van Mycel, daarna de lichte WordPress-koppeling. Neem projectscheiding, alt-tekst, terugweg en gedrag bij uitval op als proeven op staging. Het item is `flagship-review`.
4. Overschrijf deze handoff met de bouwopdracht en neem het doorgeefblok over.

## Doorgeefblok

### Contracten voor DKI-4

- **MY-342** staat open bij `mycel`: welke themawaarden en welk uploadpad de beeldmaker kan gebruiken, alt-tekst en de terugweg naar Media.
- **DK-765** staat op de TODO van `dreamkit`: hetzelfde voor WordPress Media.

### Beheer van de host

- Lezen en deployen in Coolify kan zonder Touch-ID met de agenttoken, zie `bolster-admin/scripts/coolify/README.md`. Een instelling wijzigen, zoals de SHA, vraagt het beheertoken en Touch-ID.
- De containerlog lees je met `bolster-admin/scripts/coolify/ssh.sh`, container `9yetlddfnze4ewi8hf65yggw-app-1`.
- Een nieuwe proef met accounts vraagt weer een toegang per deelnemer, zie [§ 2](../reference/staging-app.md#2-voorbereiden). Auth heeft het [script](https://github.com/bolsterdigital/Dreamkit-Auth/blob/main/docs/reports/dka-95/README.md#opnieuw-draaien) om de proef te herhalen.

### DKI-9

Dreamkit Docs vraagt in `dreamkit-image-creator--from--dreamkit-docs--2026-12-15.md` om schermnamen en beelden van de werkende pilot. Dat kan pas na DKI-4. De briefing blijft tot dan open.

## Terugkeer-check

Geen open punten.

## Extra van Jaap
