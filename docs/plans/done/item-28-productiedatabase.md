# Item 28 · Productiedatabase met begrensde runtime-rechten

Status: afgerond na [onafhankelijke review](https://github.com/bolsterdigital/dreamkit-image-creator/pull/22#pullrequestreview-6439646769) en merge op `a85d2b9`, 2026-12-21. Tier `flagship-review`. [Productiedraaiboek](../../reference/production-app.md). Onderdeel van item 5.

## Doel en context

De stagingapp gebruikt dezelfde Postgres-superuser voor bootstrap, migraties en normale aanvragen (`deploy/staging/compose.yaml`, `src/hooks.server.ts`, `src/lib/server/db/index.ts`). Productie vraagt een afzonderlijke omgeving en een beperkt runtime-account. De catalogus bewaart beheerde bestanden in Postgres (`brand_fonts.bytes`, `brand_logos.bytes`) en revisies bevatten verwijzingen op ID en hash. Houd het schema en de stagingstart compatibel.

## Scope

1. Bouw een expliciete eenmalige/upgrade-migratiestap met een aparte schema-eigenaar en een runtimeverbinding met minimale DML-rechten op de toepasselijke tabellen. De app moet weigeren te starten bij een ontbrekend/achterlopend schema; de staging- en lokale workflow blijft werken. Geen beheer- of migratiegeheim in de productieapp. Toets privileges inclusief CREATE/ALTER/DROP, revisietriggers, afwezigheid van SUPERUSER, CREATEROLE en toegang tot andere databases. Verleen toekomstige tabelrechten bewust.
2. Bouw een herhaalbare, offline getoetste kopieerprocedure van alleen project `dreamkit` vanuit een consistente stagingdump naar lege productie. Kopieer profiel-ID's, alle revisies, concepten, archiefstatus en bijbehorende fonts/logo's met metadata, hashes en bytes. Controleer referenties, projectgrenzen, aantallen en hashes vóór en na; weiger onverwachte projecten of niet-lege doelcatalogus. Houd eventuele herhaalruns veilig. Bron alleen-lezen, geen fixtures of proefprojecten naar productie. Ontwerp vanuit de feitelijke schema's en test ook een synthetisch profiel met eigen font en logo.
3. Houd de bestaande onveranderlijkheid en toegangscontrole intact. Item 22 (verwijderen van ongebruikte assets) blijft een apart verandertraject. Geen objectopslagadapter in deze PR; zie opslagkeuze in het draaiboek.

## Acceptatie

- [x] Verse database en upgrade vanaf migratie 002; applicatiegebruik met beperkte rol aantoonbaar geslaagd, verboden beheer/DDL en wijziging van gepubliceerde revisies/assets aantoonbaar geweigerd. Mislukte migratie stopt start zonder half resultaat.
- [x] Kopieerproef op twee synthetische databases, waaronder twee projecten. Doel bevat alleen Dreamkit-proefrijen met identieke revisie-, font- en logohashes. Rol- en exportproeven, `npm run verify` en bestaande browserproeven groen.
- [x] Onafhankelijke flagship-review van de exacte SHA, inclusief terugzetprocedure. Uitrol en echte catalogusoverdracht worden pas in item 5 uitgevoerd.
