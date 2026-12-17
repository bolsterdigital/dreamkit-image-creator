# DKI-4 · Een beeld naar het CMS

**Afgerond op 17 december 2026.** De [uitkomst van de stagingproef](#uitkomst-17-december-2026) is [onafhankelijk beoordeeld](https://github.com/bolsterdigital/dreamkit-image-creator/pull/11#pullrequestreview-6389099399) in PR #11. De gebruikersroute voor Docs (DKI-9) loopt verder als TODO-item 9.

Tier `flagship-review`: de export raakt rechten en projectscheiding. Het berichtcontract staat in [cms-export.md](../../reference/cms-export.md) en is leidend voor velden en controles.

## Wat is er aan de hand

Een redacteur downloadt een beeld en zet het zelf in de mediabibliotheek. Dat kost stappen, de alt-tekst gaat verloren en het beeld kan op de verkeerde site belanden.

## Goed gedaan

Een redacteur klikt in Media op de knop voor een nieuw beeld, maakt het in de beeldmaker, kiest **Zet in Media** en vindt het terug in het CMS van het eigen project, met alt-tekst. Lukt het niet, dan blijft het ontwerp staan en werkt de download nog.

## Volgorde en eigenaars

| Stap | Eigenaar        | Levert                                                                                                        | Tier              |
| ---- | --------------- | ------------------------------------------------------------------------------------------------------------- | ----------------- |
| A    | Image Creator   | De export in de editor, bewezen tegen een synthetische CMS-pagina. Eén PR.                                    | `flagship-review` |
| B    | Image Creator   | Na de merge van A: twee briefings volgens [§ Opdracht aan de ontvangers](#opdracht-aan-de-ontvangers).        | `workhorse`       |
| C    | Mycel, Dreamkit | Ieder de eigen CMS-pagina, met de exacte origin en twee proefsites terug aan Image Creator.                   | bij de ontvanger  |
| D    | Image Creator   | De bestemmingen in Compose, een stagingstart en de [stagingproef](#stagingproef), voor beide CMS'en tegelijk. | `flagship-review` |

**Stand 17 december 2026:** A is gemerged als `529126b` ([review](https://github.com/bolsterdigital/dreamkit-image-creator/pull/9#pullrequestreview-6368405711)). B is gepubliceerd: MY-346 voor Mycel en DK-801 voor Dreamkit. Beide ontvangers hebben hun proefsites gemeld, Mycel in DKI-14 en Dreamkit in DKI-15. D loopt daarom voor beide CMS'en tegelijk. De bestemmingen zijn gemerged in [PR #10](https://github.com/bolsterdigital/dreamkit-image-creator/pull/10) ([review](https://github.com/bolsterdigital/dreamkit-image-creator/pull/10#pullrequestreview-6380690353)). Staging draait die versie sinds 16 december, 22:13 UTC. De stagingproef is op 17 december voor beide CMS'en geslaagd, met twee accounts met een beeldmakerrol uit DKA-107. Zie [de uitkomst](#uitkomst-17-december-2026).

## Stap A: wat je bouwt

1. **Bestemmingen.** Lees `IMAGE_CREATOR_DESTINATIONS`, JSON met per projectsleutel een lijst van `{ name, origin, site? }`. Valideer met zod bij de start: `origin` is exact een origin, `https` (alleen `localhost` mag `http`), en de projectsleutel bestaat in `projects.ts`. Een ongeldige waarde stopt de start met een duidelijke logregel. Ontbreekt de variabele, dan heeft geen project een bestemming. De waarden zijn niet geheim en komen in `deploy/staging/compose.yaml`, zodat de review ze meeneemt. Compose blijft in stap A zonder bestemmingen.
2. **Levering aan de browser.** Alleen `load` van het project geeft de bestemmingen mee, na `requireProject`. Geen bestemming in de clientbundel.
3. **Berichten.** Zet de schema's en de controles in een eigen module zonder Svelte, zodat `node --test` ze kan toetsen. Volg de regels voor de beeldmaker uit het contract, inclusief de nieuwe handdruk vóór elke export.
4. **Bestand.** Maak uit `canvas.toDataURL`, net als de download, een `File` met een leesbare naam uit de titel. Niet met `canvas.toBlob`: Chromium stelt dat uit tot de pagina niets te doen heeft, gemeten een seconde in de browserproeven. `title` is de titel van de kaart.
5. **Header.** Leg met een test vast dat geen enkel antwoord `Cross-Origin-Opener-Policy` heeft, en zet de reden als comment in `hooks.server.ts`.

De beeldmaker controleert de toekenning niet opnieuw bij de export. Het beeld staat dan al in de browser en is ook te downloaden. Het recht om op te slaan ligt bij het CMS, dat de eigen sessie bij elke upload toetst.

## Scherm

Zonder verbinding met een CMS blijft het scherm zoals het is, met alleen **Download PNG**. Na `connected` komen erbij:

- **Alt-tekst**, een tekstveld dat titel en bijtekst volgt tot de redacteur het zelf aanpast. Verplicht voor de export: een kaart met tekst is nooit decoratief.
- De zin "Het beeld wordt openbaar in Media van <naam van de bestemming>."
- **Zet in Media** als hoofdknop, met **Download PNG** als tweede knop.

| Situatie                        | Wat de redacteur ziet                                                                                   |
| ------------------------------- | ------------------------------------------------------------------------------------------------------- |
| Bezig                           | "Bezig met opslaan…" De knop blijft bezet. De velden staan vast tot er antwoord is.                     |
| `stored`                        | "Het beeld staat in Media van <naam>." Met de knop **Sluit en ga terug**, die het venster sluit.        |
| Geen `connected` vóór de export | "De pagina in je CMS is niet meer open. Download het beeld of open de beeldmaker opnieuw vanuit Media." |
| `signed-out`                    | "Je bent afgemeld in je CMS. Meld je daar in een ander tabblad aan en probeer het opnieuw."             |
| `forbidden`                     | "Je mag in dit CMS geen beelden toevoegen. Download het beeld of vraag de beheerder om toegang."        |
| `too-large`, `rejected`         | De tekst van het CMS als die er is, anders "Het CMS heeft het beeld geweigerd. Download het beeld."     |
| `unknown` of geen antwoord      | "We weten niet of het beeld is opgeslagen. Kijk eerst in Media voordat je het opnieuw probeert."        |

Alle meldingen staan in de bestaande statusregio en in `nl.ts`. Het ontwerp blijft in elke situatie staan. Er komen geen tekstlinks of navigatierijen bij.

**UI-gate.** Twee knoppen kunnen naast elkaar staan, dus de gate uit `ui-action-layout` geldt. Laat hele knoppen omslaan naar een kolom als de labels niet passen. Test op 320 CSS px en op 200% zoom, met de langste situatie (**Sluit en ga terug** naast **Download PNG**): volledige labels, tikvlak van minstens 44 bij 44 CSS px, geen horizontaal scrollen, zichtbare focus. Zet testnaam, uitkomst en schermafbeelding in de PR-body onder `UI-gate`.

## Proeven bij stap A

Laat `e2e/serve.ts` ook een kleine CMS-pagina op een eigen poort serveren, met twee sites op dezelfde origin. Die pagina volgt de regels voor het CMS uit het contract en dient daarna als voorbeeld voor Mycel en Dreamkit.

1. Openen vanuit de CMS-pagina zonder sessie, aanmelden, exporteren. De pagina ontvangt een PNG van 1080 × 1080 met titel, alt-tekst en sleutel.
2. Dezelfde proef met `same-origin-allow-popups` op de CMS-pagina. Met `same-origin` verschijnt **Zet in Media** niet en werkt de download.
3. Site 1 hoort bij `pilot-atelier`, site 2 bij `pilot-collectie`, op dezelfde origin. Met twee vensters open komt elk beeld op de eigen site aan. Een site met de projectsleutel van de ander krijgt geen verbinding.
4. Navigeer in het geopende venster naar het andere project waar de redacteur ook toegang toe heeft. Er komt geen verbinding en er gaat geen bestand naar het eerste CMS. Dit vraagt een proefaccount met beide rollen.
5. Een bericht van een andere origin, een ander venster, met een verkeerd project, een verkeerde `site` of een verkeerde vorm verandert niets.
6. Elke regel uit de situatietabel, waaronder een gesloten en een herladen CMS-pagina. Het ontwerp staat er daarna nog.
7. Opnieuw proberen zonder wijziging geeft dezelfde exportsleutel. Een andere titel of alt-tekst geeft een hogere revisie.
8. De hele route met alleen het toetsenbord.

Draai proef 1 en 2 ook eenmaal in WebKit en Firefox en noem de uitkomst in de PR. In CI volstaat Chromium.

**Klaar als:** `npm run verify` en alle browserproeven zijn groen, de bestaande toegangsproeven zijn ongewijzigd, de PR-body bevat de UI-gate en de uitkomst per proef, en een onafhankelijke flagship-sessie heeft de exacte SHA goedgekeurd en gemerged.

## Opdracht aan de ontvangers

Neem in beide briefings het contract en de voorbeeldpagina uit stap A op, met de merge-SHA. Vraag om de exacte origin van de CMS-pagina, twee proefsites gekoppeld aan `pilot-atelier` en `pilot-collectie`, en een proefaccount per site.

**Mycel**

- Een pagina onder Media volgens § 4 van het Mycel-contract, met de ingang in de actiegroep van de bibliotheek. Alleen zichtbaar bij `content:read`, `media:read` en `media:write`.
- `same-origin-allow-popups` op alleen deze route. Dat is een wijziging aan een beveiligingsheader en dus `flagship-review`. `applySecurityHeaders` laat een waarde die de route zelf zet al staan, en het beheer laadt elke pagina opnieuw, dus de header geldt ook echt.
- Upload via `send()` naar de bestaande route. Mycel ontdubbelt niet. Houd op de pagina bij welke sleutel al is opgeslagen en meld na een time-out `unknown`.
- Alt-tekst heeft geen veld op een mediabestand. Toon haar na de export op de pagina met een kopieerknop, naast de link naar het item.
- Een HTTPS-adres voor de proef met twee sites. De proefomgeving staat nu achter een SSH-tunnel op `localhost`.

**Dreamkit**

- De pagina en de exportsleutel volgens § 1, § 3 en § 4 van het WordPress-contract, met de handdruk uit dit contract in plaats van de code achter `#`.
- Twee proefsites zonder klantgegevens. DK-793 is voor deze kaart niet nodig.

## Stagingproef

Voor stap D. Zet de bestemmingen van beide projecten in Compose. Dat `pilot-atelier` in Portal geen website heeft, verandert niet: vanuit Portal geopend blijft alleen de download over. Volg het [draaiboek](../../reference/staging-app.md) voor de SHA, de start en een toegang per deelnemer. Vraag Auth om proefaccounts. Leg per proef SHA's, tijd en uitkomst vast, zonder persoonsgegevens.

**Al vastgesteld op 16 december 2026**, op `6afed2a9`, met tien wegwerpaccounts zonder rol uit `proefaccount.sh run`, alle verwijderd en teruggelezen:

- Beide WordPress-sites openen het juiste project, dus `WINGS_IMAGE_CREATOR_PROJECT` klopt met DKI-15.
- Geen loginpagina van Dreamkit ID stuurt `Cross-Origin-Opener-Policy`, ook niet die met wachtwoord en tweede factor. Het CMS-venster blijft tot het einde bereikbaar.
- Mediarecht zonder beeldmakerrol, voor WordPress (22:22 UTC): Dreamkit ID weigert na de tweede factor (`APP-m92d`, de organisatie van het account heeft geen toegang tot het project). Iemand zonder rol binnen de juiste organisatie werd in DKA-95 geweigerd met `APP-asb43`. Geen projectinhoud en geen nieuw mediabestand.
- Portal opent de beeldmaker met `noopener`. De proef "geopend vanuit Portal" kan daarom met het kale projectadres en hoeft geen Portal-gebruikers te maken.

**Het script** staat in `e2e/staging/`. `node e2e/staging/run.ts --rehearse` oefent tegen beide echte WordPress-sites met een lokale beeldmaker en een nagemaakte Dreamkit ID; dat telt niet als stagingproef. De echte proef draait onder het commando van Auth uit DKA-107, dat twee accounts met een beeldmakerrol maakt en na afloop verwijdert en terugleest: `image-creator-proefaccounts.py run -- node e2e/staging/run.ts` vanuit deze repo, met één Touch-ID. Het script trekt de rol van A in via de controlesocket van dat commando (`e2e/staging/control.ts`). Mislukt een eerdere stap, dan wacht `rol-weg` tot die hersteld is, want daarna kan A de editor niet meer openen. Het commando van Auth stopt na hooguit een uur. Het geeft de exitcode van het script door, 128+n na signaal n en 124 na het uur. Exitcode 1 betekent dat het opruimen niet bevestigd is (id en adres staan dan op stderr), dat er vóór het script iets misging, of dat een stap van het script mislukte. Lees dus altijd stderr. Stuur het nooit SIGKILL. Bij een stap die vastloopt op de rol of het opruimen gaat er een briefing naar `dreamkit-auth`.

| Proef                                                                        | Verwacht                                                                                         |
| ---------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| Redacteur opent vanuit Media, meldt zich aan met tweede factor en exporteert | Eén nieuw item op de eigen site. WordPress toont de alt-tekst, Mycel biedt haar aan bij de link. |
| Terug naar het CMS                                                           | De link opent het nieuwe item.                                                                   |
| Twee sites met elk een eigen project, twee vensters open                     | Elk beeld staat alleen op de eigen site.                                                         |
| Mediarecht zonder beeldmakerrol, en andersom                                 | Geen project in de beeldmaker. Geen opslag in het CMS, wel een download.                         |
| CMS-sessie verlopen of lidmaatschap ingetrokken tijdens het werk             | Melding, ontwerp blijft staan, na aanmelden lukt dezelfde export.                                |
| Upload valt uit of duurt te lang                                             | Melding dat de uitkomst onbekend is. WordPress maakt bij herhaling geen dubbel.                  |
| Beeldmaker gestopt                                                           | Het CMS en eerder opgeslagen beelden blijven werken.                                             |
| Geopend vanuit Portal                                                        | Alleen download, zoals nu.                                                                       |

### Uitkomst 17 december 2026

Geslaagd voor beide CMS'en: acht van acht stappen in één run, zonder reparatie. Beeldmaker `6afed2a9a6ef37d56426b94ce8479265c6364da1`, gelezen via `/health`. Mycel `7e05b76b` volgens DKI-14; Mycel heeft geen versieadres. Accounts uit `image-creator-proefaccounts.py` op Auth-commit `56b112c`, script op `22b33df`. Account A had `pilot-atelier` en werkte op `proefatelier` en `beeldproef`, account B had `pilot-collectie` en werkte op `proefcollectie` en `wortelschot`. Beide zijn na de run verwijderd en teruggelezen; de toekenningen staan weer op nul. Tijden in UTC.

| Proef                                                        | Tijd                         | Uitkomst                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| ------------------------------------------------------------ | ---------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Openen vanuit Media, aanmelden met tweede factor, exporteren | 09:47 WordPress, 09:48 Mycel | Geslaagd op alle vier de sites. Aanmelding met wachtwoord en code. Eén nieuw item op de eigen site. WordPress heeft de alt-tekst op het item, Mycel toont haar bij de link.                                                                                                                                                                                                                                                                                                                                     |
| Terug naar het CMS                                           | idem                         | Geslaagd. **Sluit en ga terug** sluit de editor; de link "Bekijk … in Media" opent het nieuwe item.                                                                                                                                                                                                                                                                                                                                                                                                             |
| Twee sites met elk een eigen project, twee vensters open     | idem, en 09:48:42            | Geslaagd. Per export telt alleen de eigen site één item op. Het andere project openen geeft 403 met de weigerpagina, vanaf alle vier de sites.                                                                                                                                                                                                                                                                                                                                                                  |
| Mediarecht zonder beeldmakerrol, en andersom                 | 09:49:43, en 16 december     | Geslaagd. De rol van A is tijdens het werk ingetrokken (door Auth teruggelezen om 09:49:45). De editor geeft na herladen 403, Media van `proefatelier` blijft 200 met de knop. B heeft de rol maar is geen lid van `proefatelier` en krijgt daar 403. Een account zonder rol werd op 16 december al geweigerd.                                                                                                                                                                                                  |
| CMS-sessie verlopen tijdens het werk                         | 09:48:49                     | Geslaagd op alle vier. Melding dat de redacteur is afgemeld, titel en alt-tekst blijven staan. Na aanmelden in een ander tabblad lukt dezelfde export en het CMS-venster blijft hetzelfde. Lidmaatschap intrekken in het CMS is niet apart gedraaid.                                                                                                                                                                                                                                                            |
| Upload valt uit                                              | 09:49:13                     | Geslaagd op alle vier. Melding dat de uitkomst onbekend is, het ontwerp blijft staan en er is precies één item bij. WordPress maakt bij herhaling geen tweede item. Mycel kent geen exportsleutel per item, daar is niet herhaald.                                                                                                                                                                                                                                                                              |
| Beeldmaker gestopt                                           | 09:51:08 tot 09:51:41        | Geslaagd voor WordPress, Mycel deels. De projectroutes geven 503. Op beide WordPress-sites werken de mediabibliotheek, de beeldmakerpagina en het item van vandaag met alt-tekst en beeld; de bestanden geven 200. Het beheer van Mycel is bereikbaar. De opgeslagen Mycel-beelden zijn niet met een account geopend, want de proefaccounts waren al weg; de server van Mycel vraagt niets bij de beeldmaker op (`apps/web/src/lib/server/admin/media/image-creator.ts`). Na de start om 09:53 slaagt de probe. |
| Geopend vanuit Portal                                        | 09:49:34                     | Geslaagd. Het kale projectadres toont geen **Zet in Media**. De download is een PNG van 1080 bij 1080, voor beide projecten.                                                                                                                                                                                                                                                                                                                                                                                    |

Daarna zijn `deelnemer-a` en `deelnemer-b` van de host gehaald (09:53:52). Hun oude toegang geeft 401, `beheer` en de probe werken.

Op de proefsites staan nu proefbeelden: tien in Media van `beeldproef`, negen op `wortelschot`, zes op `proefatelier` en vier op `proefcollectie`. Dreamkit en Mycel ruimen die op.

**DKI-4 is klaar als** deze proeven voor Mycel en WordPress zijn geslaagd en Dreamkit Docs de gebruikersroute met schermnamen en beelden heeft (DKI-9).

## Buiten scope

- Een foto uit de mediabibliotheek als bron. De editor heeft nog geen fotolayout.
- De huisstijl automatisch uit het CMS lezen. De proef gebruikt de synthetische profielen.
- Ontwerpen bewaren. Wie de beeldmaker herlaadt, begint opnieuw, zoals nu.
- De ingebouwde editor in Mycel (item 13) en een ingang in de mediakiezer.
- Registratie op productie.
