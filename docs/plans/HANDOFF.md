**Rol:** stuur

# Review-en-merge PR #11, tier flagship-review

Onafhankelijke review van [PR #11](https://github.com/bolsterdigital/dreamkit-image-creator/pull/11), het proefscript en de uitkomst van de stagingproef van DKI-4 (TODO-item 4, tier `flagship-review`). De sessie die de PR bouwde, reviewt hem niet.

## Stand bij vertrek

17 december 2026. De stagingproef van DKI-4 is geslaagd: acht van acht stappen op Mycel en WordPress, in één run met de accounts uit DKA-107, op beeldmaker `6afed2a9`. Daarna is de app gestopt en gestart. WordPress bleef werken en de probe slaagt. De PR raakt geen appcode: alleen `e2e/staging/`, de bouwbrief en het draaiboek.

Afgehandeld: het bewijs staat bij DKI-14, DKI-15 en DKI-19 (`delivered`). De opruimbriefings DK-832 (aan `dreamkit`) en MY-353 (aan `mycel`) zijn gepubliceerd. `deelnemer-a` en `deelnemer-b` zijn van de host gehaald en hun toegangsbestanden verwijderd. De Dreamkit ID-accounts zijn weg, dat heeft Auth teruggelezen.

## Opdracht

1. Review PR #11. Let vooral op:
   - `e2e/staging/control.ts` tegen het contract van Auth: `dreamkit-auth/docs/reference/proefaccounts.md` § Image Creator-staging en `scripts/image-creator-proefaccounts.py`.
   - Of [§ Uitkomst](briefs/dki-4-beeld-naar-cms.md#uitkomst-17-december-2026) elke rij van de proeftabel dekt. Twee punten zijn maar deels gemeten. De opgeslagen Mycel-beelden zijn tijdens de stop niet met een account geopend, en het lidmaatschap is niet in het CMS ingetrokken. Beslis of dat genoeg is voor "Klaar als" van item 4 of dat er een extra proef nodig is. Een extra proef vraagt nieuwe accounts en Mycel-uitnodigingen. Combineer die dan met de beelden voor item 9.
2. Leg het oordeel met de beoordeelde SHA vast in de PR. Bij akkoord met groene checks: merge alleen die SHA en draai `merge-housekeeping`. Is item 4 klaar, verplaats het dan naar `done/register.md`.
3. Overschrijf deze handoff met het eerstvolgende uitvoerwerk uit het doorgeefblok (item 16) en neem de rest van het doorgeefblok over.

## Doorgeefblok

### Na de review

- **Item 16** [flagship-review], startbaar. Haal `beeldproef` uit de bestemmingen in `deploy/staging/compose.yaml` en rol uit volgens het [draaiboek](../reference/staging-app.md). Zet na de uitrol een `note` met de SHA op DK-832: `~/.claude/bin/meta briefings.sh note dreamkit--from--dreamkit-image-creator--2026-12-17.md --text "…"`. Pas dan verwijdert Dreamkit de site.
- **Item 9** [workhorse], startbaar (DKI-9). Voor de beelden van de redacteursroute zijn nieuwe accounts via het commando van Auth nodig (één Touch-ID), twee nieuwe Mycel-uitnodigingen voor dezelfde adressen (aanvragen bij `mycel`) en nieuwe deelnemerstoegang op de host (draaiboek § 2: stop en start met zes seconden ertussen, daarna oude toegang `401`). Gebruik voor WordPress `wortelschot`. Het account daar blijft staan tot DKI-9 geleverd is (afspraak in DK-832).

### Kan los van de review

Voor item 17 (eigen huisstijl) en item 18 (fotolayout) is eerst een bouwbrief nodig. Overleg eerst met Jaap welke van de twee voorgaat.

### Beheer van de host

- Lezen, deployen, stoppen en starten in Coolify kan zonder Touch-ID met de agenttoken, zie `bolster-admin/scripts/coolify/README.md`. App-UUID `9yetlddfnze4ewi8hf65yggw`. Een instelling wijzigen, zoals de SHA, vraagt het beheertoken en Touch-ID.
- De containerlog lees je met `bolster-admin/scripts/coolify/ssh.sh`, container `9yetlddfnze4ewi8hf65yggw-app-1`.
- In `/data/coolify/proxy/image-creator-staging.htpasswd` staat alleen `beheer`. De WordPress-accounts staan in `~/.local/state/dk801-proef/`.

## Terugkeer-check

Geen open punten.

## Extra van Jaap
