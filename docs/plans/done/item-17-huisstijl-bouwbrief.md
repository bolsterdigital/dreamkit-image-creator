# Item 17 · Huisstijlbeheer in de beeldmaker

**Status op 21 december 2026.** Alleen de eerste echte publicatie en editorcontrole (DKI-26) staan nog open. De afronding valt onder `workhorse`. De oorspronkelijke bouwopdracht en haar reviewtier staan hieronder.

## Uitwerkstatus (21 december 2026)

- PR #14 leverde het beheer. PR #16 verbeterde de controle van eigen lettertypen en PR #17 voegde logo’s en foto’s toe. De eerdere uitsluiting van logo’s gold alleen voor PR #14. Sinds PR #18 verwijzen `src/lib/brand/profile.ts` en `contrast.ts` door naar `dreamkit-image-editor`.
- DKA-108 en DKA-109 zijn geleverd. De [proef met twee proefprojecten](../done/item-17-huisstijl.md) slaagde op `e4d2dd7`. [PR #20](https://github.com/bolsterdigital/dreamkit-image-creator/pull/20) voegde Dreamkit zonder CMS-bestemming toe. [Staging](../../reference/staging-app.md) draait `3e83089`.
- Na bevestiging door Jaap volgt de briefing voor DKD-40. Gebruik beelden 11 en 12 voor het geladen logo en 06 alleen voor de kleurvergelijking. Bewaar bij archivering het proefverslag op het gelijknamige doelpad en werk de verwijzingen bij.

## Oorspronkelijke opdracht

Tier `flagship-review`. De workhorse bouwt, een onafhankelijke flagship-sessie reviewt de exacte SHA en merget. Reden: dit item bepaalt per project wie een huisstijl mag lezen en wijzigen, verplaatst de projectkoppeling (organisatie, ZITADEL-project, rol) van code naar configuratie en introduceert de eerste duurzame opslag.

Geschreven op 17 december 2026 tegen `main` op `3604e42`. Brongegevens: [huisstijlcontract](../../reference/brand-profile.md), [integraties](../../reference/integrations.md), [Portal-contract](https://github.com/bolsterdigital/Dreamkit-Dashboard/blob/main/docs/reference/image-creator.md), [Auth-stagingreferentie](https://github.com/bolsterdigital/Dreamkit-Auth/blob/main/docs/reference/dreamkit-image-creator-staging.md) en de fontcatalogus van Mycel (`mycel@9ed44331`, `packages/core/src/theme/fonts.ts` en `docs/reference/fonts.md`).

## Doel

Een bevoegde beheerder zet de huisstijl van een organisatie in de beeldmaker zonder codewijziging en zonder uitrol: profiel invullen, voorbeeld zien, vergelijken met de gepubliceerde versie en een nieuwe revisie publiceren. De editor leest de laatste gepubliceerde revisie. Een nieuw project is een configuratiewijziging, geen codewijziging.

**Klaar als:** de PR is gereviewd en gemerged, staging draait hem, de stagingproef hieronder is geslaagd, en de huisstijl van de eerste echte organisatie (keuze van Jaap, vraag 4 in het beslisdocument) staat via de beheerschermen in de editor.

## Beslissingen van Jaap

Vier keuzes staan met advies in Dash: [Huisstijlbeheer: vier keuzes voor item 17](https://dash-links.jaapstronks.nl/open/document/dreamkit-image-creator-item-17-keuzes). Lees vóór het bouwen de terugkoppeling (`~/.claude/bin/dash-doc terugkoppeling dreamkit-image-creator-item-17-keuzes`). Deze brief volgt het advies. Wijkt Jaaps antwoord af, pas dan de scope aan en noem dat in de PR.

**Terugkoppeling van 17 december 2026:** vraag 2, 3 en 4 volgens advies. Vraag 1 week af: ook eigen fontbestanden met licentie ("zonder fonts in de echt eigen huisstijl heeft het weinig zin"; "gewoon met custom fonts, daar moeten we niet te moeilijk over doen"). Scope-aanpassing bij punt 1.

1. **Fonts.** De catalogus met open fonts (SIL OFL), **plus eigen fontbestanden per project**: WOFF2, WOFF, TTF of OTF, hooguit 2 MB, één per familie en gewicht, met een verplichte licentietekst en een bevestiging dat de licentie gebruik in gedeelde beelden toestaat. Eenvoudig gehouden: de bytes staan in Postgres (`bytea`, tabel `brand_fonts`, onveranderlijk), niet in objectopslag; vervangen of verwijderen kan in deze versie niet. In het profiel is zo'n font `face: { kind: 'asset', asset: { id, sha256 } }`; het schema verandert niet. Bricolage Grotesque en Funnel Sans komen in de catalogus voor Dreamkit zelf.
2. **Logo.** Niet in deze versie. Het logo komt met de layout die het plaatst (item 18). Daarmee is er nog geen objectopslag nodig.
3. **Wie beheert.** Bolster kent de beheerrol toe op verzoek van de organisatie, via Dreamkit Auth. Geen zelfbediening, en geen impliciete toegang voor Bolster.
4. **Eerste echte organisatie.** Advies: Dreamkit zelf (organisatie Bureau Bolster, project `dreamkit`), met Jaap als beheerder. Geen klantcontact nodig.

## Wat al vastligt

- **Rol.** Redacteur blijft `image-creator:<projectKey>`. Nieuw is `image-creator-brand:<projectKey>` voor het beheer van de huisstijl, naar het patroon `wp-admin:<slug>` en `wp-editor:<slug>` uit `dreamkit-auth/docs/reference/org-structure.md`. Auth bevestigt de exacte sleutel in DKA-108 (zie Eigenaars).
- **Beheer is aanvullend.** Beheren mag alleen wie in **dezelfde actieve gebruikerstoekenning** (organisatie en ZITADEL-project van het project) zowel de redacteursrol als de beheerrol heeft. De beheerrol alleen geeft niets: Portal toont dan ook geen link, dus de ingang en de app blijven gelijk. Een beheerrol voor een ander project telt niet.
- **Portal verandert niet.** De beheerder komt via dezelfde link **Beeldmaker ↗** binnen en vindt in de app de navigatie naar **Huisstijl**. Eén link per project blijft het Portal-contract.
- **Bron.** Handmatige invoer. Import uit WordPress (Wings-tokens), Mycel en Directus volgt later als eigen item, met dezelfde opslag en hetzelfde publiceerpad.
- **Contract.** Het gepubliceerde profiel blijft `dreamkit.brand-profile/draft-1` (`src/lib/brand/profile.ts`). Het schema verandert niet. Beperkingen van deze versie (fonts uit de catalogus of eigen bestanden van hetzelfde project, geen logo) zijn een publiceerregel naast het schema, zodat latere bronnen hetzelfde contract houden.

## Bouw

Eén PR, in deze volgorde van commits zodat de review per stap kan lezen.

### A. Projectregister uit configuratie

`src/lib/server/projects.ts` wordt een lezer van `IMAGE_CREATOR_PROJECTS`, net als `destinations.ts` dat is voor bestemmingen. Ongeldige configuratie stopt de app bij de start.

```json
{
  "zitadelProjectId": "404122826379886595",
  "projects": {
    "pilot-atelier": {
      "name": "Proefatelier",
      "orgId": "404122824265957379",
      "role": "image-creator:pilot-atelier",
      "brandRole": "image-creator-brand:pilot-atelier"
    }
  }
}
```

- Sleutelvorm zoals Portal (`[a-z0-9]+(-[a-z0-9]+)*`, maximaal 64 tekens, gelijk aan de `projectAddress`-regel in `session.ts`). Weiger onbekende velden, een dubbele sleutel en een tweede project met dezelfde tuple van `orgId` en `role`. `brandRole` is optioneel: zonder beheert niemand de huisstijl van dat project.
- `zitadelProjectId` komt mee uit de configuratie, want productie krijgt een eigen ZITADEL-project (item 5). `auth.ts` gebruikt hem voor de toegestane audiences.
- Profielen staan niet meer in het register. De fixtures in `fixtures/brands/` blijven voor tests, lokaal werk en de eerste vulling van staging (stap B).
- Zet de stagingwaarden in `deploy/staging/compose.yaml`, zodat de review ze meeneemt. `destinations.ts` blijft weigeren wat niet in het register staat.

### B. Opslag in Postgres

Postgres 16, met Kysely en `pg` zoals `mycel/packages/db` en `dreamkit-supporter-registry`. Migraties met de Kysely-migrator, uitgevoerd bij de start van de container vóórdat de server luistert; een mislukte migratie stopt de start.

| Tabel                     | Inhoud                                                                                                                                                             |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `brand_profiles`          | `id` (het `profileId`, primaire sleutel), `project_key`, `position`, `created_at`, `archived_at`                                                                   |
| `brand_profile_drafts`    | `profile_id` (primaire sleutel), `content` (jsonb: naam, kleuren, typografie), `version` (geheel getal voor gelijktijdige wijzigingen), `updated_by`, `updated_at` |
| `brand_profile_revisions` | `profile_id` en `revision` (samen primaire sleutel), `document` (jsonb, volledig draft-1-profiel), `published_by`, `published_by_name`, `published_at`             |

- **Revisies zijn onveranderlijk.** Een trigger weigert `UPDATE` en `DELETE` op `brand_profile_revisions`. Publiceren is één transactie: lees de hoogste revisie met een rijvergrendeling op het profiel, voeg `revisie + 1` in.
- **`profileId`** is `<projectKey>-<slug van de naam>`, met een volgnummer bij een botsing, maximaal 80 tekens volgens `identifier` in `profile.ts`. Het verandert niet als de naam verandert. Zo botsen profielen van verschillende projecten nooit.
- **Wie.** `updated_by` en `published_by` zijn de `sub` uit de sessie. `published_by_name` is de naamclaim uit het ID-token op dat moment, zodat een andere beheerder van hetzelfde project ziet wie publiceerde. Geen e-mailadres.
- **Projectgrens in elke query.** Elke query krijgt `project_key` uit het geautoriseerde project, nooit uit formulierinvoer of het adres. Een profiel-ID uit het adres zoekt altijd op `project_key = $1 AND id = $2`. Niet gevonden en van een ander project geven hetzelfde 404.
- **Eerste vulling.** `npm run seed -- fixtures/brands/*.json --project <key>` zet fixtures als gepubliceerde revisie in een lege database, met het revisienummer van de fixture, en doet niets bij een bestaand profiel. Op staging één keer voor `pilot-atelier` (twee profielen) en `pilot-collectie`.
- **Staging.** Voeg een `db`-dienst toe aan `deploy/staging/compose.yaml` (`postgres:16-alpine`, benoemd volume, alleen op een intern netwerk, `read_only` waar het image dat toelaat). `DATABASE_URL` en het wachtwoord komen als runtimevariabele uit Coolify, Build time uit, net als het clientgeheim. Leg in het [stagingdraaiboek](../../reference/staging-app.md) vast hoe je een `pg_dump` maakt en terugzet. Beheerde back-ups horen bij productie (item 5).
- **Sleutels.** Het databasewachtwoord is een nieuw geheim. Volg de skill `sleutels`: 1Password-item in `Dreamkit-Infra`, en een briefing aan `dreamkit-infra` met `--topic sleutelregister-image-creator-db --size S`. Voor staging is de eerste registratie geleverd via DK-845.
- **Tests en CI.** Voeg aan `.github/workflows/verify.yml` een Postgres-dienst toe zoals in `mycel/.github/workflows/verify.yml`. `npm test` en Playwright draaien tegen een verse database per run. Lokaal: `docker run` met dezelfde versie, beschreven in de README.

### C. Fontcatalogus

`src/lib/brand/fonts.ts` neemt de sleutels, families en gewichten over uit Mycel (`FONTS` in `mycel@9ed44331`). Dertien families, alle SIL OFL 1.1: de lettertypen die de Dreamkit-sites gebruiken. Zo past een latere import uit Mycel of WordPress zonder vertaling.

- Bestanden uit `@fontsource-variable/*` waar een variabel font bestaat, anders `@fontsource/*` per gewicht, Latin-subset, geserveerd vanaf de eigen origin. Geen Google Fonts-URL. De licentietekst zit in die pakketten; noem per familie het pakket en de licentie in een tabel in `docs/reference/brand-profile.md`.
- `mycel-serif` is in Mycel een hernoemde subset van Source Serif 4. Hier is de familie `Source Serif 4` uit `@fontsource-variable/source-serif-4`, onder dezelfde sleutel.
- Kiest Jaap Dreamkit als eerste organisatie, voeg dan Bricolage Grotesque en Funnel Sans toe (beide OFL, de huisstijl van dreamkit.eu). Een familie toevoegen blijft een productwijziging in code: bestanden, licentie en catalogusregel samen.
- **Laden in de editor.** Vervang de vaste imports van Inter en Raleway (`+layout.svelte`, de projectpagina) door een lader die per profiel alleen de benodigde families en gewichten met `FontFace` laadt, en pas tekent als `document.fonts` ze heeft. Een font dat niet laadt geeft de bestaande foutmelding, geen kaart in een terugvalfont.

### D. Toegang tot het beheer

- `projectAccess` geeft naast het project terug of de gebruiker mag beheren: `brandRole` staat in de `roleKeys` van dezelfde actieve toekenning. De bestaande controles (volledig antwoord, eigen `userId`, één toekenning per organisatie) blijven ongewijzigd.
- Eén functie `requireBrandAdmin(locals)` naast `requireProject`. Elke `load` en elke formulieractie onder `/projects/[projectKey]/huisstijl` roept haar aan. Een redacteur zonder beheerrol krijgt 403 met een eigen tekst in `nl.ts`: "Je mag de huisstijl van dit project niet beheren", met de uitleg dat de beheerder van de organisatie dat via Dreamkit kan aanvragen.
- De hook leest de toekenningen al bij elke aanvraag met een projectsleutel; dat dekt de nieuwe routes. Een ingetrokken beheerrol werkt dus bij de eerstvolgende aanvraag.
- Breid de toegestane terugkeer na aanmelden (`projectAddress` in `session.ts`) uit met de beheeradressen, met een even strikte reguliere expressie. Anders komt een beheerder na een verlopen sessie in de editor uit.
- Formulieracties zijn `POST` met de ingebouwde origincontrole van SvelteKit; zet `csrf` niet uit. `Cache-Control: private, no-store` geldt al voor alle antwoorden.

### E. Publiceerregels

Eén module `src/lib/brand/publish.ts`, gebruikt door het formulier (direct terugkoppelen) en de server (beslissend):

- Het samengestelde document haalt `draftBrandProfile`.
- Elk kleurpaar haalt minstens **4,5:1** (WCAG-contrast, tekst op achtergrond). Zet de berekening in `src/lib/brand/contrast.ts`; item 18 gebruikt haar ook.
- Elk font is `kind: 'catalog'`, de sleutel staat in de catalogus en het gewicht bestaat voor die familie.
- Geen `logo` (tot Jaap anders besluit).
- Het document verschilt van de laatste revisie; anders "Er is niets veranderd sinds revisie N".

### F. Editor

- De projectpagina leest per niet-gearchiveerd profiel de laatste gepubliceerde revisie, op `position`. Profielen zonder gepubliceerde revisie ziet de redacteur niet.
- Heeft een project geen gepubliceerd profiel, dan toont de editor "Er is nog geen huisstijl voor dit project." met voor een beheerder een link naar **Huisstijl**, en voor een redacteur de zin dat de beheerder van de organisatie die moet publiceren.
- Een open editor houdt de revisie die hij laadde. Een nieuwe revisie verschijnt na herladen. Het CMS-exportcontract verandert niet.

## Beheerschermen

Taal Nederlands, teksten in `src/lib/i18n/nl.ts`. Gebruik bij bouw en review de skill `ui-action-layout`. Werk [schermnamen](../../reference/schermnamen.md) bij met een sectie **Huisstijlbeheer**: die wordt de tweede helppagina van Dreamkit Docs (de beheerder van de huisstijl).

### Navigatie tussen maken en beheren

Alleen voor een beheerder staat onder de projectnaam een navigatierij met twee items: **Beeld maken** (`/projects/<key>`) en **Huisstijl** (`/projects/<key>/huisstijl`). Het actieve item heeft `aria-current="page"` en een zichtbare onderbalk; de items zijn niet onderstreept, de klikzone is herkenbaar aan de vaste plek en vorm van de rij. Een redacteur ziet de rij niet.

### Huisstijl: overzicht (`/projects/<key>/huisstijl`)

- Kop **Huisstijl van <project>**, met één zin: "Wat je hier publiceert, gebruiken alle redacteuren van dit project bij hun volgende beeld."
- Per profiel één bloklink naar het profiel: naam links, daaronder de stand ("Gepubliceerd: revisie 3 op 12 december", "Concept met wijzigingen", "Nog niet gepubliceerd"), rechts een altijd zichtbare chevron. Een kleurstaal van het primaire paar staat binnen de link als ondersteuning, niet als enige signaal.
- Onder de lijst één knop **Nieuw profiel**. Die vraagt alleen de naam en opent daarna het profiel, met de waarden van het eerste profiel als vertrekpunt; zonder profiel Inter 700 en 400 op `#191933` met witte tekst.
- Gearchiveerde profielen staan ingeklapt onder **Gearchiveerd (n)**, elk met **Terugzetten** als losse knop.

### Profiel bewerken (`/projects/<key>/huisstijl/<profileId>`)

Twee kolommen op brede schermen, één kolom op smalle: formulier, daarna het voorbeeld.

- **Naam.** Tekstveld, maximaal 120 tekens.
- **Kleuren.** Fieldset **Hoofdkleuren** met **Achtergrond** en **Tekst**; per kleur een kleurkiezer en een tekstveld voor de hexwaarde, beide gelabeld en aan elkaar gekoppeld. Een selectievakje **Tweede kleurpaar gebruiken** toont de fieldset **Tweede kleuren**. Onder elk paar de contrastregel in tekst, bijvoorbeeld "Contrast 7,2:1, goed leesbaar" of "Contrast 2,9:1, te laag: minimaal 4,5:1". Niet alleen kleur als signaal.
- **Lettertypen.** Fieldset **Titel** en fieldset **Tekst**, elk met **Lettertype** (keuzelijst met de catalogusnamen) en **Gewicht** (alleen de gewichten die de familie heeft, met namen als "700, vet").
- **Voorbeeld.** Dezelfde renderer als de editor (`card.ts`), met een vaste voorbeeldtitel en bijtekst die de beheerder kan aanpassen; die tekst wordt niet bewaard. Bijschrift "Voorbeeld van het concept".
- **Actiegroep onder het formulier:** **Concept opslaan** (secundair) en **Publiceren…** (primair; opent de vergelijkstap). De groep valt onder de UI-gate hieronder.
- **Foutmeldingen** staan bij het veld en, bij opslaan of publiceren, als samenvatting bovenaan met per fout een onderstreepte link naar het veld.
- **Gelijktijdige wijziging.** Is het concept intussen door iemand anders opgeslagen (`version` verschilt), dan wordt niets overschreven: "Iemand anders heeft dit concept net gewijzigd. Herlaad de pagina; je eigen wijzigingen gaan dan verloren." met de knop **Herlaad**.
- **Revisies.** Ingeklapt onder **Eerdere revisies**: per revisie nummer, datum en naam, met de knop **Gebruik als concept**. Die zet de inhoud in het concept; publiceren gaat daarna via de gewone stap. Er is geen andere terugdraai.
- **Archiveren.** Onderaan, los van de actiegroep: knop **Profiel archiveren**, die naar een bevestigingspagina gaat ("Redacteuren kunnen dit profiel niet meer kiezen. Bestaande beelden veranderen niet.") met **Archiveer profiel** en de link **Annuleren**. Geen browserdialoog. Het laatste niet-gearchiveerde gepubliceerde profiel kan niet worden gearchiveerd.

### Publiceren (`/projects/<key>/huisstijl/<profileId>/publiceren`)

- Kop **Revisie <N+1> publiceren**.
- Twee voorbeelden naast elkaar, op smal onder elkaar: **Nu gepubliceerd (revisie N)** en **Na publiceren (revisie N+1)**, met dezelfde voorbeeldtekst. Bij een eerste publicatie alleen het nieuwe voorbeeld.
- Daaronder een lijst van wat verandert, in woorden: "Achtergrond: #123547 → #0E2A38", "Titel: Inter 700 → Raleway 700".
- Faalt een publiceerregel, dan staat de reden hier en is er geen publiceerknop, alleen de link terug.
- **Actiegroep:** **Publiceer revisie <N+1>** (primair) en de link **Terug naar bewerken**. Na publiceren terug naar het overzicht met de melding "Revisie <N+1> is gepubliceerd. Redacteuren zien haar bij hun volgende beeld."

### UI-gate

Drie actiegroepen: opslaan en publiceren, de publiceerstap, en de archiveerbevestiging. Elke groep is een flex-rij met wrap die bij te weinig ruimte naar een kolom gaat; knoplabels blijven heel (`white-space: nowrap`), tikvlakken minstens 44 × 44 CSS px. Playwright toetst elke groep op 320 CSS px en bij 200% tekst: volledige labels, geen afkap of woordbreuk, geen horizontale scroll, zichtbare focus met Tab en bediening met Enter. Toets ook de navigatierij en de bloklinks van het overzicht met Tab en Enter. Zet in de PR-body onder `UI-gate` per groep de terugval, de testnaam, de uitkomst en een screenshot.

## Tests

- **Unit (`node --test`, met database).** Register: geldige configuratie, onbekend veld, dubbele sleutel, dubbele tuple. Toegang: alleen redacteursrol (geen beheer), beide rollen in één toekenning (beheer), alleen beheerrol (geen toegang), beheerrol van een ander project (geen beheer), beide rollen in een toekenning van een andere organisatie (geen toegang). Opslag: aanmaken, concept met verouderde `version` geweigerd, publiceren nummert door, revisie wijzigen of verwijderen faalt door de trigger, profiel van project B is via project A niet te lezen, op te slaan, te publiceren of te archiveren. Publiceerregels: contrast net onder en net boven 4,5:1, onbekende fontsleutel, ontbrekend gewicht, logo, geen wijziging.
- **Browser (Playwright, met de bestaande nep-issuer in `e2e/serve.ts`).** Een beheerder maakt een profiel, ziet de contrastmelding bij te weinig contrast, publiceert na de vergelijkstap, en de editor toont het nieuwe profiel na herladen met het gekozen font. Een redacteur ziet geen navigatierij en krijgt 403 op elk beheeradres, ook met `POST`. Een ingetrokken beheerrol geeft bij de volgende aanvraag 403. Plus de UI-gate.
- `npm run verify` groen en de bestaande proeven ongewijzigd groen.

## Eigenaars

| Eigenaar       | Levert                                                                                                                                                                                                                                   | Status                                                                |
| -------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| Dreamkit Auth  | De rol `image-creator-brand:<projectKey>` in het stagingproject, opgenomen in de projectgrants van beide proeforganisaties, en de beheerrol als optie in `image-creator-proefaccounts.py` voor één proefdeelnemer. Teruggelezen waarden. | DKA-108, `dreamkit-auth--from--dreamkit-image-creator--2026-12-17.md` |
| Dreamkit Auth  | Het project voor de eerste echte organisatie, met beide rollen voor de gekozen beheerder.                                                                                                                                                | DKA-109 geleverd (project `dreamkit`, Jaap)                           |
| Portal         | Niets. Het register krijgt voor de eerste echte organisatie een regel zoals elk project; dat is configuratie in Portal en gaat met de briefing voor die organisatie mee.                                                                 |                                                                       |
| Dreamkit Infra | Registratie van het databasewachtwoord in het [sleutelregister](https://github.com/bolsterdigital/dreamkit-infra/blob/main/docs/reference/sleutels.md#postgres-dreamkit-image-creator).                                                  | DK-845 geleverd (infra `84f9e00`)                                     |
| Dreamkit Docs  | De helppagina voor de beheerder, na de merge, op basis van de bijgewerkte schermnamen en beelden van de stagingproef.                                                                                                                    | Briefing na DKI-26                                                    |

De code kan zonder de Auth-briefing gebouwd en getest worden: de unit- en browserproeven gebruiken gesimuleerde toekenningen. De rol is geleverd en de stagingproef is afgerond.

## Stagingproef

Na de merge en de uitrol, met één Touch-ID voor de proefaccounts zoals bij item 9 ([draaiboek § 2](../../reference/staging-app.md#2-voorbereiden)):

1. Migratie en eerste vulling: de log toont de migraties, de editor van beide proefprojecten toont dezelfde profielen als vóór de uitrol.
2. Deelnemer A met beide rollen in `pilot-atelier`: wijzigt de achtergrond van het eerste profiel, publiceert revisie 2 via de vergelijkstap; een tweede deelnemer met alleen de redacteursrol ziet na herladen de nieuwe kleur en geen **Huisstijl**.
3. Dezelfde deelnemer A opent `/projects/pilot-collectie/huisstijl` en een profiel-ID van `pilot-collectie` onder `pilot-atelier`: geen inhoud.
4. Auth trekt de beheerrol van A in (de redacteursrol blijft): de volgende aanvraag op het beheer geeft 403, de editor werkt nog.
5. Leg per stap buildversie, tijd, controle en uitkomst vast in `docs/plans/done/item-17-huisstijl.md` bij afronding, zonder persoonsgegevens, tokens of geheimen.

Daarna, als aparte stap: de beheerder van de eerste echte organisatie zet haar huisstijl via de schermen in de editor. Dat sluit item 17.

## Buiten deze brief

Logo, licentie per medium en objectopslag, eigen fontbestanden vervangen of verwijderen, import uit WordPress, Mycel of Directus, een bronwissel, adapters voor Slides en video, en het bewaren van ontwerpen met profiel-ID en revisie. Elk een eigen item zodra het nodig is.
