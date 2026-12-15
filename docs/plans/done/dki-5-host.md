# DKI-5 Besloten host inrichten [flagship-review]

Werk vanuit het [routecontract](../../reference/staging-auth-routes.md). DKA-87 heeft de listenerrespons uit het [probedraaiboek](https://github.com/bolsterdigital/dreamkit-image-creator/blob/ad8987d3082b572281a6c392f8ac8409ef5ed386/docs/reference/staging-probe.md) bevestigd. De [hostconfiguratie en toepassing](../../reference/staging-host.md) volgen dat contract. Auth levert de tijdelijke listener in eigen beheer met onafhankelijke flagship-review. Houd registratie uitgeschakeld.

1. Inventariseer bestaande toegang en sleutelgebruik met de skill sleutels. Leg de bestaande zone, proxyconfiguratie en herstelstappen vast zonder waarden van credentials.
2. Lever de configuratie voor de aparte Coolify-app met interne poort, afscherming over de hele origin, tijdelijke deelnemerstoegang, DNS en TLS ter onafhankelijke flagship-review. Beperk logging zodat callbackparameters en credentials buiten de logs blijven. Laat de reviewer de exacte SHA vastleggen vóór toepassing.
3. Pas na akkoord toe met de beheerder. Activeer eerst de afscherming, daarna de DNS-route en TLS. Controleer met het draaiboek alle adressen en deelnemers. Geef bewijs door aan Auth en controleer de opruiming na de proef. Geen publieke vrijgave.

**Stand 15 december 2026.** Stap 1 en 2 zijn klaar. Van stap 3 zijn toepassing en metingen geslaagd, zie het [proefverslag](../../reference/staging-host.md#5-uitgevoerde-proef-op-15-december-2026). De host is [opgeruimd](../../reference/staging-host.md#6-opruiming-op-15-december-2026).
