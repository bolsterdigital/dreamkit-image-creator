**Rol:** uitvoer

# Uitvoer DKI-12: grens op anonieme aanmeldpogingen, tier flagship-review

## Stand bij vertrek

16 december 2026, ochtend. DKI-3 is afgerond. De [gezamenlijke proef](https://github.com/bolsterdigital/dreamkit-image-creator/pull/7#issuecomment-7761946904) met echte accounts slaagde. Geen open PR's en geen claims. `src/`, `deploy/` en de lockfile op `main` zijn gelijk aan de goedgekeurde SHA `5c316fd31c1eb1de7a996d7551058805dc177e10`.

Staging blijft op die SHA besloten draaien voor DKI-4. De toegang van de deelnemers is ingetrokken. Alleen het account `beheer` werkt nog, voor de probe.

DKI-4 (export naar CMS'en) wacht op twee contracten, zie het doorgeefblok. DKI-12 staat daar los van en is nodig vóór de publieke vrijgave.

## Opdracht

1. Claim DKI-12 in [TODO.md](TODO.md) en werk op een branch vanaf `main`.
2. Schrijf eerst de test die het probleem laat zien: een lopende aanmelding sneuvelt na meer dan 10.000 anonieme pogingen. Bouw daarna de oplossing uit het item. Wijk je af van het voorstel, leg de reden in de PR uit.
3. Werk [§ 1 van het draaiboek](../reference/staging-app.md#1-hoe-de-toegang-werkt) bij als de plek van de aanmeldgegevens verandert. Voor een nieuw geheim geldt eerst de skill `sleutels`.
4. Draai `npm run verify` en de browserproeven. Open de PR. Niet zelf mergen en niet naar staging brengen.
5. Overschrijf deze handoff met de review-en-merge-sessie voor die PR, tier `flagship-review`. Neem het doorgeefblok over. Noem daarin dat staging na akkoord de nieuwe SHA krijgt volgens [§ 2 en § 3](../reference/staging-app.md#2-voorbereiden), en dat een instelling wijzigen in Coolify Touch-ID vraagt.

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
