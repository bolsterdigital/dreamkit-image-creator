# Item 29 · Gescheiden productieapp en probe

Status: Afgerond op 21 december 2026 na [onafhankelijke review](https://github.com/bolsterdigital/dreamkit-image-creator/pull/26#pullrequestreview-6443267784) van `bbd5a45b5eff3a82984cc088cc6cbf7fa55bc3ad`, merge `03fa656`. Tier `flagship-review`. [Productiedraaiboek](../../reference/production-app.md). Onderdeel van item 5.

## Scope

- Maak naast `deploy/staging/compose.yaml` een eigen productie-Compose, met eigen Coolify-resource, volumes, netwerken, origin, exacte publieke client- en grantwaarden en runtimegeheimen. Reuse de bestaande leestoegang tot dezelfde GitHub-repo. Gebruik het [databasecontract van item 28](../../reference/production-database.md). Alleen `dreamkit`; geen pilot- of CMS-bestemmingen. Stagingconfiguratie en stagingprobe blijven ongewijzigd.
- Maak een afzonderlijke productieprobe die de verwachte SHA, HTTPS, root, kale callback en begin van de juiste OIDC-redirect voor de redacteur- en beheerroute op ieder DNS-adres test. Controleer de beschermde voorfase met tijdelijke Basic Auth en de vrijgegeven fase zonder Basic Auth afzonderlijk, inclusief ongeautoriseerde POST/data-aanvragen en host/HTTP-routing. Lek geen tokens of querywaarden naar logs. Houd noindex, no-store en de bestaande CMS-openercompatibiliteit in stand.
- Maak productieconfiguratie controleerbaar met unit- en browserproeven voor de contexten en blokkades uit het routecontract, ontwerp ook weigering van een staginggrant op productie. Leg de init-/migratie- en back-upstappen voor de daadwerkelijk gebruikte definitie in het draaiboek vast. Gebruik geen placeholder-geheimen of verzonnen ID's op de host.

## Verificatieroute

`npm run verify` rendert de gescheiden Compose met synthetische waarden en test de probe. De bestaande volledige CI-route krijgt één extra productie-originbrowserproef (`E2E_DB_RUNTIME=1 E2E_PRODUCTION=1 npx playwright test`), zonder extra trigger of runner. De Compose-proef controleert beide fasen en vereist Docker Compose v2. De daadwerkelijke host, ontvangst, back-up en vrijgave blijven bij item 5.

## Acceptatie

- [x] Compose-validatie, `npm run verify`, proeven voor origin, grant, netwerk, rol en secret-injectie; productie en staging kunnen naast elkaar draaien met aparte databases en clientregistraties.
- [x] Probe is met gesimuleerde antwoorden getest op verkeerde SHA, client, callback, afscherming en statuscodes. Geen stagingdata of -credentials in productieconfig.
- [x] Onafhankelijke flagship-review van de exacte SHA. Coolify, DNS en productie-omschakeling volgen in item 5.
