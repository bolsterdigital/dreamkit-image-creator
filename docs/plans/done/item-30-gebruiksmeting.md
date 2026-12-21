# Item 30 · Geaggregeerde gebruiksmeting

Status: afgerond na [onafhankelijke review](https://github.com/bolsterdigital/dreamkit-image-creator/pull/23#pullrequestreview-6440187231) en merge op `8f4d132`, 2026-12-21. Tier `flagship-review`. [Productiedraaiboek](../../reference/production-app.md). Onderdeel van item 5.

## Scope

Integreer de bestaande zelfgehoste Plausible-dienst op `analytics.dreamkit.eu`, in overleg met Dreamkit Infra. Meet uitsluitend een generieke redactiepagina en geslaagde PNG-download (een vaste gebeurtenisnaam, één keer per geslaagde download). Gebruik het productieadres als site; zet meting in staging en test standaard uit. Verstuur geen projectpad, query, referrer met projectgegevens, URL van auth/callback, persoonsgegevens, tekst, foto, font of logo. Geen Stats API-sleutel in de browser. Een geblokkeerde of onbereikbare analyticsdienst mag de editor/PNG niet hinderen. Controleer de werkelijk verzonden payloads in een browserproef, ook na opnieuw laden, mislukte export, afmelden en een CMS-export. Gebruik synthetische gegevens.

## Acceptatie

- [x] Browserproef toont alleen de vaste toegestane meting na succesvolle render/download; staging, auth- en beheerroutes en foutpaden geven geen events. Geen herleidbare project- of accountgegevens in zakelijke payload, URL of referrer. Asset en download blijven functioneren zonder analytics.
- [x] `npm run verify` groen en onafhankelijke flagship-review. [Acceptatiebewijs](../../reports/item-30/acceptatie.md).

Open bij item 5 na productie-inrichting: Infra bevestigt de ontvangst op de bedoelde site.
