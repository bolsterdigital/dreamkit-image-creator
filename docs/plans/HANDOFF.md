**Rol:** stuur

# Review-en-merge PR #10 (DKI-4 stap D, bestemmingen op staging), tier flagship-review

## Stand bij vertrek

16 december 2026. [PR #10](https://github.com/bolsterdigital/dreamkit-image-creator/pull/10) staat open op `6afed2a9a6ef37d56426b94ce8479265c6364da1`, gebouwd door de workhorse. Compose krijgt per project een Mycel-site (DKI-14) en een WordPress-site (DKI-15). Er verandert geen code.

De WordPress-origins kwamen binnen terwijl Mycel aan de beurt was. Beide CMS'en gaan daarom samen door review, uitrol en proef.

Staging draait besloten op `e2827b0aefe5d98164d2c65a401ebb8e56b6aac0`, dus nog zonder de export.

## Opdracht

1. Review PR #10 onafhankelijk op de exacte SHA, met de lens `security`. Vergelijk `name`, `origin` en `site` met de briefings DKI-14 en DKI-15 in `_meta`. Leg het oordeel met de beoordeelde SHA vast in de PR.
2. Merge bij akkoord met groene checks alleen die SHA en doe `merge-housekeeping`. Haal de claim van het claimbord. DKI-4 blijft open voor de uitrol en de proef. Vraag bij bezwaar gericht herstel.
3. Overschrijf deze handoff met "DKI-4 stap D, uitrol en stagingproef" uit het doorgeefblok en neem de rest van het blok over. Dat is uitvoerwerk voor de workhorse.

## Doorgeefblok

### DKI-4 stap D, uitrol en stagingproef

Wacht op: de merge van PR #10.

1. Rol de gemergde SHA uit volgens het [draaiboek](../reference/staging-app.md). De SHA wijzigen in Coolify vraagt Touch-ID. Controleer op de host dat `IMAGE_CREATOR_DESTINATIONS` in `docker-compose.yaml` gelijk is aan de repo.
2. Vraag Auth met één briefing om de proefaccounts, met precies de twee adressen uit DKI-14, geverifieerd en elk met de beeldmakerrol van het eigen project. De WordPress-accounts staan los van Dreamkit ID (DKI-15), dus dezelfde twee accounts volstaan voor beide CMS'en. Vraag ook hoe de rol van één account tijdelijk weg kan, voor de proef "mediarecht zonder beeldmakerrol".
3. Doe de [stagingproef](briefs/dki-4-beeld-naar-cms.md#stagingproef) voor Mycel en WordPress. Let bij het aanmelden op de loginpagina's met wachtwoord en tweede factor: alleen de eerste loginpagina is al gecontroleerd op de header die de vensters scheidt. Tel in Mycel vanaf drie proefbeelden op `proefatelier` en één op `proefcollectie`.
4. Geslaagd: sluit DKI-14 en DKI-15 met bewijs. Meld de uitkomst met een briefing aan `dreamkit`, dan verwijderen zij de proefaccounts en de site `beeldproef`. Een fout in een CMS gaat als aparte briefing naar `mycel` of `dreamkit`. Daarna volgt DKI-9.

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
