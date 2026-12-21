# Item 27 · Regelafstand op de kaart

21 december 2026, uitvoersessie. [Bouwbrief](../../plans/done/item-27-titelregelafstand.md). De PNG's hieronder komen rechtstreeks uit `packages/image-editor/src/card.ts`, met de echte WOFF2-bestanden uit Fontsource in Chromium. Voor gebruikt de renderer uit `72ef990`, na de gewijzigde renderer. Beide gebruiken dezelfde fictieve kleuren, teksten en synthetische foto en logo. Open de PNG's op 100% (1080 px breed).

## Keuze

De vorige renderer gebruikte voor titel en bijschrift 120% van de lettergrootte per regel. Voor titels bepaalt nu de gemeten hoogte van `Hgj` in het gekozen lettertype en gewicht de regelafstand, plus 8% van de lettergrootte als ruimte tussen de letters van opeenvolgende regels. Als de werkelijke staartletters en accenten van twee opeenvolgende regels meer hoogte nodig hebben, vergroot die meting de afstand. Binnen één titel hebben alle regels dezelfde afstand. De buitenste regelposities behouden de oorspronkelijke ruimte, met extra ruimte bij hoge of diepe letters. Hetzelfde berekende blok wordt gebruikt voor passen en tekenen, inclusief plaatsing van het bijschrift. Voor het bijschrift blijft 120% de gewenste afstand en kan de meting alleen extra ruimte eisen.

De vergelijkingen laten zien dat vooral Bricolage Grotesque, Source Sans 3 en Source Serif 4 duidelijk compacter worden. De vettere, bredere Poppins heeft langere stok- en staartletters, waardoor de veilige winst kleiner is. Een vaste kleinere waarde zou bij dat font de accenten raken. De echte Dreamkit-huisstijl wordt later op besloten staging getoetst. Het huisstijlcontract kent hiervoor geen nieuwe instelling.

## PNG-bewijs

| Situatie                                        | Font, gewicht           | Titelgrootte voor → na (px) | Regelafstand voor → na (px) | Vrije ruimte tussen titelregels na (minimaal, px) | PNG                                                              |
| ----------------------------------------------- | ----------------------- | --------------------------- | --------------------------- | ------------------------------------------------- | ---------------------------------------------------------------- |
| Tekstkaart, accenten en staartletters           | Bricolage Grotesque 800 | 134 → 134                   | 161 → 142                   | 10,8                                              | [Voor](dreamkit-text-before.png) · [Na](dreamkit-text-after.png) |
| Tekstkaart, relatief smal                       | Source Sans 3 700       | 134 → 134                   | 161 → 136                   | 10,9                                              | [Voor](narrow-text-before.png) · [Na](narrow-text-after.png)     |
| Tekstkaart, breed                               | Poppins 800             | 134 → 134                   | 161 → 157                   | 10,8                                              | [Voor](wide-text-before.png) · [Na](wide-text-after.png)         |
| Tekstkaart, schreef                             | Source Serif 4 700      | 134 → 134                   | 161 → 142                   | 10,8                                              | [Voor](serif-text-before.png) · [Na](serif-text-after.png)       |
| Foto vierkant, zonder logo                      | Bricolage Grotesque 800 | 96 → 96                     | 116 → 101                   | 27,3                                              | [Voor](square-before.png) · [Na](square-after.png)               |
| Foto vierkant, met logo                         | Poppins 800             | 78 → 78                     | 94 → 92                     | 27,9                                              | [Voor](square-logo-before.png) · [Na](square-logo-after.png)     |
| Foto staand, zonder logo                        | Source Sans 3 700       | 96 → 96                     | 116 → 98                    | 27,4                                              | [Voor](portrait-before.png) · [Na](portrait-after.png)           |
| Foto staand, met logo en twee regels bijschrift | Bricolage Grotesque 800 | 86 → 94                     | 104 → 98                    | 7,6                                               | [Voor](portrait-logo-before.png) · [Na](portrait-logo-after.png) |
| Eén regel tekstkaart                            | Bricolage Grotesque 800 | 134 → 134                   | n.v.t.                      | n.v.t.                                            | [Voor](single-before.png) · [Na](single-after.png)               |
| Eén regel foto met logo                         | Bricolage Grotesque 800 | 96 → 96                     | n.v.t.                      | n.v.t.                                            | [Voor](single-photo-before.png) · [Na](single-photo-after.png)   |
| Lange tekstkaart (zeven regels)                 | Poppins 800             | 70 → 70                     | 84 → 82                     | 5,6                                               | [Voor](long-before.png) · [Na](long-after.png)                   |
| Lange fotokaart staand met logo (vijf regels)   | Bricolage Grotesque 800 | afgekeurd → 56              | n.v.t. → 59                 | 5,1                                               | [Na](long-photo-after.png)                                       |
| Foto vierkant zonder bijschrift, met logo       | Source Serif 4 700      | 94 → 96                     | 113 → 102                   | 8,0                                               | [Voor](no-caption-before.png) · [Na](no-caption-after.png)       |

