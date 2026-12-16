# Dreamkit Image Creator

Zelfstandige beeldmaker voor social posts, campagnes en publicaties. De eerste bouwopdracht is één vierkante social layout met verschillende huisstijlprofielen.

```sh
npm ci
npm run verify
npm run dev
```

`npm run dev` start ook een synthetische Dreamkit ID met een eigen certificaat. Open <http://localhost:5173/projects/pilot-atelier>, accepteer dat certificaat en kies account a (Proefatelier), b (Proefcollectie) of c (geen rol). Wijzig de tekst, kies een huisstijl en download de PNG. Account d heeft beide projecten. Open <http://localhost:5175/sites/site-1/media/create> om vanuit een klein voorbeeld-CMS te beginnen en het beeld daar op te slaan, volgens het [exportcontract](docs/reference/cms-export.md). De tekst blijft in de browser tot je exporteert. De voorlopige, uitvoerbare huisstijlvalidatie staat in `src/lib/brand/profile.ts`, met fictieve fixtures voor beide projecten.

Elke projectaanvraag controleert de toegang opnieuw op de server. Een nieuwe route krijgt projectgegevens via `requireProject` en hoort onder `/projects/[projectKey]`. Importeer fixtures alleen in `src/lib/server`, want de bundel voor de browser is openbaar. Zie het [draaiboek voor staging](docs/reference/staging-app.md).

- [Architectuur en planning](docs/README.md)
- [Handoff](docs/plans/HANDOFF.md)

## Vierkante kaart

De browser tekent rechtstreeks op een canvas van 1080 × 1080 pixels. Het voorbeeld schaalt met CSS en de download leest dezelfde pixels. Inter en Raleway komen uit lokale Fontsource-pakketten (Latijnse subset). Andere tekens kunnen terugvallen op systeemfonts. De weergave kan per browser verschillen. Er is geen opslag, logo of foto.

De titel volgt het meetprincipe van Dreamkit `infra/og-service/src/fit.js`. Na het laden van de fonts meet Canvas de regels op woordgrenzen, steeds twee pixels kleiner. Onder 64 px voor de titel of 40 px voor de bijtekst stopt de export met een melding. Witruimte en regeleinden worden samengevoegd. Mycel schaalt in `packages/media-sharp/src/share-card.ts` een foto beeldvullend en begrenst de uitsnede rond het focuspunt. Die stap is pas relevant bij foto's. Deze tekstkaart heeft geen serverrenderer nodig.

Draai na `npx playwright install chromium` de browserproeven met `npx playwright test`. Zie de smalle weergave [zonder](docs/reports/kaart-320.png) en [met CMS](docs/reports/export-320.png). De proeven draaien op de productiebuild. CI gebruikt Chromium. Voor WebKit en Firefox: `E2E_HTTPS=1 npx playwright test export -g "proef [12]:" --browser=webkit`. WebKit slaat knoppen standaard over met Tab, dus de toetsenbordproeven zijn daar rood. De tekstlinks zijn **Naar Portal** op de start- en meldingsschermen en **Probeer opnieuw** bij een storing. Beide zijn onderstreept in rust. Er zijn geen navigatierijen. Onderstreep toekomstige links in lopende tekst. Geef navigatierijen een zichtbaar pijltje en een klikbare hele rij met een ononderstreepte titel.
