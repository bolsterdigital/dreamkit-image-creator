# Productiedatabase en projectoverdracht (item 28)

Contract voor Postgres 16 op de aparte productieapp. De daadwerkelijke toepassing, credentials, off-host back-up en vrijgave verlopen volgens [Beeldmaker naar productie](production-app.md). [Acceptatieproef](../reports/item-28/acceptatie.md).

## 1. Initialisatie, migratie en runtime

Maak bij de eerste productie-inrichting een eigen lege PostgreSQL-cluster met database `image_creator` en een afzonderlijke bootstrapbeheerder. Gebruik deze cluster alleen voor de beeldmaker. De beheerder houdt de beheer- en back-upbevoegdheid. De twee nieuwe logins krijgen elk een eigen geheim, volgens het sleutelregister en de secret-injectie van de productie-uitrol. Log geen verbindingstrings, wachtwoordvariabelen of bootstrapstatements. Het bootstrapscript schakelt statementlogging, logging op duur en sampling, het opnemen van mislukte statements en de uitvoer van parse- en planbomen uit voor deze ene beheersverbinding, vóór het de wachtwoorden inleest. psql gebruikt beknopte foutmeldingen zonder querytekst. Deze instellingen eindigen met de verbinding ([PostgreSQL 16-logginginstellingen](https://www.postgresql.org/docs/16/runtime-config-logging.html)). Gebruik de standaard PostgreSQL 16-server zonder extra queryloggende extensies en controleer de logging met synthetische wachtwoorden vóór de werkelijke bootstrap. Er draait nog geen applicatie.

1. Voer [bootstrap.sql](../../deploy/database/bootstrap.sql) één keer uit als de bootstrapbeheerder, verbonden met `image_creator`. De twee onderscheiden wachtwoorden komen alleen in de omgeving van dit afzonderlijke proces (`IMAGE_CREATOR_DB_OWNER_PASSWORD`, `IMAGE_CREATOR_DB_RUNTIME_PASSWORD`). De psql-verbinding gebruikt de gebruikelijke `PGHOST`, `PGPORT`, `PGDATABASE`, `PGUSER` en `PGPASSWORD`. Gebruik `psql -X --file deploy/database/bootstrap.sql` met een psql-versie die bij Postgres 16 past. De scripttransactie weigert een andere of niet-lege cluster. Na een geslaagde bootstrap bestaan `image_creator_owner` (schema- en database-eigenaar) en `image_creator_runtime`. `PUBLIC` verliest toegang tot alle bestaande databases en het publieke schema; runtime krijgt alleen `CONNECT` op de eigen database en `USAGE` op het schema. Een nieuwe database in deze cluster zou opnieuw publieke `CONNECT`-rechten hebben. Maak hier geen andere databases aan.
2. Start vanuit dezelfde goedgekeurde applicatie-image een eenmalig migratieproces met `DATABASE_URL=postgres://image_creator_owner@db:5432/image_creator` en het eigenaarswachtwoord als `PGPASSWORD`. Commando `node scripts/migrate.ts`. Deze stap voert de Kysely-migraties en de expliciete runtimegrants uit in één transactie. De adviesvergrendeling serialiseert de migratieprocessen. Controleer exitcode 0. Dit proces mag terugkeren bij iedere upgrade; stop daarvoor altijd schrijvers. Bij exitcode ongelijk aan 0 blijft de app gestopt, controleer de oorzaak en voer dezelfde migratiestap opnieuw uit zodra de oorzaak verholpen is.
3. Start de app via de gebruikelijke `node build`, met `IMAGE_CREATOR_DB_MODE=runtime`, `DATABASE_URL=postgres://image_creator_runtime@db:5432/image_creator` en uitsluitend het eigen runtimewachtwoord als `PGPASSWORD`. De app leest het migratieregister en controleert de catalogustabellen voordat de luisterpoort opent. Een ontbrekend, achterlopend of nieuwer schema stopt de start. Voeg geen bootstrap- of eigenaarsgeheim toe aan deze container, ook niet via een gedeelde env-file. De bestaande automatische migratiestand (standaard of `IMAGE_CREATOR_DB_MODE=migrate`) is alleen voor lokale ontwikkeling. Staging gebruikt sinds item 42 hetzelfde contract als productie, zie [het stagingdraaiboek](staging-app.md#8-overstap-op-de-gescheiden-rollen).

De runtime heeft SELECT en INSERT op de vijf catalogustabellen en SELECT op `kysely_migration`. UPDATE is beperkt tot `brand_profiles.archived_at` en de vier wijzigbare conceptkolommen `content`, `version`, `updated_by`, `updated_at`. `SELECT FOR UPDATE` bij publicatie gebruikt het toegestane UPDATE-recht op de profielrij. Er is geen DELETE, TRUNCATE, DDL, toegang tot de migratievergrendeltabel, rolbeheer of eigenaarslidmaatschap. De bestaande triggers blijven de onveranderlijkheid ook bij een schema-eigenaarsverbinding bewaken. De projectautorisatie en projectgebonden queries blijven onderdeel van de bestaande applicatielaag. Geef nieuwe tabellen na een toekomstige migratie bewust de benodigde rechten in `migrateProduction`, met een bijgewerkte rolproef. Als projectdata of de opslagstructuur verandert, herzie ook de projectkopie.

Controleer als de werkelijke runtimegebruiker vóór start/vrijgave:

```sql
SELECT current_user, rolsuper, rolcreatedb, rolcreaterole, rolreplication, rolbypassrls
FROM pg_roles WHERE rolname = current_user;
SELECT datname, has_database_privilege(current_user, datname, 'CONNECT')
FROM pg_database ORDER BY datname;
SELECT has_schema_privilege(current_user, 'public', 'CREATE') AS schema_create,
       has_database_privilege(current_user, current_database(), 'TEMP') AS temp,
       has_table_privilege(current_user, 'brand_profile_revisions', 'UPDATE') AS revision_update,
       has_table_privilege(current_user, 'brand_fonts', 'DELETE') AS font_delete,
       has_table_privilege(current_user, 'kysely_migration', 'UPDATE') AS ledger_update;
SELECT table_name,
       has_table_privilege(current_user, 'public.' || table_name, 'SELECT') AS can_read,
       has_table_privilege(current_user, 'public.' || table_name, 'INSERT') AS can_insert,
       has_table_privilege(current_user, 'public.' || table_name, 'UPDATE') AS table_update,
       has_table_privilege(current_user, 'public.' || table_name, 'DELETE') AS can_delete,
       has_table_privilege(current_user, 'public.' || table_name, 'TRUNCATE') AS can_truncate
FROM (VALUES ('brand_profiles'), ('brand_profile_drafts'), ('brand_profile_revisions'),
             ('brand_fonts'), ('brand_logos')) AS catalogue(table_name);
SELECT c.relname, a.attname
FROM pg_attribute a JOIN pg_class c ON c.oid = a.attrelid
WHERE c.relnamespace = 'public'::regnamespace AND c.relkind = 'r'
  AND a.attnum > 0 AND NOT a.attisdropped
  AND has_column_privilege(current_user, c.oid, a.attnum, 'UPDATE')
ORDER BY c.relname, a.attname;
```

Verwacht de rol `image_creator_runtime`, vijfmaal `false` bij de rolkenmerken, uitsluitend `image_creator` met CONNECT en vijfmaal `false` bij schema-, database- en tabelbeheer. Bij alle vijf catalogustabellen zijn alleen `can_read` en `can_insert` waar. De laatste query geeft uitsluitend `brand_profile_drafts.content`, `.updated_at`, `.updated_by`, `.version` en `brand_profiles.archived_at`. Controleer na het starten van de app `GET /health` met de goedgekeurde SHA.

## 2. Eenmalige projectkopie

De projectkopie ondersteunt het feitelijke schema 001/002 en uitsluitend `dreamkit` uit de stagingcatalogus met `pilot-atelier` en `pilot-collectie`. De proefprojecten kunnen in de bron aanwezig zijn. Elk ander project leidt tot weigering. De kopie omvat alle geselecteerde profielen, concepten, revisies, archiefstatus, fonts en logo's (inclusief ongebruikte eigen assets, ID, licentie, metadata, hash en bytes).

1. Maak een consistente custom-format dump vanuit de stagingdatabase met `pg_dump` van dezelfde PostgreSQL-hoofdversie als de bron (16). Gebruik een tijdelijke, afgeschermde map buiten git, `umask 077`, met bekende bewaartermijn. `pg_dump --format=custom --file <staging.dump>` gebruikt de afzonderlijke bronverbinding uit de omgeving. Wacht op exitcode 0.
2. Herstel de dump in een geïsoleerde, lege tijdelijke database met de overeenkomstige versie van `pg_restore`. Stel `PGHOST`, `PGPORT`, `PGUSER`, `PGPASSWORD` en `PGDATABASE` in op de tijdelijke beheerverbinding en geef de doeldatabase expliciet mee met `pg_restore --dbname="$PGDATABASE" --no-owner --no-acl --exit-on-error --single-transaction <staging.dump>`. Bevestig het bestaande schema 002, het verwachte bronproject en de afwezigheid van restorefouten. Laat de projectkopie uitsluitend uit deze tijdelijke database lezen. Gebruik waar mogelijk een tijdelijke SELECT-only login met USAGE op `public` en SELECT op de catalogus en migratietabel. De kopie maakt zelf ook een read-only repeatable-read transactie.
3. Initialiseer het lege productiecluster en migreer volgens § 1. Stop de app en alle andere schrijvers. Controleer schema, rechten en de lege doelcatalogus volgens [de pre-copycontrole](#32-terug-naar-de-lege-pre-copydump). Bewaar het bewijs en maak als eigenaar een afzonderlijke pre-copy productiedump met `pg_dump --format=custom --file <pre-copy.dump>`. Geef de afzonderlijke one-off container (dezelfde goedgekeurde image) alleen de `SOURCE_DATABASE_URL` voor de herstelde offline bron en `TARGET_DATABASE_URL` voor de productie-eigenaar. Neem credentials uit de afgesproken geheime opslag, via de omgeving van het proces. Roep `node scripts/copy-project.ts` aan. Gebruik afzonderlijke wachtwoorden in de twee URL's, correct URL-gecodeerd, zodat de twee verbindingen niet één `PGPASSWORD` delen. Zet de URL's nooit op de commandoregel of in git.
4. Het script controleert vóór schrijven het schema, projecten, profiel-/concept-/revisieverwijzingen, catalogusfonts (sleutel, familie en toegestaan gewicht volgens het bestaande fontcontract), eigen font- en logoverwijzingen inclusief hashes en feitelijke bytes. Het vergrendelt alle doeltabellen voor andere schrijvers, weigert iedere niet-lege doelcatalogus, voegt de geselecteerde rijen in afhankelijkheidsvolgorde in en herleest alle doeltabellen in dezelfde transactie. De PostgreSQL-representatie behoudt ook de microseconden van tijdstempels. De per-tabel rijtelling en SHA-256 van de gesorteerde, volledige JSONB-rijen moeten gelijk zijn. Bij enige fout rolt de transactie volledig terug. Bewaar bij exitcode 0 het uitvoermanifest (project, vijf tellingen en vijf hashes). Het bevat geen rijinhoud, auteurs of assets. Bij weigering wegens een niet-lege catalogus, onderzoek eerst de toestand en vergelijk het manifest. Een succesvolle run kan dus niet dubbel importeren. Maak een doel pas leeg via het gecontroleerde herstelrecept als dat na onderzoek nodig blijkt.
5. Herlees vanuit de beperkte runtimeverbinding met `TARGET_DATABASE_URL` en `node scripts/copy-project.ts --verify`. Dit controleert de volledige productiecatalogus in een read-only snapshot en geeft hetzelfde manifest. Vergelijk met de overdrachtsuitvoer. Test vervolgens via de beschermde ingang de juiste gebruiker, gepubliceerde huisstijl, eigen fonts/logo's en PNG volgens het [productiedraaiboek](production-app.md#5-vrijgavecheck). Ruim de tijdelijke stagingkopie, dump en tijdelijke credentials volgens hun bewaartermijn op.

## 3. Herstel en terugzetten

Bij een mislukte projectkopie blijven bron en doel intact door de twee transactiegrenzen. Verifieer schema, rechten en de lege doelcatalogus volgens § 3.2 na de fout en herstel de oorzaak vóór je dezelfde stap opnieuw draait. Bij een geslaagde overdracht maar mislukte vrijgave: stop eerst de productieschrijvers. Maak een afzonderlijke dump van de mislukte situatie. Herstel in een lege geïsoleerde database. Kies het recept voor een gevuld herstelpunt (§ 3.1) of voor terug naar de lege pre-copydump (§ 3.2). Verwijder of overschrijf het live volume pas na een gecontroleerd herstelbesluit volgens het productiedraaiboek. Een mislukte schema-upgrade mag pas terug naar de vorige applicatie-SHA als het migratieregister exact overeenkomt met die SHA. Bij een onverenigbare schemawijziging is herstel van de pre-upgradedump plus beoordeling van latere writes nodig.

### 3.1. Gevuld herstelpunt

1. Maak een consistente productiedump met `pg_dump --format=custom --file <production.dump>` vanuit de eigenaarsverbinding, met schrijvers gestopt. Bewaar daarbij de actuele `--verify`-uitvoer, de SHA en het schrijftijdstip. Voor de werkelijke off-host restore komt de dump uit de boxbackup zoals beschreven in [§ 4 van het draaiboek](production-app.md#4-inrichten-en-data-overbrengen). Laat alleen de noodzakelijke productiegegevens daaruit naar de geïsoleerde herstelomgeving terugkomen. Gebruik PostgreSQL-tools van dezelfde hoofdversie als de bron. Gehele `pg_dumpall`-back-ups worden nooit op de actieve box hersteld.
2. Initialiseer een lege, aparte geïsoleerde cluster met de rollen en database uit § 1, zonder de schemamigraties al uit te voeren. Gebruik tijdelijke aparte herstelcredentials. Herstel de productie-dump als de schema-eigenaar met `pg_restore --dbname=image_creator --no-owner --no-acl --exit-on-error --single-transaction <production.dump>`. Bij een logisch back-upformaat met SQL in plaats van custom-format extractie, laat de back-upeigenaar de productiegegevens en schema in isolatie terugzetten en maak daar een overeenkomstige custom-format dump. Zo hoeft eigendom of clusterbreed rolbeheer uit de back-up nooit op het hersteldoel te worden afgespeeld.
3. Voer `node scripts/migrate.ts` uit vanuit de SHA bij die dump. Dit bevestigt migratie 002 en verleent de runtimegrants opnieuw. Controleer rol, schema, projecten en `node scripts/copy-project.ts --verify` als runtimegebruiker. Vergelijk het manifest met het originele manifest van het gekozen herstelpunt. Test de app met de beperkte rol en controleer de werkelijke PNG. Registreer hersteltijd en welke writes (eventueel) buiten het herstelpunt vallen. Pas na sluitende verificatie en het herstelbesluit wordt het hersteldoel de productieomgeving.

### 3.2. Terug naar de lege pre-copydump

1. Houd de app en alle andere schrijvers gestopt. Bewaar de dump van de mislukte situatie. Bootstrap een lege, aparte geïsoleerde herstelcluster met tijdelijke herstelcredentials volgens § 1, zonder de schemamigraties al uit te voeren. Stel de verbinding in op die cluster en de schema-eigenaar. Herstel het pre-copyherstelpunt met `pg_restore --dbname=image_creator --no-owner --no-acl --exit-on-error --single-transaction <pre-copy.dump>`. Vereis exitcode 0. Voer vervolgens `node scripts/migrate.ts` uit vanuit de SHA bij die dump om het schema en de runtimegrants te bevestigen.
2. Verbind als `image_creator_runtime`. Voer de rechtenproeven uit § 1 uit en controleer het migratieregister en alle vijf tabellen met onderstaande queries. Verwacht exact `001_brand_catalogue` en `002_brand_logos`, en voor elke tabel nul rijen. Een leesfout, afwijkend migratieregister, ander aantal of afwijkend runtimeprivilege blokkeert de kopie.

```sql
SELECT name FROM public.kysely_migration ORDER BY name;
SELECT 'brand_profiles' AS table_name, count(*) FROM public.brand_profiles
UNION ALL SELECT 'brand_profile_drafts', count(*) FROM public.brand_profile_drafts
UNION ALL SELECT 'brand_profile_revisions', count(*) FROM public.brand_profile_revisions
UNION ALL SELECT 'brand_fonts', count(*) FROM public.brand_fonts
UNION ALL SELECT 'brand_logos', count(*) FROM public.brand_logos;
```

3. Vergelijk met de pre-copycontrole bij § 2 en leg de resultaten vast. De gewone `node scripts/copy-project.ts --verify` vereist een live gepubliceerd Dreamkit-profiel en weigert terecht een lege catalogus. Na akkoord op het hersteldoel en herstel van de oorzaak, voer § 2 vanaf de gecontroleerde offline stagingbron opnieuw uit tegen het lege herstelde doel. Controleer het volledige uitvoermanifest met `--verify` als runtimegebruiker. Start pas daarna de beschermde app voor de PNG- en toegangsproeven uit het draaiboek. Bewaar ook het herstelbewijs en de gemeten hersteltijd.
