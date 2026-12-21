# Item 28 - acceptatiebewijs

21 december 2026, synthetische proef op de Mac met Postgres 16.15. Uitvoerbewijs voor de onafhankelijke flagship-review. Staging en productie zijn niet aangeraakt.

## Rechten en migraties

- Verse aparte container `image-creator-item28-pg`, bootstrap vanuit de lege database met drie aparte logins, exacte [bootstrap.sql](../../../deploy/database/bootstrap.sql) geslaagd. `node scripts/migrate.ts` via de eigenaar voerde 001 en 002 succesvol uit. De runtime kon het schema lezen. Herhaling van de migratiestap op 002, ook na restore, meldde `schema current (2 migrations)`.
- `pg_roles` voor de runtime: superuser, createdb, createrole, replication en bypassrls allemaal `false`. `has_database_privilege` gaf uitsluitend CONNECT op `image_creator`, niet op `postgres`, `template0` of `template1`. Directe verbindingspoging naar `postgres` gaf `FATAL: permission denied for database "postgres"`. Schema CREATE, TEMP, revisie-UPDATE, font-DELETE en update aan het migratieregister allemaal `false`, bevestigd na herstel.
- `tests/production-db.test.ts`: een geforceerde fout bij migratie 002 (botsende tabel) rolde migratie 001 en grants terug, runtime weigert start. Upgrade van bestaande 002 met een behouden concept, herhaalde migratie, ontbreken van tabel, jonger/ouder migratieregister, verboden schema-DDL (CREATE, ALTER, DROP, TRUNCATE), rolbeheer, SET ROLE, migratietabelwijziging en lezen van een nieuwe tabel geweigerd. Normale aanmaak, conceptbewerking, publicatie, archiveren/herstellen, font- en logobestanden geslaagd met de runtime. Wijziging/verwijdering van gepubliceerde revisies/assets door runtime geweigerd. De onveranderlijkheidstriggers weigeren ook verwijdering vanuit de eigenaar.
- De daadwerkelijk gebouwde Node-app startte op een afzonderlijk gebootstrapte maar nog lege database met exitcode 1 (`Database schema unavailable`); geen luisterpoort. Na restore werd een achterlopend migratieregister gesimuleerd: exitcode 1 (`Database schema does not match this release`), opnieuw geen luisterpoort. Na terugzetten startte de app met de beperkte rol; `GET /health` gaf `{"ok":true,"version":"item28-proof"}`.

## Afzonderlijke kopie en restore

Synthetische staging-database met Dreamkit en Proefatelier. Dreamkit bevatte een echt WOFF2-font uit Fontsource, een synthetische genormaliseerde PNG, twee profielen (waarvan een gearchiveerd), twee concepten (waarvan een gewijzigd na publicatie) en drie revisies. Gebruikte `pg_dump`/`pg_restore` 16 vanuit de container (custom-format, 23.674 bytes, bestandsmodus 0600; geïsoleerde stagingrestore). Een eerdere poging met `pg_restore` 17 tegen Postgres 16 werd correct gestopt op de onbekende instelling `transaction_timeout`; herhaald met de overeenkomstige 16-tools. Het draaiboek schrijft dezelfde hoofdversie voor.

`node scripts/copy-project.ts` kopieerde uitsluitend Dreamkit naar de aparte productieproef, controleerde bytes en referenties en retourneerde het manifest hieronder. Een tweede aanroep kreeg `Target catalogue is not empty`, exitcode 1. Vervolgens een verse aparte herstelcontainer gebootstrapt met eigen herstelcredentials. De productieproef gedumpt via de eigenaarsverbinding, in de lege herstelcatalogus teruggezet als eigenaar, en daarna de migratie-/grantstap gedraaid. De review constateerde dat het hier aanvankelijk opgeschreven pg_restore-commando de expliciete doeldatabase miste. Beide commando’s zijn hieronder opnieuw letterlijk beproefd. De `--verify`-uitvoer op productieproef en herstelproef met de beperkte rol was byte-voor-byte gelijk aan het kopieermanifest. App en probe waren groen. Beide controlebestanden en tijdelijke dumps zijn buiten git gehouden.

