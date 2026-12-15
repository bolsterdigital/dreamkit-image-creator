**Rol:** uitvoer

# Bouw DKI-3 projecttoegang, tier flagship-review

Wacht op: DKA-87

## Stand bij vertrek

De hostproef van DKI-5 is op 15 december 2026 geslaagd. `https://beeldmaker-staging.dreamkit.eu` staat besloten open met de tijdelijke Auth-listener op SHA `ad8987d3082b572281a6c392f8ac8409ef5ed386`. De metingen staan in het [draaiboek § 5](../reference/staging-host.md#5-uitgevoerde-proef-op-15-december-2026) en als notitie bij [DKA-87](https://github.com/CIIICnl/_meta/blob/main/briefings/open/dreamkit-auth--from--dreamkit-image-creator--2026-12-15.md). Jaap heeft bevestigd dat de ingang open blijft tot Auth klaar is met de voorproef.

Auth herhaalt de controle, laat de registratiespecificatie onafhankelijk door het flagship reviewen en registreert daarna de stagingclient. Auth is gevraagd een briefing aan deze repo te sturen zodra de voorproef klaar is of wordt afgebroken. De twee toegangsbestanden, de nulmetingen en `toegang.sh` staan op de beheer-Mac onder `~/.local/state/dki-5-preflight.dee7DYPO/`, map `0700` en bestanden `0600`.

De afspraak van woensdag 16 december is vervallen. De taak in Dash is afgevinkt, het agendablok verwijderd en de dagstart bijgewerkt.

## Opdracht

1. Controleer `briefing-status DKA-87` en kijk met `briefings.sh open dreamkit-image-creator` of Auth om opruiming vraagt. Vraagt Auth om opruiming, voer die dan uit volgens [draaiboek § 4](../reference/staging-host.md#4-stop-en-herstel), ook als DKA-87 nog openstaat. Controleer de stop, de ingetrokken toegang, beide netwerken en het A-record. Leg het resultaat vast bij DKA-87. Dit deel staat los van de bouw.
2. Is DKA-87 geleverd, lees dan de bewijsstukken van DKA-87 en DKP-47, de [bouwbrief](briefs/dki-3-projecttoegang.md) en het [routecontract](../reference/staging-auth-routes.md). Claim DKI-3 en bouw één PR met tier `flagship-review`.
3. Stem de gezamenlijke stagingproef af zodra DKP-48 is geleverd. Leg de uitkomsten en resterende stagingstappen vast in de PR.
4. Laat elke wijziging aan Compose of de beveiligingsgrens afzonderlijk door een flagship-sessie reviewen. De beeldmaker vervangt de listener op dezelfde host, dus dat geldt ook voor de nieuwe app-configuratie.
5. Draag de exacte SHA over voor onafhankelijke flagship-review en overschrijf deze handoff. Bewaar het doorgeefblok zolang de afhankelijkheden openstaan.

## Doorgeefblok

### DKI-5

Het item blijft open tot de toegang is ingetrokken en de host is opgeruimd. De publieke vrijgave volgt na werkende login- en exportproeven.

### DKI-9

Dreamkit Docs vraagt in `dreamkit-image-creator--from--dreamkit-docs--2026-12-15.md` om schermnamen en beelden van de werkende pilot. Dat kan pas na de projecttoegang (DKI-3) en de export naar CMS'en (TODO-item 4). De briefing blijft tot dan open.

## Terugkeer-check

Geen open punten.

## Extra van Jaap
