# Dreamkit Image Creator

Zelfstandige beeldmaker voor social posts, campagnes en publicaties. De eerste bouwopdracht is één vierkante social layout met verschillende huisstijlprofielen.

De huisstijlcatalogus staat in Postgres. Start er lokaal een en zet `DATABASE_URL`; de tests en de browserproeven maken daarnaast eigen databases en ruimen ze weer op.

```sh
docker run -d --name image-creator-pg -p 55432:5432 \
  -e POSTGRES_USER=image_creator -e POSTGRES_PASSWORD=image_creator -e POSTGRES_DB=image_creator \
  postgres:16.15-alpine
export DATABASE_URL=postgres://image_creator:image_creator@localhost:55432/image_creator
npm ci
npm run verify
npm run dev
```

`npm run dev` start ook een synthetische Dreamkit ID met een eigen certificaat, en een eigen database met de voorbeeldhuisstijlen als gepubliceerde profielen. Open <http://localhost:5173/projects/pilot-atelier>, accepteer dat certificaat en kies account a (Proefatelier), b (Proefcollectie) of c (geen rol). Wijzig de tekst, kies een huisstijl en download de PNG. Account d heeft beide proefprojecten. Account f beheert het nog lege project [Dreamkit](http://localhost:5173/projects/dreamkit). Account e beheert ook de huisstijl van Proefatelier: via **Huisstijl** maak, vergelijk en publiceer je profielen en voeg je eigen lettertypen toe. Open <http://localhost:5175/sites/site-1/media/create> om vanuit een klein voorbeeld-CMS te beginnen en het beeld daar op te slaan, volgens het [exportcontract](docs/reference/cms-export.md). De tekst blijft in de browser tot je exporteert. De voorlopige, uitvoerbare huisstijlvalidatie staat in `src/lib/brand/profile.ts`, met fictieve fixtures voor beide proefprojecten in `fixtures/brands/`. Die vullen een lege catalogus (`npm run seed -- --project <sleutel> <bestanden…>`); daarna beheert een beheerder ze in de app, zie [Huisstijlprofielen](docs/reference/brand-profile.md#catalogus-in-de-beeldmaker-item-17).

Elke projectaanvraag controleert de toegang opnieuw op de server. Een nieuwe route krijgt projectgegevens via `requireProject`, of via `requireBrandAdmin` voor beheer, en hoort onder `/projects/[projectKey]`. Welke organisatie en rollen een project openen staat in `IMAGE_CREATOR_PROJECTS`, voor de tests in `fixtures/projects.json`. Importeer fixtures alleen in `src/lib/server`, want de bundel voor de browser is openbaar. Zie het [draaiboek voor staging](docs/reference/staging-app.md) en het [productiedatabasecontract](docs/reference/production-database.md).

- [Architectuur en planning](docs/README.md)

## Vierkante kaart

De browser tekent rechtstreeks op een canvas van 1080 × 1080 pixels. Het voorbeeld schaalt met CSS en de download leest dezelfde pixels. De lettertypen komen uit lokale Fontsource-pakketten (Latijnse subset) of zijn eigen bestanden van het project; de editor laadt alleen wat de gepubliceerde profielen gebruiken. Andere tekens kunnen terugvallen op systeemfonts. De weergave kan per browser verschillen. Er is geen logo of foto.