| Tabel                   | Aantal | SHA-256                                                          |
| ----------------------- | ------ | ---------------------------------------------------------------- |
| brand_profiles          | 2      | e0eca3add99e2028ac7391e2b10411122fb770f6e26d09a78380a9bf19162cd5 |
| brand_fonts             | 1      | c7fab86cb4dd5575ad67ea8e70950a231ac2437df9511d3bcf194148f6940bee |
| brand_logos             | 1      | 0558bcd16c7818efa2cd31258e23d31b3fafb69fde59da6c12f56b59c56784ca |
| brand_profile_drafts    | 2      | 7708a4a0e22a26346f7d73d5c8fb4ff537b3a202412cd52691c5f54da6a6a4a9 |
| brand_profile_revisions | 3      | 0a7705463587df57eb2cf4ac74e8c07b88c66cb4b3f44b8e878d8d96b4f1376c |

`tests/copy-project.test.ts` beproeft twee projectcatalogi met live, gearchiveerde en alleen-conceptprofielen, eigen font-/logobytes, projectgrenzen en exacte tijdstempels tot microseconden. Verkeerd project, verwijzing naar een pilotfont of -logo, beschadigde fontbytes en niet-leeg doel worden geweigerd. Geforceerde INSERT-fout na eerdere inserts en door een trigger gewijzigd revisieveld laten alle vijf tabellen leeg. Twee gelijktijdige overdrachten resulteren in één geslaagde overdracht en één weigering, met onveranderde bron en een identiek doeldatamanifest.

## Normale applicatieproeven

- `npm run verify`: format, Svelte/TypeScript (0 fouten/waarschuwingen), 83 tests en productiebuild geslaagd.
- `E2E_DB_RUNTIME=1 npx playwright test`: 67 Chromium-browserproeven groen, inclusief project- en beheerrechten, publicatie, upload/eigen fonts en logo's, PNG-download, CMS-export en foto-editor. De browser-app gebruikte de beperkte databaseverbinding; fixture-resets gebruikten de aparte harnessverbinding.

- `E2E_DB_RUNTIME=1 npm run test:package -- --project=chromium`: 1 proef groen met schone externe package-host, productie-CSP, twee talen, identieke pixels en PNG-bytes.
- Docker-image gebouwd; `node scripts/migrate.ts` en `node scripts/copy-project.ts --verify` in het runtime-image tegen de synthetische cluster geslaagd, hetzelfde manifest.

## Herstel na de onafhankelijke review van PR #22

