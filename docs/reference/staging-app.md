# Beeldmaker op staging

Draaiboek voor de besloten stagingversie van DKI-3. De app staat in [Compose](../../deploy/staging/compose.yaml) en vervangt de tijdelijke listener uit de [afgeronde hostproef](staging-host.md). Origin, callback, client en projecten volgen het [routecontract](staging-auth-routes.md). Pas alleen een SHA toe die onafhankelijk door het flagship is goedgekeurd.

Sinds 21 december 2026 draait de onafhankelijk gereviewde titelpatch `a05f171fa88ecf2d194f42210138e6722dde97cc` op besloten staging. Coolify-uitrol `dnixtvmormreahzzmvvq4upy`, back-up, gelijkheid van Compose, volume, runtime-env en catalogusdata, migraties, netwerken en zevenroutesprobe zijn bevestigd. De [echte Dreamkit-proef](../reports/item-27/acceptatie.md#besloten-stagingproef-21-december-2026) slaagde met Dreamkit ID in alle drie kaartformaten en byte-identieke preview/PNG.

Vanaf 20 december 2026, 22:18 UTC, draaide op staging [de goedgekeurde versie](https://github.com/bolsterdigital/dreamkit-image-creator/pull/20#issuecomment-7895630209) `3e83089e96e6e7020cd2e292e352d136df871f18` met het project Dreamkit zonder CMS-bestemming. De eerdere proef van huisstijlbeheer, logo en fotokaart (`docs/plans/done/item-17-huisstijl.md`) is geslaagd voor de twee proefprojecten op `e4d2dd7`.

Vóór Coolify-uitrol `7ooweln93xhutl8jahcbbfis` was de code inclusief deploy gelijk aan de review. De dump van 22:16:54 UTC (0600, 14.771 bytes) bevatte zeven tabellen. Alleen de SHA is aangepast. De host-Compose kwam overeen op drie Coolify-labels per dienst na. Beide containers waren gezond zonder hostpoorten, alleen app en database op het interne netwerk en alleen app en proxy op het proxynetwerk. Het bestaande volume bleef gekoppeld, beide migraties waren actueel en Proefatelier stond nog op revisie 2. Na kort 503 tijdens de start slaagde de probe op alle zeven routes. Op 21 december bevestigde Jaap in DKI-26 de eerste publicatie en het resultaat na verversen in de editor.

De eerste start was op 15 december op `5c316fd`. De [uitkomsten van de start](https://github.com/bolsterdigital/dreamkit-image-creator/pull/7#issuecomment-7752524120) en van de [gezamenlijke proef](https://github.com/bolsterdigital/dreamkit-image-creator/pull/7#issuecomment-7761946904) van 16 december staan in PR #7. De stagingproef van DKI-4 (`docs/plans/done/dki-4-beeld-naar-cms.md`) is op 17 december geslaagd voor Mycel en WordPress. De app blijft besloten draaien.

## 1. Hoe de toegang werkt

- **Sessie.** De app gebruikt Authorization Code met S256 en Basic bij Dreamkit ID. Tokens blijven in het geheugen van de server. De browser krijgt alleen een willekeurig kenmerk in een `__Host-`-cookie. Een sessie duurt hooguit een uur. Een herstart of stop beëindigt alle sessies en lopende aanmeldingen.
- **Lopende aanmelding.** De gegevens van een aanmeldpoging staan versleuteld in een eigen cookie van de browser die haar begon, hooguit tien minuten en tien pogingen per browser. De server bewaart er niets van, dus anonieme bezoekers kunnen elkaar niet wegdrukken. De sleutel ontstaat bij elke start in het geheugen en vraagt geen instelling of beheer. Na aanmelding gaat de bezoeker alleen naar een adres in de vorm `/projects/<projectKey>`, met hooguit 64 kleine letters, cijfers en streepjes, of naar een beheeradres daaronder (`/huisstijl`, een profiel, `publiceren` of `archiveren`). Elk ander adres wordt `/`.
- **Project.** Elke aanvraag met een projectsleutel leest de eigen toekenningen van de gebruiker opnieuw (`src/hooks.server.ts`, `src/lib/server/access.ts`). Organisatie, ZITADEL-project, rol en actieve status moeten uit één toekenning komen. Een route krijgt projectgegevens alleen via `requireProject`. Welke organisatie, welk ZITADEL-project en welke rollen een project openen staat in `IMAGE_CREATOR_PROJECTS` in Compose: publieke waarden, gelijk aan `fixtures/projects.json`. Een ongeldige waarde stopt de start.
- **Huisstijlbeheer.** De beheerpagina's onder `/projects/<projectKey>/huisstijl` vragen naast de redacteursrol de beheerrol `image-creator-brand:<projectKey>`, in dezelfde actieve toekenning (`requireBrandAdmin`). Zonder beheerrol geeft elk beheeradres 403, ook bij POST; de editor blijft werken. De app vraagt de scope `profile`, zodat bij een revisie of lettertype de naam uit Dreamkit ID staat (claim `name`), nooit een e-mailadres.
- **Database.** De huisstijlcatalogus staat in een eigen Postgres naast de app, op een intern netwerk zonder poort en zonder uitgaand verkeer. Elke query draait op de projectsleutel uit de toegangscontrole. Revisies en eigen lettertypen kunnen niet veranderen of verdwijnen: een trigger weigert `UPDATE` en `DELETE`. De app draait met dezelfde beperkte rol als productie, volgens [het databasecontract](production-database.md#1-initialisatie-migratie-en-runtime). Hij migreert niet zelf: bij een leeg, achterlopend of nieuwer schema stopt de start.
- **Bestemmingen.** `IMAGE_CREATOR_DESTINATIONS` zegt per project naar welke CMS-pagina's een beeld mag, als JSON: `{"<projectsleutel>":[{"name":"…","origin":"https://…","site":"…"}]}`. `site` is voor sites die één origin delen; staging gebruikt het niet. De waarden zijn niet geheim en horen in Compose, zodat de review ze ziet. Een ongeldige waarde stopt de start met een logregel die de plek noemt. Zonder de variabele blijft alleen de download over. Alleen `pilot-collectie` heeft een bestemming: de WordPress-site `wortelschot` (DKI-15). `pilot-atelier` en `dreamkit` hebben alleen de download. De twee Mycel-bestemmingen (DKI-14) zijn weg (item 43), want Mycel gebruikt de ingebouwde editor uit het pakket. Een andere bestemming vraagt een PR met flagship-review en een nieuwe uitrol. Zie het [exportcontract](cms-export.md).
- **Rem op raden.** De proxy weigert een adres met `429` na 300 aanvragen zonder een volle minuut stilte. Zie [de rem op raden](#de-rem-op-raden).
- **Weigering.** Geen toekenning of een onbekende sleutel geeft 403. Een storing of onvolledig antwoord geeft 503 met **Probeer opnieuw**. Zonder sessie gaat een pagina naar Dreamkit ID en krijgt een andere aanvraag 401. Geen van deze antwoorden bevat projectgegevens.
- **Logregels.** De app logt bij een fout een korte reden met `[auth]`, zonder tokens, codes of geheimen. `unexpected audience` noemt de publieke ID's uit het token. Vergelijk die bij de eerste aanmelding met het routecontract.

### De rem op raden

Staging en de beschermde productie hebben dezelfde rem: de ingebouwde `rateLimit` van Traefik, vóór Basic. Hij telt elke aanvraag per clientadres, ook de geslaagde, want Traefik kan niet op uitkomst tellen. Na 300 aanvragen krijgt het adres `429`, ook met de juiste toegang, tot het een minuut niets vraagt. Wie blijft raden krijgt één poging per minuut. Andere adressen merken er niets van.

- Laat de rem vóór Basic staan. Basic beantwoordt een fout wachtwoord zelf, dus een rem erachter telt niets.
- Houd de snelheid onder 1 per seconde. Vanaf daar vergeet Traefik een adres na twee stille seconden, en dan geeft elke korte pauze weer de volle 300 pogingen.
- Een gewone browser bewaart scripts en lettertypen en blijft er ruim onder. Playwright bewaart ze niet zodra er proxytoegang is ingesteld. De proeven in `e2e/` houden daarom zelf een kopie bij (`e2e/assets.ts`).
- De toegangslog blijft uit. Die is een instelling van de hele gedeelde proxy en zou de code uit de callback bevatten.

`node e2e/proxy/run.ts` beproeft beide Compose-definities lokaal achter dezelfde Traefik-versie als de host, met de probes, de rem en de databaserechten. Draai hem bij elke wijziging in `deploy/`, of als Bolster de proxy bijwerkt; pas dan ook de versie in het script aan.

## 2. Voorbereiden

1. Controleer dat de host nog leeg is: geen RRset voor `beeldmaker-staging`, geen router met deze hostnaam en de app `dreamkit-image-creator-staging` gestopt.
2. Maak `/data/coolify/proxy/image-creator-staging.htpasswd`, root-eigen met modus `0600`, met een bcrypt-account per deelnemer. Houd wachtwoorden buiten argumenten, historie en uitvoer. Na de proef van 20 december staat er alleen `beheer` in, voor de probe. De toegang ligt op de beheer-Mac in `~/.local/state/dki-3-staging/beheer.toegang`. `deelnemer-a` en `deelnemer-b` zijn weggehaald. Hun oude toegang geeft `401`. Maak voor een nieuwe proef weer een account per deelnemer. Traefik leest het bestand pas opnieuw bij een nieuwe deploy, of na een stop en start van de appcontainer met zes seconden ertussen. Dat beëindigt ook alle sessies. Controleer daarna dat de oude toegang `401` geeft. Het patroon staat in [§ 2 van het hostdraaiboek](staging-host.md#2-beveilig-de-route-vóór-dns).
3. Zet in Coolify de goedgekeurde SHA. Houd Raw Compose aan en automatische deployments, previews en het vooraf ingestelde netwerk uit. Coolify leest de Compose bij elke deploy opnieuw uit de repo. Controleer daarom vooraf dat `deploy/` op `main` gelijk is aan de goedgekeurde SHA, en vergelijk na de start `docker-compose.yaml` in de appmap op de host.
4. Zet **Include Source Commit in Build** aan. Coolify 4.7.10 maakt uit `${SOURCE_COMMIT:-unknown}` zelf een lege variabele aan, en die verdringt de eigen commitwaarde. Zonder deze instelling meldt `/health` de versie `unknown` en stopt de probe.
5. Zet `IMAGE_CREATOR_OIDC_CLIENT_SECRET` uit de kluis als runtimevariabele, met Build time uit. Coolify maakt er een tweede variabele voor previews bij, met dezelfde waarde. Vergelijk de `client id` in de kluis met de waarde in Compose. De overige instellingen staan in Compose.
6. Zet `IMAGE_CREATOR_DB_BOOTSTRAP_PASSWORD` en `IMAGE_CREATOR_DB_RUNTIME_PASSWORD` als runtimevariabelen, met Build time uit. Het eigenaarswachtwoord staat alleen in de kluis en gaat alleen mee met de bootstrap, een migratie of de eerste vulling. Het zijn eigen waarden voor staging, los van productie. Maak ze volgens [§ 8](#8-overstap-op-de-gescheiden-rollen) en meld ze in dezelfde sessie aan `dreamkit-infra` (`--topic sleutelregister-image-creator-db --size S`). Het oude `IMAGE_CREATOR_DB_PASSWORD` staat sinds 20 december in `Dreamkit-Infra/Dreamkit Image Creator staging - Postgres` ([stagingregistratie DK-845](https://github.com/bolsterdigital/dreamkit-infra/blob/main/docs/reference/sleutels.md#postgres-dreamkit-image-creator)). Neem bij rotatie ook de automatisch aangemaakte previewkopie mee. Postgres neemt het bootstrapwachtwoord alleen over bij een leeg volume. Wijzig een wachtwoord daarna ook met `ALTER ROLE`. Zonder een van beide variabelen weigert Compose te starten.
7. Laat Auth de beheerrollen `image-creator-brand:pilot-atelier` en `image-creator-brand:pilot-collectie` aanmaken in het ZITADEL-project en ze toekennen aan wie de huisstijl beheert (DKA-108). Zonder die rollen werkt de editor, maar opent niemand het beheer.

## 3. Starten en controleren

1. Start de app vóór DNS. Coolify bouwt het image, maakt het netwerk met de app-UUID en sluit de proxy aan. Controleer dat alleen de app en `coolify-proxy` erop zitten en dat de container geen hostpoort heeft.
2. Controleer op `178.105.3.131` met de juiste hostnaam dat `/`, `/health`, `/auth/callback` en alle projectroutes inclusief `/projects/dreamkit/huisstijl` zonder toegang `401` met Basic-challenge geven. HTTP, het kale IP en andere hostnamen mogen de app niet bereiken.
3. Publiceer één A-record naar `178.105.3.131` met TTL 3600. Wacht tot beide deSEC-servers het record geven, dat duurde op 15 december ruim twee minuten. Is er nog geen geldig certificaat, dan mislukte de aanvraag vóór DNS. Herstart dan alleen deze container en controleer keten en hostnaam. Direct na een herstart geeft Traefik kort `404` of `503`. Wacht op `401`.
4. Draai per deelnemer de probe met de goedgekeurde SHA. De toegang komt van stdin of uit een verborgen prompt.

```bash
node scripts/staging.ts <goedgekeurde sha>
```

De probe controleert per IP eerst de weigering zonder toegang op alle zeven paden. Met toegang moet `/health` exact deze SHA noemen, `/` `200` geven, de kale callback `400`, en de drie projectroutes en het beheeradres van Dreamkit moeten naar Dreamkit ID gaan met de juiste client en callback. Exitcode 1 betekent stoppen en herstellen volgens § 5.

Draai na de probe de tegenproef `node scripts/brake.ts staging`. Die raadt met willekeurige wachtwoorden tot de proxy `429` geeft, en nog eens na een korte pauze. Exitcode 1 betekent dat raden niet wordt afgeremd. Je eigen adres krijgt daarna pas weer toegang na een minuut zonder aanvragen.

5. Brengt een versie een nieuwe migratie mee, dan stopt de app bij de start tot die is uitgevoerd. Stop de app, maak een dump (§ 7), draai de migratie als eigenaar (§ 8, stap 5) en start de app. Controleer dat de databasecontainer alleen op het interne netwerk zit en geen hostpoort heeft. Vul bij de eerste start de catalogus volgens § 7; zonder gepubliceerd profiel toont de editor "Er is nog geen huisstijl voor dit project."

## 4. Gezamenlijke proef

Geslaagd op 16 december 2026, uitgevoerd door Auth in [DKA-95](https://github.com/bolsterdigital/Dreamkit-Auth/blob/main/docs/reports/dka-95/README.md). Dat verslag bevat het script om de proef te herhalen. Het verwacht de toegang van de drie deelnemers in `~/.local/state/dki-3-staging/deelnemer-a.toegang`, `-b` en `-c`.

Vraag Auth om de proefaccounts zodra de probe slaagt. Portal heeft geen eigen staging. De link staat sinds DKP-48 in de [werkruimte op productie](https://portal.dreamkit.eu/), alleen voor wie de exacte rol heeft. De synthetische issuer dekt dezelfde gevallen in `tests/access.test.ts` en `e2e/access.spec.ts`. Meet op staging alleen wat die niet kan bewijzen. Auth heeft intrekking en verval al gemeten.

| Proef                                                        | Verwacht                                                                                           |
| ------------------------------------------------------------ | -------------------------------------------------------------------------------------------------- |
| A opent vanuit Portal `pilot-atelier`, zonder website en CMS | Aanmelding via de geregistreerde callback, huisstijl Proefatelier en een PNG. Noteer de audiences. |
| B opent `pilot-collectie`                                    | Huisstijl Proefcollectie. Het adres van A geeft 403, en andersom.                                  |
| C zonder beeldmakerrol                                       | Geen link in Portal en geen projectinhoud bij rechtstreeks bezoek.                                 |
| Afmelden                                                     | Terug op `/`. Een volgend bezoek vraagt opnieuw om aanmelding.                                     |

Leg per proef SHA, tijd en uitkomst vast in de PR, zonder persoonsgegevens, tokens of cookies.

## 5. Stoppen en terugdraaien

1. Portal schakelt de beeldmakerlink uit door `IMAGE_CREATOR_CONFIG_PATH` weg te halen, zie het [Portal-contract](https://github.com/bolsterdigital/Dreamkit-Dashboard/blob/main/docs/reference/image-creator.md). De opstartlog toont dan `Beeldmaker: (off)`.
2. Stop de Coolify-app. Dat sluit de ingang en beëindigt alle sessies. Controleer `503` op de projectroutes, ook met de oude toegang.
3. Auth deactiveert de stagingclient als de proef stopt of het geheim mogelijk gelekt is. Verwijder dan ook de runtimevariabele en de kopie voor previews.
4. Verwijder na de proef het wachtwoordbestand, het A-record en de toegangsbestanden in `~/.local/state/dki-3-staging/` op de beheer-Mac. Coolify ruimt het netwerk op. Wijzig de gedeelde certificaatopslag niet.

Eén toegang intrekken kan zonder stop: Auth trekt de toekenning in en de eerstvolgende aanvraag wordt geweigerd. Een al gedownloade PNG valt daarbuiten. Dat geldt ook voor de beheerrol alleen: de volgende aanvraag op een beheeradres geeft 403.

Het volume `image-creator-staging-db` blijft bij een stop staan. Maak vóór het verwijderen van de app of het volume een dump volgens § 7.

## 6. Beelden voor de handleiding

`e2e/staging/beelden.ts` maakt de beelden en schermlabels voor de handleiding van Dreamkit Docs (DKI-9). Het gebruikt dezelfde opzet als de stagingproef van DKI-4 in `e2e/staging/run.ts`, met de vlag `--beelden`. Per scherm komt er een PNG in `.scratch/dki-9/beelden/`, en `beelden.json` en `beelden.md` noemen per beeld versie, route, rol, stap, tijd en de koppen, velden, knoppen en meldingen op het scherm. De routes: de zelfstandige ingang, beide projecten op hun eigen adres met download, de weigering bij een ander project, en op de WordPress-site de weg van Media via de editor terug naar het opgeslagen item, plus de melding bij een verlopen CMS-sessie. De teksten op de kaarten zijn verzonnen. Elk accountadres op een scherm wordt `redacteur@voorbeeld.nl`; blijft er een zichtbaar, dan mislukt die stap. De updatemelding van WordPress valt weg, want die hoort bij de site en niet bij de route. De labels uit de code staan in [Schermnamen en labels](schermnamen.md).

1. Maak `deelnemer-a` en `deelnemer-b` op de host volgens § 2, met de toegang in `~/.local/state/dki-3-staging/deelnemer-a.toegang` en `-b`. Het WordPress-proefaccount, de lokale toegang en alle dertig proefbeelden zijn verwijderd bij DK-836. Vraag voor een nieuwe run via een briefing aan `dreamkit` een nieuw proefaccount op `wortelschot` aan. Het script leest `~/.local/state/dk801-proef/wortelschot-redacteur.toegang`.
2. Oefen met `npm run build` en `node e2e/staging/run.ts --rehearse --beelden`: een lokale beeldmaker met een nagemaakte Dreamkit ID tegen de echte site `wortelschot`. De lokale beeldmaker krijgt het projectregister en de bestemmingen uit `deploy/staging/compose.yaml` en een verse database met de catalogus van de eerste vulling (§ 7), naast de database van `DATABASE_URL`; start Postgres zoals de README zegt. De browser accepteert alleen het eigen certificaat van de lokale beeldmaker. Dit zet beelden in Media van `wortelschot` en telt niet als levering.
3. Draai vanuit deze repo, met Jaap erbij voor één Touch-ID: `../dreamkit-auth/scripts/image-creator-proefaccounts.py run -- node e2e/staging/run.ts --beelden`. Mislukt een stap, dan wacht het script: herstel `beelden.ts` en schrijf de stapnaam of `klaar` naar `.scratch/dki-9/next`. Het commando van Auth stopt na hooguit een uur.
4. Haal daarna beide deelnemers van de host en controleer dat hun oude toegang `401` geeft. Meld de nieuwe proefbeelden op `wortelschot` aan `dreamkit`.

**Exitcodes van het script**, ook voor de proef van DKI-4: `0` als elke stap slaagde, ook na herstel; `3` als een stap aan het eind niet geslaagd is; `4` als het script zelf stopte. Het commando van Auth geeft die code door. Een `1` komt daarom altijd van Auth: het opruimen is niet bevestigd, of er ging iets mis voordat het script startte. Lees dan stderr.

## 7. Database: eerste vulling, back-up en terugzetten

Coolify noemt de containers naar app-UUID en dienst: `<app>` is `9yetlddfnze4ewi8hf65yggw-app-1`, `<db>` is `9yetlddfnze4ewi8hf65yggw-db-1`. Controleer ze met `docker ps --filter name=9yetlddfnze4ewi8hf65yggw`.

**Eerste vulling.** In een nieuwe database is de catalogus leeg. Het image bevat de huisstijlen die tot item 17 in de code stonden (`fixtures/brands/`). Draai het script als eigenaar, met dezelfde omgeving en hetzelfde netwerk als de migratie in § 8. De app-rol mag dit niet, want het script controleert eerst de migraties. Het zet elk bestand als gepubliceerde revisie, met het revisienummer uit het bestand, in de volgorde van de argumenten; het eerste profiel wordt de standaard in de editor. Een profiel dat al bestaat slaat het over, dus nog een keer draaien verandert niets.

```bash
docker run --rm --network <app-uuid>_db -e DATABASE_URL -e PGPASSWORD <image> node scripts/seed.ts --project pilot-atelier fixtures/brands/pilot-atelier.json fixtures/brands/pilot-atelier-campagne.json
docker run --rm --network <app-uuid>_db -e DATABASE_URL -e PGPASSWORD <image> node scripts/seed.ts --project pilot-collectie fixtures/brands/pilot-collectie.json
```

Controleer daarna in de editor van beide proefprojecten dat de huisstijlen er zijn zoals vóór de uitrol. Dreamkit is handmatig ingericht en krijgt geen proefvulling.

**Back-up.** Een dump bevat de profielen, alle revisies, de namen van wie publiceerde en de eigen lettertypen met hun licentietekst. Bewaar hem alleen op de beheer-Mac, buiten git, en verwijder hem als hij niet meer nodig is.

```bash
docker exec <db> pg_dump -U image_creator_bootstrap -d image_creator --format=custom > image-creator-$(date -u +%Y%m%dT%H%MZ).dump
```

**Terugzetten.** Stop de app en zet de dump terug als eigenaar. Draai daarna de migratiestap uit § 8, want die geeft de app-rol haar rechten terug. Start dan de app.

```bash
docker exec -i <db> pg_restore -U image_creator_owner -d image_creator --clean --if-exists --no-owner --no-acl --exit-on-error --single-transaction < image-creator-<tijd>.dump
```

`--clean` haalt eerst de tabellen weg; de triggers die `UPDATE` en `DELETE` weigeren houden dat niet tegen, want `DROP` valt erbuiten. Gebruik dit alleen voor een volledige terugzet, nooit om één profiel te herstellen: zet dan een eerdere revisie terug met **Gebruik als concept**.

## 8. Overstap op de gescheiden rollen

Eenmalig, bij de eerste uitrol van een versie met item 42. De oude opzet had één databasegebruiker, `image_creator`. De nieuwe Compose gebruikt een nieuw, leeg volume (`image-creator-staging-db`), zodat het oude (`image-creator-db`) ongewijzigd blijft als terugweg. De stappen zijn lokaal gerepeteerd met een gevulde catalogus, inclusief de weg terug.

1. **Wachtwoorden.** Maak drie verschillende waarden (bootstrap, eigenaar, runtime) als velden in het bestaande kluisitem uit § 2. Zet bootstrap en runtime in Coolify volgens § 2. Laat `IMAGE_CREATOR_DB_PASSWORD` staan tot stap 7.
2. **Dump.** Stop de app en maak een dump met de oude gebruiker: `docker exec <db> pg_dump -U image_creator -d image_creator --format=custom > voor-item-42.dump`. Leg per tabel het aantal rijen en een hash vast:

   ```bash
   for t in brand_profiles brand_profile_drafts brand_profile_revisions brand_fonts brand_logos kysely_migration; do
     docker exec <db> psql -X -At -U image_creator -d image_creator \
       -c "SELECT '$t', count(*), md5(coalesce(string_agg(t::text, E'\n' ORDER BY t::text), '')) FROM $t t"
   done
   ```

3. **Uitrol.** Zet de goedgekeurde SHA en deploy. De database start leeg. De app hoort nu te weigeren, want haar rol bestaat nog niet. Stop de appcontainer.
4. **Rollen en gegevens.** Voer [bootstrap.sql](../../deploy/database/bootstrap.sql) één keer uit, zoals in [§ 3.2 van het productiedraaiboek](production-app.md#32-eerste-gecontroleerde-start), stap 2. Zet daarna de dump terug als eigenaar:

   ```bash
   docker exec -i <db> pg_restore -U image_creator_owner -d image_creator --no-owner --no-acl --exit-on-error --single-transaction < voor-item-42.dump
   ```

5. **Migratie en rechten.** Zet `DATABASE_URL=postgres://image_creator_owner@db:5432/image_creator` en het eigenaarswachtwoord als `PGPASSWORD` in de omgeving. `<image>` is het image van de nieuwe appcontainer.

   ```bash
   docker run --rm --network <app-uuid>_db --read-only --cap-drop ALL --security-opt no-new-privileges:true -e DATABASE_URL -e PGPASSWORD <image> node scripts/migrate.ts
   ```

6. **Controle.** Herhaal de tellingen uit stap 2 met `-U image_creator_bootstrap`; ze moeten gelijk zijn. Draai de rechtenqueries uit [het databasecontract](production-database.md#1-initialisatie-migratie-en-runtime) als `image_creator_runtime`. Start de app, draai de probe en de tegenproef uit § 3, en open een huisstijl in de editor.
7. **Afronden.** De boxback-up leest de gebruiker uit de container en neemt de nieuwe database vanzelf mee; controleer dat na de eerstvolgende run. Haal daarna, met akkoord van Jaap, het oude volume en `IMAGE_CREATOR_DB_PASSWORD` met zijn previewkopie weg.

**Terug.** Zet de vorige SHA terug en deploy. Die gebruikt het oude volume met de oude gebruiker. Wat na stap 2 is opgeslagen, staat dan alleen in het nieuwe volume.