De titel volgt het meetprincipe van [`dreamkit-infra/infra/og-service/src/fit.js`](https://github.com/bolsterdigital/dreamkit-infra/blob/main/infra/og-service/src/fit.js). Na het laden van de fonts meet Canvas de regels op woordgrenzen, steeds twee pixels kleiner. Onder 64 px voor de titel of 40 px voor de bijtekst stopt de export met een melding. Witruimte en regeleinden worden samengevoegd. Mycel schaalt in `packages/media-sharp/src/share-card.ts` een foto beeldvullend en begrenst de uitsnede rond het focuspunt. Die stap is pas relevant bij foto's. Deze tekstkaart heeft geen serverrenderer nodig.

Draai na `npx playwright install chromium` de browserproeven met `npx playwright test`. Zie de smalle weergave [zonder](docs/reports/kaart-320.png) en [met CMS](docs/reports/export-320.png). De proeven draaien op de productiebuild. CI gebruikt Chromium met de beperkte databaserol (`E2E_DB_RUNTIME=1 npx playwright test`). Voor WebKit en Firefox: `E2E_HTTPS=1 npx playwright test export -g "proef [12]:" --browser=webkit`. WebKit slaat knoppen standaard over met Tab, dus de toetsenbordproeven zijn daar rood. De tekstlinks zijn **Naar Portal** op de start- en meldingsschermen, **Probeer opnieuw** bij een storing en de links in de meldingen van het beheer. Ze zijn onderstreept in rust. Navigatie is niet onderstreept: de rij **Beeld maken** · **Huisstijl** is een tabrij met een onderbalk onder het actieve onderdeel, en in het overzicht is elk profiel een klikbare hele rij met kleurstaal en een pijltje. Onderstreep toekomstige links in lopende tekst en volg voor navigatie hetzelfde patroon.

Het gedeelde MIT-pakket staat in [`packages/image-editor`](packages/image-editor/README.md). `npm run test:package` verpakt het, installeert het buiten de repo in een SvelteKit-testhost op Mycels Svelte-versie, en vergelijkt beide editors onder het Mycel-CSP in Chromium, Firefox en WebKit. Gebruik `-- --project=chromium` voor alleen Chromium. De test gebruikt dezelfde lokale Postgres als de andere browserproeven.

Een nieuwe pakketversie gaat naar npm vanaf de onafhankelijk beoordeelde SHA, volgens [het verslag van 0.2.0](docs/reports/item-44/publicatie.md): archief uit `git archive`, elk bestand vergeleken met Git, daarna de controle vanaf de openbare registry met een schone installatie buiten de repo. Publiceren doet de accounthouder zelf in een gewoon terminalvenster; zonder terminal stopt `npm publish` met `EOTP`. De registry kan een aangenomen versie nog minuten als 404 tonen.

## CI en deploybewijs

De broncode is openbaar en draait op de gratis standaardrunners van GitHub; de planning staat in een private repo. Verificatie draait op PR's, pushes naar `main` en handmatige runs. PR's uit forks gebruiken `pull_request` met een alleen-lezen token en zonder secrets. Een beheerder keurt elke run van een externe bijdrager vooraf goed. De actions staan vast op een commit-SHA. Gebruik geen `pull_request_target` en geen eigen runners. De `changes`-job gebruikt de kleine Linux-runner voor de diff en alleen op administratieve wijzigingen de formatcheck. Andere wijzigingen krijgen de volledige `verify`-job op Linux met Node 22, dezelfde lockfile, Postgres 16 en Chromium. De productie-Compose wordt synthetisch gerenderd binnen `npm run verify` (Docker Compose v2 vereist, geen Docker-daemon nodig voor deze tests). Naast de bestaande staging- en analyticsproeven draait een afzonderlijke productie-originproef met `E2E_DB_RUNTIME=1 E2E_PRODUCTION=1 npx playwright test`; Chromium wijst uitsluitend naar de lokale issuer en app. De Compose-tests controleren ook de expliciet gegenereerde vrijgavedefinitie en weigering van ongewenste middleware-omschakeling. De extra productieproef inclusief build duurt lokaal circa 24 seconden. Geen extra runner of trigger.

Wijzigt er iets in `deploy/`, draai dan ook `node e2e/proxy/run.ts`. Die start beide Compose-definities lokaal achter dezelfde Traefik-versie als de host en toetst de probes, de rem op raden en de databaserechten. Hij vraagt een Docker-daemon en duurt bijna twee minuten, waarvan één minuut wachten op het einde van de rem. Daarom is het geen CI-job; `npm run verify` toetst de labels en rollen in de gerenderde definities.

De review controleert de actuele PR-head en de groene `Verify / changes` en, voor code/deploywijzigingen, de `Verify / verify`-job. Een ruleset op `main` weigert force-push en verwijderen, ook voor beheerders (`gh api repos/bolsterdigital/dreamkit-image-creator/rulesets`). Hij vereist geen PR, review of groene check: beheerders kunnen administratieve wijzigingen direct pushen. De onafhankelijke SHA-review en groene jobs blijven daarom het repo-eigen mergebewijs. Coolify bouwt uitsluitend bij een expliciet vastgezette en onafhankelijk beoordeelde SHA (inclusief `deploy/`), auto-deploy en previews uit. Voor werkelijke productie vereist het [productiedraaiboek](docs/reference/production-app.md) aanvullend capaciteit, beschermde probe, dataoverdracht, Auth/Portal, back-up en vrijgavebewijs.

## Licentie

De app valt onder [AGPL-3.0-only](LICENSE). Het editorpakket in [`packages/image-editor`](packages/image-editor) valt onder de [MIT-licentie](packages/image-editor/LICENSE), zodat andere applicaties het kunnen inbouwen. De lettertypen komen uit Fontsource-pakketten met hun eigen open licentie. De naam en het logo van Dreamkit vallen niet onder deze licenties.
