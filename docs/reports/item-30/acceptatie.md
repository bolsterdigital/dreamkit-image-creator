# Item 30 - acceptatiebewijs

21 december 2026. Uitvoerbewijs voor de onafhankelijke flagship-review. De browserproeven gebruiken de gebouwde Node-app in de lokale testomgeving met synthetische Dreamkit ID, proefprojecten en gescheiden databaseverbindingen. Staging en productie kregen geen uitrol.

## Trackercontract en gegevensgrens

DINF-12 is nog open. De live JavaScript-tracker op `https://analytics.dreamkit.eu/js/script.manual.js` is alleen gelezen. Hij stuurt naar `/api/event` en vult ook `document.referrer` en engagementevents in. Daarom gebruikt de app de [rechtstreekse Events API van Plausible](https://plausible.io/docs/events-api) vanuit de browser, zonder tracker-script. De vaste site, pagina en eventnaam zijn als aanvulling op DINF-12 gepubliceerd (`_meta` `99b7b5bc`). De definitieve site-inrichting en ontvangstcontrole volgen bij item 5.

De browserbenadering voorkomt dat de app zelf IP-adressen doorstuurt of een sleutel voor de Stats API nodig heeft. Plausible ontvangt wel de normale netwerk- en browserheaders, waaronder het IP-adres van de verbinding en de user-agent; die horen bij de gekozen gebruiksmeting. De app verstuurt geen interne identiteit, projectadres, sessiecookie, referrer of inhoud.

`IMAGE_CREATOR_ANALYTICS=1` is vereist, net als de server-origin en de werkelijke browser-origin `https://beeldmaker.dreamkit.eu`. Alleen de geautoriseerde editorroute geeft callbacks door aan de editor. Het eerste exporteerbare canvas per gemounte editor geeft één pageview; een gewijzigde tekst, foto, crop of huisstijl geeft geen nieuwe pageview. De browserdownloadcallback loopt na een geldige PNG-encoderuitkomst en de aanroep van de downloadlink. Een website kan niet vaststellen of de gebruiker daarna werkelijk een bestand op schijf bewaart. CMS-save gebruikt een afzonderlijke callback. Geen retries en geen wachttijd in het editor- of downloadpad.

De bestaande CSP blokkeerde de eerste proefaanvragen. In de gegenereerde CSP krijgen alleen bevoegde productieprojectdocumenten met geactiveerde meting een `connect-src 'self' https://analytics.dreamkit.eu/api/event`. Dit geldt ook voor een geladen beheerpagina waarvan de gebruiker via clientnavigatie naar de editor gaat. De payload wordt in die beheerpagina niet aangeroepen. Alle andere document- en assetpolicies behouden hun bestaande bronnen. `credentials: 'omit'`, `referrerPolicy: 'no-referrer'`, `redirect: 'error'`, een eenvoudige CORS-POST en `keepalive` houden de aanvraag los van de editor en zijn sessie.

## Browserproef

De afzonderlijke Chromium-run gebruikt lokale HTTPS-servers voor zowel de productie-origin als het echte hostadres van de ontvanger. Chromium resolveert beide namen naar de testpoort met alle overige externe namen geblokkeerd. De ontvanger leest methode, volledig adres, body en alle werkelijk ontvangen headers terug. Hij kan ook de verbinding verbreken. De localhostproef gebruikt dezelfde ontvanger bij de standaard uitgeschakelde meting. In de gesimuleerde ontvanger staan uitsluitend synthetische gegevens.

De opname van de eerste productiepageview toont letterlijk deze aanvraag. De tweede toegestane body heeft uitsluitend `name: "PNG Download"` als verschil.

```http
POST /api/event
Host: analytics.dreamkit.eu
Content-Type: text/plain
Origin: https://beeldmaker.dreamkit.eu

{"name":"pageview","domain":"beeldmaker.dreamkit.eu","url":"https://beeldmaker.dreamkit.eu/editor"}
```

De browser stuurde ook de reguliere `User-Agent`, `Sec-CH-UA`, `Sec-Fetch-*`, `Accept*`, `Connection` en `Content-Length` headers. `Referer`, `Cookie` en `Authorization` ontbraken bij alle aanvragen, ook met een synthetische cookie op de analytics-origin. De proeven vergelijken het volledige adres en alle JSON-velden, inclusief de vaste waarde van `Origin`. De echte pagina bevatte een projectpad, query, fragment en een synthetische beheerreferrer. De verschillende PNG's ontstonden uit een gewijzigde titel, een eigen synthetische foto en alt-tekst.

| Productieproef                                                                                                                              | Ontvangen gebeurtenissen                                                    | Uitkomst                                          |
| ------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- | ------------------------------------------------- |
| Root, ongeldige callback, beheer, ongeldige tekst en mislukte encoder, twee geldige PNG's (tekst en foto), reload, logout, geweigerde grant | `pageview`, `PNG Download`, `PNG Download`, `pageview`                      | Geslaagd, beide downloads hebben de PNG-signatuur |
| Geldige editor via productie-origin, gelijktijdige alternatieve browser-origin met synthetische sessie en runtimevlag aan                   | `pageview` uitsluitend via productie-origin                                 | Geslaagd, alternatieve PNG gedownload             |
| Clientnavigatie beheer → editor → beheer                                                                                                    | `pageview`                                                                  | Geslaagd, dezelfde HTML-documentcontext           |
| Geen profielen en vervolgens onbereikbare fonts                                                                                             | Geen                                                                        | Geslaagd, download uitgeschakeld                  |
| CMS weigert eerst en slaat daarna op, gevolgd door lokale PNG                                                                               | `pageview`, `PNG Download`                                                  | Geslaagd, CMS-uitkomst blijft zichtbaar           |
| Ontvanger breekt iedere verbinding af, voor en na reload                                                                                    | `pageview`, `PNG Download`, `pageview`, `PNG Download` (pogingen ontvangen) | Geslaagd, twee geldige PNG's                      |

`E2E_DB_RUNTIME=1 E2E_ANALYTICS=1 npx playwright test analytics` gaf 6 geslaagde proeven en 1 bewust overgeslagen stagingproef. De standaardrun `E2E_DB_RUNTIME=1 npx playwright test` bevat die stagingproef en de bestaande browserproeven. De CI voert beide runs en de externe pakketproef uit. De [productie-instructies](../../reference/production-app.md) laten de meting uit tot Infra de site, route en het eventdoel bevestigt.
