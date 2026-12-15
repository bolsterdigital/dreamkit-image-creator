**Rol:** uitvoer

# Hostproef DKI-5, tier workhorse

## Stand bij vertrek

De goedgekeurde configuratie is `ad8987d3082b572281a6c392f8ac8409ef5ed386`, gemerged via [PR #6](https://github.com/bolsterdigital/dreamkit-image-creator/pull/6) als `f35f209` na [onafhankelijke flagship-review](https://github.com/bolsterdigital/dreamkit-image-creator/pull/6#pullrequestreview-6358950959). De veertien labels staan nu als lijst, omdat Coolify 4.7.10 in Raw Compose eigen labels als lijst-items toevoegt. De effectieve Compose is gelijk aan de eerder goedgekeurde `b682c4447c73a08906f01556f052e86868ee8aa7`. De review bootste Coolify's bewerking na en mat de afscherming lokaal. Een geslaagde start in Coolify, DNS, TLS en de deelnemersproef zijn nog niet bewezen.

De eerste start op 15 december 2026 om 19:41 UTC mislukte vóór er een container bestond. De host is daarna teruggedraaid en teruggelezen: geen wachtwoordbestand, geen proefnetwerk, geen appnetwerk, app gestopt, proxy gezond op de oorspronkelijke netwerken, listenerhash ongewijzigd. DNS is niet gewijzigd. De nulmeting van 19:31 UTC staat op de beheer-Mac onder `~/.local/state/dki-5-preflight.dee7DYPO/avond-2026-12-15/`. De bestanden `approved-compose.*` in de map erboven horen bij de vorige SHA.

Jaap heeft de agent op 15 december opgedragen het toegangsscript zelf te draaien en de app in Coolify te starten. `~/.local/state/dki-5-preflight.dee7DYPO/toegang.sh` maakt twee accounts (`deelnemer-a` en `deelnemer-b`) met willekeurige wachtwoorden, plaatst het bcrypt-bestand en maakt het proefnetwerk met alleen de proxy. De combinaties komen in `deelnemer-a.toegang` en `deelnemer-b.toegang` ernaast, modus `0600`. Het script is één keer geslaagd en daarna teruggedraaid. De probe leest een combinatie via stdin: `node scripts/staging.ts < <bestand>`.

DKA-89 is geleverd. Om 13:52 UTC op 15 december 2026 gaven beide autoritatieve deSEC-servers NXDOMAIN voor A, AAAA en CNAME. De deSEC-API gaf nul RRsets voor dit subdomein. De proxy draait met HTTP-01 en standaardafscherming. De inventaris van Docker-routerlabels, dynamische proxybestanden en Coolify-services gaf geen andere stagingroute of wildcardtreffer. Op de host heeft de Auth-listener de goedgekeurde SHA-256 `46f78700cd0f0fb3142b2391c2985bb10626134f75f303d88f04804541b5dee1`, eigenaar `root:root` en modus `0644`. De DNS-, proxy- en appgegevens voor herstel staan op de beheer-Mac onder `~/.local/state/dki-5-preflight.dee7DYPO/`, mapmodus `0700` en bestandsmodus `0600`. Actualiseer de nulmeting vóór appstart.

Coolify-app `dreamkit-image-creator-staging` staat gestopt. De app staat nog op de vorige SHA `b682c4447c73a08906f01556f052e86868ee8aa7`. De API bevestigde het Compose-pad en Raw Compose. Automatische deployments, previews en aansluiting van de app op een vooraf ingesteld netwerk staan uit. De app heeft geen per-service-domeinen of runtimevariabelen. De opgeslagen Raw Compose is de vorige versie met labels als `sleutel: waarde` en moet bij de nieuwe SHA ververst zijn vóór de start. De draaiende Coolify-versie gebruikt het Raw-veld en voegt beheerlabels toe. Coolify kan daarnaast bij deploy een eigen netwerk maken en de proxy daarop aansluiten. Leg de aan- of afwezigheid van dat appnetwerk vast, controleer dat de listener uitsluitend op `dki-5-preflight` zit en neem een tijdens de proef aangemaakt, vrijgekomen appnetwerk mee in de nacontrole. GitHub bevestigde de repo-eigen alleen-lezen deploy key. De eerdere `git ls-remote` slaagde. BA-148 heeft de sleutel geregistreerd.

De gezamenlijke beheerproef staat woensdag 16 december 2026 van 10:00 tot 11:00 CET in Jaaps agenda. [Beheertaak in Dash](https://dash-links.jaapstronks.nl/open/todo/59a8164). Dagstartbijdrage `dreamkit-image-creator-dki-5-hostproef-2026-12-16`.

## Opdracht

1. Lees de [hostbrief](briefs/dki-5-host.md), het [hostdraaiboek](../reference/staging-host.md), het [probedraaiboek](../reference/staging-probe.md) en het [leveringsbewijs van DKA-89](https://github.com/CIIICnl/_meta/blob/main/briefings/evidence/2026-12/dreamkit-auth--from--dreamkit-image-creator--2026-12-15--2.md). Laad de skills sleutels en livegang. Stem met Jaap af of de proef nu of op de afspraak van woensdag loopt en wie welke beheerstap doet.
2. Actualiseer de nulmeting en controleer het herstelpad. Zet de Coolify-app op `ad8987d3082b572281a6c392f8ac8409ef5ed386`, lees de opgeslagen Compose terug en vergelijk die met de goedgekeurde versie. Alle meldingskanalen stonden op 15 december om 19:30 UTC uit, ook via de instance-instelling. Lees ze vlak vóór de start opnieuw uit.
3. Controleer dat de listener als bestand met de juiste hash op de host staat. Richt het proefnetwerk en de toegang per deelnemer in met `toegang.sh` en start de app. Wacht tot de router geladen is en tel een 404 niet als weigering.
4. Controleer de effectieve afscherming vóór DNS. Publiceer pas na de vier weigeringen met 401 en controleer geldige TLS vóór gebruik van deelnemerstoegang. Voer de probe en browsercontrole per deelnemer uit. Herstel bij afwijkingen onmiddellijk de uitgangssituatie.
5. Draag het live bewijs zonder geheimen over aan Auth via DKA-87. Leg notificaties, eventuele sleutelregisterbriefings en gecontroleerde intrekking en opruiming na de proef vast. Houd DKI-5 open tot de controles zijn afgerond. Houd registratie en Portal uit.
6. Laat elke wijziging aan Compose of de beveiligingsgrens eerst afzonderlijk door een flagship-sessie reviewen.
7. Overschrijf deze handoff met de bereikte stand en het concrete vervolg. Bewaar het doorgeefblok zolang de afhankelijkheden openstaan.

## Doorgeefblok

### DKI-3

DKP-47 is geleverd en gemerged. DKI-3 wacht op DKA-87 (`dreamkit-auth--from--dreamkit-image-creator--2026-12-15.md`), vrij bij outcome delivered met bewijs. Controleer dit met `briefing-status DKA-87` en lees daarna de twee bewijsstukken en de [bouwbrief](briefs/dki-3-projecttoegang.md). Claim DKI-3, bouw één PR met tier `flagship-review` en stem de gezamenlijke stagingproef af zodra DKP-48 is geleverd. Leg de proefuitkomsten en eventuele resterende stagingstappen vast in de PR. Draag de exacte SHA over voor onafhankelijke flagship-review.

### DKI-9

Dreamkit Docs vraagt in `dreamkit-image-creator--from--dreamkit-docs--2026-12-15.md` om schermnamen en beelden van de werkende pilot. Dat kan pas na de projecttoegang (DKI-3) en de export naar CMS'en (TODO-item 4). De briefing blijft tot dan open.

## Terugkeer-check

- [x] **DKI-7** Jaap heeft de beheerproef bevestigd en het beheeraccount gebruikt voor de repo-leestoegang en de gestopte app. De tijdelijke deelnemerstoegang volgt na DKA-89.
- [x] **DKI-8** Jaap heeft de beheerproef naar woensdagochtend 16 december verplaatst. Op 15 december is de proef in de avond op zijn verzoek begonnen en na de mislukte appstart teruggedraaid. De afspraak van woensdag blijft staan voor het vervolg.

## Extra van Jaap
