# Schermnamen en labels

Wat een redacteur op de schermen van de beeldmaker en de CMS-ingangen leest, voor de handleiding van Dreamkit Docs (DKI-9). Gelezen uit de code op 17 december 2026. De beelden met versie, route, rol en stap maakt `e2e/staging/beelden.ts`; zie het [stagingdraaiboek § 6](staging-app.md#6-beelden-voor-de-handleiding). Wijzig je hier een label, werk dan dit overzicht bij en meld het aan `dreamkit-docs`.

## Beeldmaker

Bronnen: `src/lib/i18n/nl.ts`, `src/routes/+layout.svelte`, `src/routes/+page.svelte`, `src/routes/+error.svelte` en `src/routes/projects/[projectKey]/+page.svelte`.

| Scherm                | Adres                            | Naam en labels                                                                                                                                                                                                                                                                                                                    |
| --------------------- | -------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Kop van elke pagina   | alle                             | **Dreamkit Image Creator**. Aangemeld staat rechts de knop **Afmelden**; die eindigt op de ingang.                                                                                                                                                                                                                                |
| Zelfstandige ingang   | `/`                              | Kop **Open de beeldmaker vanuit Portal**, met "Kies in Portal je project en daarna Beeldmaker. Je komt dan meteen in de juiste huisstijl." Er is geen projectkeuze in de beeldmaker zelf: het project komt uit Portal of het CMS.                                                                                                 |
| Editor                | `/projects/<projectsleutel>`     | Tabtitel "<project> · Dreamkit Image Creator". Boven de kop de projectnaam, kop **Maak een socialkaart**, velden **Titel** en **Bijtekst (optioneel)**, knop **Download PNG**. Onder de voorvertoning "Voorbeeld · 1080 × 1080 px". Heeft het project meer dan één huisstijl, dan staat er een keuze **Huisstijl** met hun namen. |
| Download              | idem                             | Een PNG van 1080 × 1080 px met de naam van de huisstijl, zoals `pilot-atelier.png`.                                                                                                                                                                                                                                               |
| Editor vanuit een CMS | idem, geopend door de CMS-pagina | Daarbij het veld **Alt-tekst**, vooraf ingevuld uit titel en bijtekst, de regel "Het beeld wordt openbaar in Media van <site>." en de knop **Zet in Media** naast **Download PNG**. Tijdens het opslaan "Bezig met opslaan…", daarna "Het beeld staat in Media van <site>." en de knop heet **Sluit en ga terug**.                |
| Fout                  | elk adres                        | 403 **Je hebt geen toegang tot dit project**, 401 **Je bent niet meer aangemeld**, 400 **Aanmelden is niet gelukt**, 404 **Deze pagina bestaat niet**, 503 **We kunnen je toegang nu niet controleren** met de link **Probeer opnieuw**. De uitleg per fout staat in `nl.ts`.                                                     |

Meldingen in de editor bij **Zet in Media**, uit `nl.ts`:

- Zonder alt-tekst: "Vul een alt-tekst in."
- CMS-sessie verlopen: "Je bent afgemeld in je CMS. Meld je daar in een ander tabblad aan en probeer het opnieuw."
- Geen recht in het CMS: "Je mag in dit CMS geen beelden toevoegen. Download het beeld of vraag de beheerder om toegang."
- Te groot of geweigerd: "Het CMS heeft het beeld geweigerd. Download het beeld.", of de reden die het CMS zelf geeft.
- Uitkomst onbekend: "We weten niet of het beeld is opgeslagen. Kijk eerst in Media voordat je het opnieuw probeert."
- CMS-pagina dicht: "De pagina in je CMS is niet meer open. Download het beeld of open de beeldmaker opnieuw vanuit Media."

## Portal

Portal toont bij een project waarvoor je de rol hebt de link **Beeldmaker ↗** op de regel **Ook** ([Portal-contract](https://github.com/bolsterdigital/Dreamkit-Dashboard/blob/main/docs/reference/image-creator.md), [DKA-95](https://github.com/bolsterdigital/Dreamkit-Auth/blob/main/docs/reports/dka-95/README.md)). Die opent de editor van dat project, zonder CMS, dus alleen met **Download PNG**. Er is geen beeld van: aanmelden bij Portal maakt een gebruiker in Portal, en de proefaccounts mogen dat niet.

## WordPress

Plugin `wings-image-creator` 0.1.1 in `dreamkit`, Nederlandse vertaling `languages/wings-image-creator-nl_NL.po`, gelijk aan `main` op `1e82cdcd4`.

- **Ingang:** in het menu onder **Media** het item **Maak een afbeelding**.
- **Pagina:** kop **Maak een afbeelding**, met "De beeldmaker opent in een nieuw venster, in de huisstijl van je organisatie. Je meldt je daar aan met je Dreamkit ID. Laat deze pagina open staan: die ontvangt de afbeelding en zet haar in Media." en "Een afbeelding in Media is openbaar, net als de titel en de alt-tekst." Knop **Open de beeldmaker**.
- **Na opslaan:** "De afbeelding staat in Media." en per beeld de link "Bekijk “<titel>” in Media". Die opent het item, met de alt-tekst in het veld **Alternatieve tekst**.
- **Meldingen:** pop-up tegengehouden, afgemeld ("Je bent afgemeld bij WordPress. Meld je opnieuw aan in een ander tabblad, laat deze pagina open staan en stuur de afbeelding nog een keer vanuit de beeldmaker."), geen recht, te groot, geweigerd en uitkomst onbekend, alle in de `.po`.

## Mycel

`apps/web/src/i18n/nl/media.ts` en `routes/(admin)/admin/[tenant]/media/` in `mycel`, gelijk aan `main` op `ea474967`. Mycel heeft geen versieadres.

- **Ingang:** op **Media** de knop **Beeld maken**.
- **Pagina:** kop **Beeld maken**, met "Maak een beeld in de huisstijl van deze site. De beeldmaker opent in een eigen venster, en wat je daar exporteert komt in Media te staan." Knop **Beeldmaker openen** en "Laat deze pagina open zolang je werkt: zij slaat het beeld op."
- **Na opslaan:** "Het beeld staat in Media.", onder **Opgeslagen beelden** de link "Bekijk “<titel>” in Media" met de **Alt-tekst** en "Plak de alt-tekst bij het beeld zodra je het in een pagina of artikel zet."
- **Meldingen:** pop-up tegengehouden, uitgelogd met de knop **Inloggen (opent een nieuw tabblad)**, geen recht, te groot, niet opgeslagen en uitkomst onbekend.

## Beheer van de huisstijl

Bestaat nog niet. De huisstijlen staan als vaste bestanden in de code; een beheerder kan geen bron kiezen, vergelijken of publiceren. Dat bouwt item 17. Er zijn dus geen schermen, labels of beelden voor de tweede helppagina, en ook geen gedrag bij bronuitval om te beschrijven.