De vrije ruimte in de tabel is gemeten tussen de werkelijke inktgrenzen (`actualBoundingBoxAscent` en `actualBoundingBoxDescent`). De tekst blijft boven de ondermarge en binnen de verticale tekstzone, ook op 56 px en zonder bijschrift. De horizontale uitlijning op de letterstart is gelijk gebleven, inclusief de gebruikelijke kleine optische overhang van bijvoorbeeld een `j`. Er zit vrije ruimte rondom het logo. De afstand tussen titel en bijschrift is in de getoonde beelden minimaal 37,3 px voor de fotokaart en 65,6 px voor de tekstkaart. Bijschriften blijven op 48 px, met bij twee regels dezelfde regelafstand van 58 px. De éénregelige tekstkaart is byte voor byte gelijk. De éénregelige fotokaart schuift 2,3 px naar beneden om het accent binnen de tekstzone te houden.

## Browserproeven

- `e2e/card.spec.ts` controleert de daadwerkelijke tekenposities met het geladen font, de compacte regelafstand, de ruimte voor accenten en bijschrift, de marges en de éénregelige en lange titel. Elke PNG-download is byte voor byte gelijk aan de preview.
- `e2e/photo.spec.ts` dekt beide formaten, meerdere logoverhoudingen, crop, transparantie, fouten, downloads en de smalle actiegroepen.
- `package-probe/tests/consumer.spec.ts` vergelijkt de echte app en de schone externe SvelteKit-host met het ingepakte pakket, inclusief meerregelige titel met een eigen font en logo op beide fotoformaten en op de tekstkaart. De PNG en save-callback leveren de previewbytes. De test omvat Chromium, Firefox en WebKit.

Er zijn geen gewijzigde bedienelementen of links. Bestaande editoracties blijven op 320 CSS px en 200% tekstmaat beproefd in foto- en pakketproeven. De editor bevat geen tekstlinks of navigatierijen. De bestaande app heeft onderstreepte links in lopende tekst en herkenbare navigatietabs met actieve onderbalk en focus.

Lokale uitkomst op de 0.1.1-versie, 21 december: `npm run verify` groen (76/76 tests, 0 typefouten, 0 waarschuwingen, format en productiebuild), `npx playwright test` 67/67 groen in Chromium (ook de navigatieproef), `npm run test:package` 3/3 groen (Chromium, Firefox en WebKit). De schone host bouwt uit `dreamkit-image-editor-0.1.1.tgz`, 15 bestanden, integriteit `sha512-B870iwkmGowBuKm6OhApvuXTyM1WNzZqfBvfyv4g6nweCLGkZAt4jAk2wXZ7Bjx/Mtdz+vMIXUH7BCpnvgXqug==`.

## Na review

