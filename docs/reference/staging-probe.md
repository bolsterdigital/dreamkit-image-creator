# Besloten staginghost controleren

Jaap Stronks beheert de host. Gebruik het [routecontract](staging-auth-routes.md) en voer wijzigingen alleen uit via de [aparte hostbrief](../plans/briefs/dki-5-host.md). Laat de Portal-link uit. De controle gebruikt geen OIDC-client, tokens of callbackparameters.

## 1. Controleer het doel

Op 15 december 2026 gaven A en AAAA NXDOMAIN. De deSEC-zone had geen record voor dit subdomein. De Bolster-API via het tailnet gaf 20 apps en nul treffers op naam of domein. Herhaal vanuit de reporoot met de bestaande beheerhulpen. Deel geen ruwe API-uitvoer.

```bash
set -eo pipefail
../dreamkit/scripts/hosting/desec.sh rrsets dreamkit.eu |
  jq '.[] | select(.subname=="beeldmaker-staging") | {type,records,ttl}'
(
  source ../../Bolster/bolster-admin/scripts/coolify/api.sh
  cf GET /applications |
    jq '.[] | select([.name,.fqdn]|join(" ")|test("beeldmaker|image-creator";"i")) | {name,fqdn,status}'
)
for type in A AAAA; do
  dig beeldmaker-staging.dreamkit.eu "$type" +noall +comments +answer
done
```

Vergelijk alle adressen met de toegewezen proxy van de aparte Coolify-app. Controleer in Coolify dat alleen de HTTPS-router naar de interne listener wijst, zonder publieke poort, alternatieve host of onbeveiligde HTTP-route. Stop bij ontbrekende app, onbekende bestemming of afwijkende configuratie. Eén adresfamilie volstaat als de andere geen records heeft.

## 2. Meet vanuit de deelnemersomgeving

Draai na de goedgekeurde inrichting voor iedere deelnemer in een lokale terminal met Node 22.22 en Bash. Gebruik geen shelltrace of HTTP-debuglogging.

```bash
node scripts/staging.ts
```

De probe controleert per gevonden IP de certificaatketen, geldigheid en hostnaam via HTTPS met de afgesproken servernaam. Elke GET op `/`, `/auth/callback`, `/projects/pilot-atelier` en `/projects/pilot-collectie` moet zonder toegang 401 met Basic-challenge geven. Redirects worden niet gevolgd. Pas daarna vraagt de terminal verborgen om de tijdelijke proxycombinatie in de vorm `naam:wachtwoord`. Gebruik uitsluitend de deelnemerstoegang.

Voorstel voor de tijdelijke listener, af te stemmen met Auth vóór inrichting: de startpagina geeft 200 en de kale callback geeft 400 wegens ontbrekende parameters. Beide dragen `X-DKI-Listener: preflight-v1` vanuit de listener zelf. Een generieke proxypagina voldoet niet. Controleer ook in een schoon browserprofiel dat de deelnemer eerst de origin kan openen en daarna de kale callback achter dezelfde afscherming bereikt. Wis het profiel.

## 3. Beslis over registratie en ruim op

- Bij exitcode 1, een afwijkend adres of een mislukte browserproef stopt de registratie. Sluit de router, stop de listener, trek tijdelijke toegang in en herstel de vorige DNS-records en proxyconfiguratie. Verwijder bij een voorheen lege naam alleen de nieuw aangelegde records. Controleer na de TTL opnieuw DNS en controleer meteen dat de oude ingang geen listener meer bereikt.
- Leg bij exitcode 0 tijdstip, appversie, adressen, TLS-uitkomst, statussen per pad en browseruitkomst per synthetische deelnemer vast bij DKA-87. Bewaar geen headers met toegang, cookies, querystrings of antwoordinhoud. Auth herhaalt de controle en registreert pas na onafhankelijke flagship-review van de specificatie. DKP-49 bevestigt alleen vrije sleutels. DKP-48 levert de projectbronnen.
- Na de voorproef, ook bij fouten, verwijdert Auth de proefidentiteiten, tijdelijke grants en sessies en controleert de afwezigheid. Jaap stopt de listener, verwijdert tijdelijke runtime-injecties, trekt proxytoegang in en controleert met de oude toegang dat de listener weg is. Houd de callback gereserveerd achter een gesloten ingang. Bij terugdraaien na registratie deactiveert Auth de client, sluit Image Creator sessies en schakelt Portal een eventuele link uit.
