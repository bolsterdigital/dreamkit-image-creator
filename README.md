# Dreamkit Image Creator

Zelfstandige beeldmaker voor social posts, campagnes en publicaties. De eerste bouwopdracht is één vierkante social layout met verschillende huisstijlprofielen.

```sh
npm ci
npm run verify
npm run dev
```

Open de lokale app, wijzig de tekst, kies een huisstijl en download de PNG. De tekst blijft in de browser. De voorlopige, uitvoerbare huisstijlvalidatie staat in `src/lib/brand/profile.ts`, met fictieve fixtures voor een site en een Directus-project.

- [Architectuur en planning](docs/README.md)
- [Handoff](docs/plans/HANDOFF.md)

## Vierkante kaart

De browser tekent rechtstreeks op een canvas van 1080 × 1080 pixels. Het voorbeeld schaalt met CSS en de download leest dezelfde pixels. Inter en Raleway komen uit lokale Fontsource-pakketten (Latijnse subset). Andere tekens kunnen terugvallen op systeemfonts. De weergave kan per browser verschillen. Er is geen opslag, logo, foto of CMS-export.

De titel volgt het meetprincipe van Dreamkit `infra/og-service/src/fit.js`. Na het laden van de fonts meet Canvas de regels op woordgrenzen, steeds twee pixels kleiner. Onder 64 px voor de titel of 40 px voor de bijtekst stopt de export met een melding. Witruimte en regeleinden worden samengevoegd. Mycel schaalt in `packages/media-sharp/src/share-card.ts` een foto beeldvullend en begrenst de uitsnede rond het focuspunt. Die stap is pas relevant bij foto's. Deze tekstkaart heeft geen serverrenderer nodig.

Draai na `npx playwright install chromium` de browserproeven met `npx playwright test`. Zie de [smalle weergave](docs/reports/kaart-320.png). De editor bevat geen tekstlinks of navigatierijen. Onderstreep toekomstige links in lopende tekst. Geef navigatierijen een zichtbaar pijltje en een klikbare hele rij met een ononderstreepte titel.