De openbare 0.1.1-publicatie en de proef op besloten staging worden uitgevoerd vanuit de onafhankelijk goedgekeurde SHA, volgens [DKI-23](../dki-23/acceptatie.md#publicatie-19-december-2026) en het [stagingdraaiboek](../../reference/staging-app.md). De bestaande Dreamkit-huisstijl en catalogus blijven intact. Na bevestiging van versie, integriteit, stagingbeeld en preview/PNG-gelijkheid volgt de overdracht aan Mycel.

## Onafhankelijke review en lokale proef met de echte huisstijl, 21 december

[Akkoord op PR #21](https://github.com/bolsterdigital/dreamkit-image-creator/pull/21#issuecomment-7908546459) op `f517e3212fad807b657bf0ee81ace317a82d08e6`, squash-merge `a05f171fa88ecf2d194f42210138e6722dde97cc`. Beide CI-runs geslaagd, inclusief 67 Chromium-proeven en pakketproef. In de onafhankelijke sessie ook alle drie pakketbrowsers groen. De renderer en de deploymentbestanden zijn gelijk aan de gereviewde bron; ten opzichte van de gesloten stagingversie is alleen de pakket- en testcode veranderd.

Met een alleen-lezen query op besloten staging is de gepubliceerde revisie 1 van Dreamkit opgehaald. Hiermee is de goedgekeurde productiebuild lokaal met een verse testdatabase en synthetische identiteit beproefd. De echte huisstijl gebruikt Bricolage Grotesque 700, Funnel Sans 400 en heeft geen logo. De drie downloads zijn op exportgrootte bekeken en zijn byte-identiek aan de bijbehorende canvaspreview. Alle titelregels en het bijschrift passen, ook met accenten en staartletters. De achtergrondpixel komt overeen met het gepubliceerde profiel.

| Lokale export met Dreamkit revisie 1                         | Titelregels | Titelgrootte (px) | Regelafstand (px) | Kleinste vrije regelruimte (px) | Ruimte titel-bijschrift (px) |
| ------------------------------------------------------------ | ----------: | ----------------: | ----------------: | ------------------------------: | ---------------------------: |
| [Tekstkaart](dreamkit-rev1-local-tekstkaart.png)             |           3 |               134 |               141 |                            11,3 |                         69,0 |
| [Vierkante fotokaart](dreamkit-rev1-local-foto-vierkant.png) |           2 |                88 |                91 |                            10,3 |                         46,5 |
| [Staande fotokaart](dreamkit-rev1-local-foto-staand.png)     |           2 |                96 |                99 |                            11,0 |                         47,9 |

Op de tekstkaart nam de regelafstand af van 161 naar 141 px. Deze PNG's komen uit de lokale editor met de gepubliceerde huisstijl en een synthetische foto. De proef van de werkelijke stagingingang volgt na uitrol. De stagingcatalogus is uitsluitend gelezen.

### Nulmeting bij de eerdere vrijgavepoging, 21 december

- Tarball opnieuw gemaakt uit `git archive` van `a05f171fa88ecf2d194f42210138e6722dde97cc`. Alle 15 bestanden vergeleken met Git, integriteit `sha512-B870iwkmGowBuKm6OhApvuXTyM1WNzZqfBvfyv4g6nweCLGkZAt4jAk2wXZ7Bjx/Mtdz+vMIXUH7BCpnvgXqug==`. Lokaal in `.scratch/review-21-publish/`. Registry toont nog 0.1.0; `npm whoami` geeft E401 en de nieuwe interactieve login wacht op Jaap. Publicatie en de briefing aan Mycel volgen nadat de account toegang geeft.
- Staging staat gezond op `3e83089e96e6e7020cd2e292e352d136df871f18`, probe op alle zeven routes groen. Back-up van 10:06:17 UTC in `~/.local/state/dki-3-staging/image-creator-20261221T100617Z.dump`, modus 0600, 15.016 bytes, `pg_restore --list` las zeven tabeldata-items. Voor de volgende poging opnieuw een dump maken. Alleen-lezen nulmeting van data, runtime-env (zonder app-SHA) en volume in `.scratch/review-21-stage-before.txt`. Coolify SHA wijziging strandde op twee verlopen Touch-ID-pogingen, de oude SHA is teruggelezen. Uitrol en echte browserproef wachten.

### Besloten stagingproef, 21 december 2026

Coolify-uitrol `dnixtvmormreahzzmvvq4upy` vanuit `a05f171fa88ecf2d194f42210138e6722dde97cc`. De applicatie-, pakket- en deploymentbron komen overeen met de onafhankelijk gereviewde SHA. Vóór de uitrol is een nieuwe dump gemaakt om 10:51:21 UTC (0600, 15.016 bytes, zeven tabeldata-items met `pg_restore --list`). Alleen de commit-SHA in Coolify is gewijzigd; de host-Compose komt op drie Coolify-labels per dienst na overeen met de repo. App en database zijn gezond, er zijn geen hostpoorten, het bestaande databasevolume en de netwerktopologie zijn gecontroleerd. De hashes van de runtime-env (app-SHA genormaliseerd) en de dump van de catalogusdata zijn gelijk aan de nulmeting. Beide migraties zijn actueel en de profielrevisies staan op Dreamkit 1, Proefatelier 2 en Proefcollectie 3. Na de korte 503 tijdens de start is de probe op alle zeven routes groen, inclusief de Basic-weigering en exacte `/health`-versie.

Jaap heeft zich aangemeld met zijn permanente Dreamkit ID-toekenning in een apart Chromium-testvenster op de besloten stagingapp. Dezelfde synthetische titel, bijtekst en effen foto als bij de lokale proef zijn vanuit Beeld maken ingevuld. De downloads kwamen byte voor byte overeen met de respectievelijke canvaspreview, zijn op exportgrootte gecontroleerd en tonen dezelfde inktmetingen als lokaal. De huisstijl is alleen gelezen. De browsercontext is na de proef gesloten.

| Stagingexport                                                  | Afmetingen  | Titelregels | Titelgrootte (px) | Regelafstand (px) | Kleinste vrije regelruimte (px) | Ruimte titel-bijschrift (px) |
| -------------------------------------------------------------- | ----------- | ----------: | ----------------: | ----------------: | ------------------------------: | ---------------------------: |
| [Tekstkaart](dreamkit-rev1-staging-tekstkaart.png)             | 1080 × 1080 |           3 |               134 |               141 |                            11,3 |                         69,0 |
| [Vierkante fotokaart](dreamkit-rev1-staging-foto-vierkant.png) | 1080 × 1080 |           2 |                88 |                91 |                            10,3 |                         46,5 |
| [Staande fotokaart](dreamkit-rev1-staging-foto-staand.png)     | 1080 × 1350 |           2 |                96 |                99 |                            11,0 |                         47,9 |

Alle drie uitsneden en marges kloppen, de accenten en staartletters zijn vrij en het bijschrift is leesbaar. De achtergrondpixel komt overeen met de gepubliceerde huisstijl. Na de browserproef is de hash van de catalogusdata opnieuw gelijk aan de nulmeting. Het pakketmanifest in de draaiende appcontainer meldt 0.1.1.

### Openbare pakketpublicatie, 21 december 2026

Met de bestaande npm-account `jaapstronks` is `dreamkit-image-editor@0.1.1` na afzonderlijke interactieve publicatiebevestiging openbaar gepubliceerd. De registry levert [de versie](https://www.npmjs.com/package/dreamkit-image-editor/v/0.1.1), MIT-licentie en tarball `https://registry.npmjs.org/dreamkit-image-editor/-/dreamkit-image-editor-0.1.1.tgz` met integriteit `sha512-B870iwkmGowBuKm6OhApvuXTyM1WNzZqfBvfyv4g6nweCLGkZAt4jAk2wXZ7Bjx/Mtdz+vMIXUH7BCpnvgXqug==`. Na de verwerking bleef een eerdere 404 nog tijdelijk in de CDN-cache staan. De publieke tarball is byte voor byte gelijk aan het geïnspecteerde archief uit de gemergede Git-bron. Een schone openbare installatie van de exacte pakketnaam en versie met lege gebruikers- en globale npm-configuratie, eigen cache en zonder auth-tokenvariabelen is geslaagd; de lockfile geeft de verwachte versie, openbare URL en integriteit. Alle 15 geïnstalleerde bestanden zijn opnieuw vergeleken met Git, volledig gelijk. MY-370 bevat de vrijgavegegevens en het beeldbewijs aanvullend op MY-369 en MY-367.
