# DKI-36 - productieprobe herkent Traefiks generieke 503-weigering

Tier: `flagship-review`. Blokkeert item 5. [Werkelijke voorproef en stop](../../reports/item-5-productievoorproef-2026-12-21.md#eerste-anonieme-buitenproef-en-stop), goedgekeurde probe uit [PR #26](https://github.com/bolsterdigital/dreamkit-image-creator/pull/26).

## Aanleiding

Alle elf bedoelde HTTPS-routes op de echte productieproxy gaven bij de anonieme IP/SNI-proef 401 met exact de productie-realm. De negatieve controle op HTTPS `Host: probe.invalid` gaf 503 met exact `no available server\n`. `refusedRouting` accepteert dit generieke antwoord niet, ook niet op het kale IP als Host. Bij gestopte app geven deze paden dezelfde proxytekst zonder appheaders. De productieapp is gestopt, de afzonderlijke gevulde DB is gezond. DNS is NXDOMAIN, staging beschermd en gezond.

## Scope

- Accepteer in `scripts/production.ts` de feitelijk waargenomen generieke tekst `no available server` uitsluitend bij status 503 en binnen de bestaande negatieve-routeringscontrole. Behoud de exacte status-/body- en appheadercontroles, alle vereiste Basic-challenges vóór het lezen van credentials, SHA, OIDC, no-store/noindex en overige beschermde/uitgegeven controles. Geen wijziging in de app, Compose, proxy, staging, toegang, credentials of database.
- Voeg gerichte unitproeven bij `tests/production.test.ts` toe voor beide fasen en IPv4/IPv6, vreemd Host en IP-literal. Bewijs dat exact de generieke 503-tekst met afsluitende newline slaagt, dat tekst met toegevoegde inhoud, dezelfde body bij andere status, 503 met appheader, verkeerde realm en vervuilde HTTP-redirect falen vóór credentials. Behoud alle bestaande tests. Geen extra CI-job, runner of browserproef.
- De reviewer beoordeelt onafhankelijk op de actuele head en controleert volledige verplichte CI. Leg vast dat deze aanpassing uitsluitend de beheerprobe verandert en dat de bestaande gereviewde runtime-image en Compose ongewijzigd zijn. De volgende release-sessie mag voor de draaiende image de reeds goedgekeurde SHA `bbd5a45b5eff3a82984cc088cc6cbf7fa55bc3ad` aan de nieuw beoordeelde probe meegeven, mits die runtime-inputs aantoonbaar gelijk zijn. Controleer en registreer beide SHA's. Als buildinputs verschillen, volg normaal gereviewde deployroute en herhaal capaciteit. Geen nieuwe DB of projectkopie.

## Klaar als

- [x] Gerichte tests en volledige lokale verificatie groen. CI op PR-head groen.
- [x] Onafhankelijke flagship-review van de actuele SHA, inclusief tegenproef op de headers en vervuilde 503, gevolgd door merge van precies de beoordeelde SHA.
- [x] Handoff draagt item 5 over naar de release-sessie met herhaalrecept van de anonieme IP/SNI-proef. DNS-publicatie pas na die geslaagde proef. Productieapp blijft tot dan gestopt.

[Onafhankelijke review en runtimecontrole](https://github.com/bolsterdigital/dreamkit-image-creator/pull/27#pullrequestreview-6444971904) op `148e86da5acf4d2845b75b4b92c848e8870ac837`, [CI](https://github.com/bolsterdigital/dreamkit-image-creator/actions/runs/50850883333) groen. Gemerged op `670bff8`. De beschermde proef met draaiende app blijft bij item 5.
