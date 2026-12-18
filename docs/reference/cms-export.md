# Een beeld overdragen aan het CMS

Contract voor DKI-4, vastgesteld op 16 december 2026. De kant van de beeldmaker is gebouwd in `src/lib/cms.ts`. De CMS-pagina's van Mycel ([PR #658](https://github.com/bolsterdigital/mycel/pull/658)) en WordPress ([PR #774](https://github.com/bolsterdigital/dreamkit/pull/774)) zijn gebouwd en staan op proefsites klaar voor de [stagingproef](../plans/done/dki-4-beeld-naar-cms.md#stagingproef). [`e2e/cms/media-page.js`](../../e2e/cms/media-page.js) is een werkend voorbeeld van zo'n pagina, zie [§ Voorbeeld](#voorbeeld). Het contract geldt voor elke CMS-pagina die de beeldmaker opent. De bronnen zijn het [Mycel-contract](https://github.com/bolsterdigital/mycel-planning/blob/5bee4add2f93c18608b81358816e24fc5a61ad5a/reference/beeldmaker-contract.md) (MY-342) en het [WordPress-contract](https://github.com/bolsterdigital/dreamkit/blob/a452d8c2c0da4ee1abe8908e8db66046d166a348/docs/reference/image-creator-wordpress-media.md) (DK-765). Waar dit document afwijkt, staat de reden erbij.

## Kern

1. Een pagina onder Media in het CMS opent de beeldmaker in een eigen venster. De twee vensters praten met `postMessage`.
2. De CMS-pagina slaat het beeld op, met de sessie en de rechten van de redacteur in dat CMS. De beeldmaker krijgt geen sleutel van het CMS en de servers praten niet met elkaar.
3. Beide kanten controleren het project. Een beeld uit project A kan alleen naar een bestemming die bij A geregistreerd staat, en de CMS-pagina neemt alleen haar eigen project aan.

## Wat iedere kant vooraf weet

| Kant       | Instelling                                                                 | Herkomst                                                                                |
| ---------- | -------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| Beeldmaker | Per project nul of meer bestemmingen: `name`, `origin` en bij Mycel `site` | Serverinstelling, meegestuurd via `requireProject`. Nooit uit het adres of een bericht. |
| CMS-pagina | De origin van de beeldmaker en de eigen projectsleutel                     | Instelling van de site of installatie. Nooit uit het adres of een bericht.              |

`site` is nodig omdat alle Mycel-sites hetzelfde beheeradres delen. De origin zegt daar dus niet welke site het is. Een WordPress-site heeft een eigen origin en laat `site` weg.

## Berichten

Elk bericht is een object met `schema: 'dreamkit.image-export/draft-1'`, een `kind` en `project`. Beide kanten negeren alles wat niet aan deze vorm voldoet. Een antwoord van het CMS met een onbekend veld of een te lange `message` valt daar ook onder.

| `kind`      | Van        | Overige velden                                   | Betekenis                                                                                    |
| ----------- | ---------- | ------------------------------------------------ | -------------------------------------------------------------------------------------------- |
| `ready`     | Beeldmaker | geen                                             | De editor staat open voor dit project. Gaat naar elke geregistreerde origin van het project. |
| `connected` | CMS        | `site` bij Mycel                                 | Deze pagina hoort bij het project en kan nu een beeld ontvangen.                             |
| `export`    | Beeldmaker | `exportKey`, `file` (een `File`), `title`, `alt` | Sla dit beeld op.                                                                            |
| `stored`    | CMS        | `exportKey`                                      | Het staat in Media, nieuw of al eerder opgeslagen onder dezelfde sleutel.                    |
| `refused`   | CMS        | `exportKey`, `reason`, eventueel `message`       | Niet opgeslagen. `message` is gewone tekst voor de redacteur, hooguit 300 tekens.            |

`reason` is `signed-out`, `forbidden`, `too-large`, `rejected` of `unknown`. Gebruik `unknown` als het CMS zelf niet weet of het beeld is opgeslagen, bijvoorbeeld na een time-out.

**Titel en alt-tekst.** Beide zijn één regel gewone tekst en nooit leeg. De titel heeft hooguit 240 tekens, de alt-tekst hooguit 500.

**Exportsleutel.** De vorm is `<ontwerp>.<revisie>.<formaat>`, zoals in het WordPress-contract, bijvoorbeeld `7f3a….1.vierkant`. Het ontwerp is een willekeurig kenmerk per geopende editor. De revisie gaat omhoog zodra beeld, titel of alt-tekst sinds de vorige export is veranderd. Nog eens proberen zonder wijziging houdt dus dezelfde sleutel. De sleutel is een kenmerk en geeft geen toegang.

## Regels voor de beeldmaker

1. Stuur altijd naar een geregistreerde origin, nooit naar `*`. De browser levert het bericht dan alleen af als het openende venster die origin heeft.
2. Neem een bericht alleen aan als `event.source` het openende venster is, `event.origin` geregistreerd staat bij dit project, `project` klopt en `site` gelijk is aan de registratie.
3. Begin elke export met een nieuwe `ready` en wacht hooguit drie seconden op `connected`. Alleen de bestemming die de redacteur op het scherm ziet, telt. Blijft dat uit, dan is de CMS-pagina gesloten, herladen of verlaten. Stuur het bestand dan niet en bied de download aan.
4. Wacht na `export` hooguit 150 seconden. Mycel stopt zelf na 120 seconden. Daarna is de uitkomst onbekend.
5. Stuur op geen enkele pagina `Cross-Origin-Opener-Policy`, ook niet op fouten en de callback. Ook `same-origin-allow-popups` verbreekt aan deze kant de koppeling.

## Regels voor de CMS-pagina

1. Open `<beeldmaker>/projects/<projectsleutel>` met `window.open` vanuit een klik, zonder `noopener`, en bewaar de verwijzing naar dat venster.
2. Neem een bericht alleen aan als `event.source` dat venster is, `event.origin` de ingestelde beeldmaker is en `project` de eigen sleutel is. Antwoord naar die origin, nooit naar `*`.
3. Beantwoord elke `ready` meteen met `connected`, ook als het venster al verbonden is. Een `connected` die niet op een `ready` volgt, telt niet voor een export.
4. Controleer het bestand zoals bij elke andere upload en gebruik de bestaande uploadroute met haar eigen rechten- en CSRF-controle.
5. Toon na opslaan een link naar het media-item. De redacteur komt daar terug als het venster van de beeldmaker sluit.
6. Verstuur zelf geen `Cross-Origin-Opener-Policy: same-origin` op deze ene pagina. `same-origin-allow-popups` mag wel.

## Voorbeeld

`npm run dev` start naast de beeldmaker een klein CMS met twee sites op één origin. Open <http://localhost:5175/sites/site-1/media/create> en kies **Maak een beeld**. Neem de controles uit `media-page.js` over, en vervang de upload door de eigen route met sessie en rechten. Het voorbeeld heeft geen aanmelding en bewaart beelden alleen in het geheugen.

## Waarom een venster, ook voor Mycel

- **WordPress** heeft deze route nodig: een iframe kan niet langs Dreamkit ID en uploaden vanaf de beeldmaker vraagt een sleutel per site.
- **Mycel** kan met dezelfde route toe. Er komt een eigen pagina onder Media met de bestaande sessie en uploadroute, en de beeldmaker hoeft maar één overdracht te onderhouden.
- **Een ingebouwde editor in Mycel** blijft het einddoel uit het [productplan](https://dash-links.jaapstronks.nl/open/document/dreamkit-image-creation-kit). Die vraagt nu een gedeeld pakket met een licentie die bij AGPL past, dertien lettertypen en werken binnen het strengere beveiligingsbeleid van het beheer. Dat is veel voor een editor met één layout zonder foto. Zie item 13 op de [werklijst](../plans/TODO.md).
- **De prijs:** een Mycel-redacteur werkt in een tweede venster en heeft de rol voor de beeldmaker in Dreamkit ID nodig.

## Wat is gemeten

Op 16 december 2026, met drie lokale origins (CMS, beeldmaker, login), een omleiding naar de login en terug, en een `File` van 3 MB. Chromium, Firefox 162 en WebKit 27.2 uit Playwright gaven dezelfde uitkomst.

| Header op de CMS-pagina    | Openend venster na aanmelden | Bestand ontvangen |
| -------------------------- | ---------------------------- | ----------------- |
| geen                       | beschikbaar                  | ja                |
| `same-origin` (Mycel nu)   | weg                          | nee               |
| `same-origin-allow-popups` | beschikbaar                  | ja                |

Met `same-origin-allow-popups` op de CMS-pagina en dezelfde header of `same-origin` op de beeldmaker was het openende venster in alle drie weg. Het venster sluiten met `window.close()` werkte overal, ook na de omleiding.

De gebouwde beeldmaker geeft met aanmelding en export dezelfde drie uitkomsten in Chromium, Firefox en WebKit (proef 1 en 2 in `e2e/export.spec.ts`).

**Afwijking van het WordPress-contract.** Dat geeft een eenmalige code mee achter het `#` van het adres. De beeldmaker stuurt een bezoeker zonder sessie al op de server door naar Dreamkit ID, dus de pagina kan die code niet eerst bewaren. Na aanmelden met een klik was het `#`-deel in alle drie de browsers weg. Alleen bij een aanmelding zonder tussenstap bleef het staan. De handdruk met `ready` en `connected` komt na het aanmelden en heeft dat probleem niet. De controle op venster, origin en project vervangt de code.

De kaart van nu is ongeveer 130 KB (twee huisstijlen, lange titel). De uploadgrens van 2 MB op de WordPress-servers (DK-793) staat de proef dus niet in de weg. Fotokaarten kunnen boven die grens uitkomen. Dezelfde PNG gaat naar download en CMS; de CMS-grens wordt met de bestaande weigering afgehandeld. De redacteur kan de PNG dan lokaal downloaden. De exportsleutel krijgt bij het staande formaat het suffix `staand`.
