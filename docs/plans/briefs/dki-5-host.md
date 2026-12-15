# DKI-5 Besloten host inrichten [flagship-review]

Werk vanuit het [routecontract](../../reference/staging-auth-routes.md). Stem vóór bouw met DKA-87 de listenerrespons uit het [draaiboek](../../reference/staging-probe.md) af. Auth levert de tijdelijke listener in eigen beheer met onafhankelijke flagship-review. Houd registratie uitgeschakeld.

1. Inventariseer bestaande toegang en sleutelgebruik met de skill sleutels. Leg de bestaande zone, proxyconfiguratie en herstelstappen vast zonder waarden van credentials.
2. Lever de configuratie voor de aparte Coolify-app met interne poort, afscherming over de hele origin, tijdelijke deelnemerstoegang, DNS en TLS ter onafhankelijke flagship-review. Beperk logging zodat callbackparameters en credentials buiten de logs blijven. Laat de reviewer de exacte SHA vastleggen vóór toepassing.
3. Pas na akkoord toe met de beheerder. Activeer eerst de afscherming, daarna de DNS-route en TLS. Controleer met het draaiboek alle adressen en deelnemers. Geef bewijs door aan Auth en controleer de opruiming na de proef. Geen publieke vrijgave.