Op 21 december 2026 zijn de [vier bevindingen](https://github.com/bolsterdigital/dreamkit-image-creator/pull/22#pullrequestreview-6439336462) op `15867d4e5520473810fb734e290dd3df40eda156` hersteld en opnieuw beproefd met afzonderlijke tijdelijke PostgreSQL 16.15-containers. Alle proefdata en credentials zijn synthetisch.

1. **Bootstrap en foutuitvoer.** Dezelfde reeks met `psql -X --file bootstrap.sql` is tweemaal uitgevoerd, eenmaal op standaardlogging (`log_min_error_statement=error`) en eenmaal met `log_statement=all`, statementduur en -sampling op 0 ms, transactiesampling op 1, `log_statement_stats=on` en alle drie `debug_print_*` op `on`. Bij ontbrekend eigenaars- of runtimewachtwoord, een van beide lege wachtwoorden, gelijke wachtwoorden en een reeds bestaande runtime-rol stopte psql telkens met exit 3. Geen van de unieke wachtwoordmarkers kwam voor in stdout, stderr of de volledige containerlog. De eerste rolcreatie werd bij het runtimeconflict teruggedraaid. Database- en schema-eigendom en grants kwamen overeen met de beginstand en de bestaande conflicterende rol bleef behouden. Succes gaf exit 0, ook met aanhalingsteken en backslash in de wachtwoorden, en beide nieuwe logins werkten. Nieuwe beheerverbindingen hadden de oorspronkelijke logginginstellingen. De bootstrap verandert uitsluitend de instellingen van zijn eigen psql-verbinding.
2. **Letterlijke herstelcommando’s.** PostgreSQL 16 `pg_dump --format=custom` van synthetisch staging met Dreamkit en Proefatelier. De offline restore met `pg_restore --dbname="$PGDATABASE" --no-owner --no-acl --exit-on-error --single-transaction <staging.dump>` gaf exit 0. De bron werd gelezen via een afzonderlijke SELECT-only login. De gevulde productiedump werd in een afzonderlijk gebootstrapte cluster met eigen herstelcredentials als eigenaar teruggezet met `pg_restore --dbname=image_creator --no-owner --no-acl --exit-on-error --single-transaction <production.dump>`, exit 0. De migratie-/grantstap en de letterlijke rechtenqueries uit § 1 van het contract waren groen. Het volledige runtime-manifest was gelijk aan dat van de kopie. De herbouwde Node-image voerde de migratie, kopie en inspectie uit en startte op de gevulde restore met de beperkte rol. `GET /health` gaf `{"ok":true,"version":"item28-repair-proof"}`.
3. **Lege pre-copyrestore.** Eerst in het lege gemigreerde productiedoel als runtime de rechtenqueries en de vijf rijtellingen uit § 3.2 uitgevoerd, vervolgens de pre-copydump gemaakt. Herstel hiervan in weer een afzonderlijk gebootstrapte cluster met eigen herstelcredentials, `pg_restore --dbname=image_creator --no-owner --no-acl --exit-on-error --single-transaction <pre-copy.dump>` als eigenaar, exit 0. Na migratie waren exact 001/002 geregistreerd en alle vijf tabellen leeg. CONNECT werkte uitsluitend op `image_creator`. De catalogustabelrechten waren precies SELECT/INSERT en de vijf toegestane UPDATE-kolommen. De overige getoetste rechten werden geweigerd. `--verify` weigerde de lege catalogus met exit 1 (`Dreamkit has no live published profile`). Zonder een draaiende app vanuit dezelfde offline bron opnieuw gekopieerd, opnieuw als runtime geïnspecteerd. Alle vijf tellingen en hashes kwamen overeen met het eerste kopieermanifest. De gevulde restore kwam ook hiermee overeen.
4. **Catalogusfonts.** `tests/copy-project.test.ts` simuleert in een afzonderlijke herstelde Dreamkit-catalogus 16 combinaties met een verkeerde sleutel, verkeerde familie, niet-toegestane variabele tussenstap en niet-bestaand statisch gewicht, elk in zowel titel als bijtekst van concept en revisie. Bij elke combinatie weigerden `copyDreamkit` en `inspectDreamkit` met `Invalid catalogue font reference`. Het kopiedoel bleef telkens in alle vijf tabellen leeg. Terugzetten van de geldige fontverwijzingen herstelde het oorspronkelijke manifest volledig. De validatie gebruikt dezelfde catalogus, sleutel- en gewichtfuncties als publiceren.

Het tweede uitvoermanifest was gelijk voor kopie, herkopie na lege restore, gevulde restore en alle runtime-inspecties.

| Tabel                   | Aantal | SHA-256                                                          |
| ----------------------- | -----: | ---------------------------------------------------------------- |
| brand_profiles          |      2 | 965ec6ff6d27c6a7c22fd37f37cb0876248ee75e4b1da280b1861daf3703be83 |
| brand_fonts             |      1 | 678d75ff891909852681bff4303aab732d18834bfaafdce4897239c00a460eaa |
| brand_logos             |      1 | d7977697613b64377dd30ae2e20753dcac0bea9eb85eca00b90dc01d9c3ff11a |
| brand_profile_drafts    |      2 | 53ea7fbe0a23b919b8c469a45908f694db7d2e697bb8783f8f3b4a80c06eac62 |
| brand_profile_revisions |      3 | 207badb7e5bda382b6e420928473c835a1e9264a4f8657e8cb19d73590613234 |

De herhaalde `npm run verify` gaf 84 geslaagde tests, 0 typefouten of waarschuwingen en een geslaagde formatcontrole en build. `E2E_DB_RUNTIME=1 npx playwright test` 67 browserproeven geslaagd in 58 seconden. `E2E_DB_RUNTIME=1 npm run test:package -- --project=chromium` 1 proef geslaagd met schone externe package-host, productie-CSP, twee talen, identieke PNG-bytes en pixels. De runtime-image is opnieuw gebouwd uit de getrackte bestanden met het herstelde kopiescript. De tijdelijke clusters en dumps zijn opgeruimd.

De onafhankelijke flagship-review en merge van de nieuwe head-SHA zijn het resterende acceptatiecriterium. De echte overdracht, daadwerkelijke PNG-vergelijking van staging-/productiehuisstijl en off-host restore via de back-upketen volgen in item 5.
