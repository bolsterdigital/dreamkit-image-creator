# Beeldmaker op staging

Draaiboek voor de besloten stagingversie van DKI-3. De app staat in [Compose](../../deploy/staging/compose.yaml) en vervangt de tijdelijke listener uit de [afgeronde hostproef](staging-host.md). Origin, callback, client en projecten volgen het [routecontract](staging-auth-routes.md). Pas alleen een SHA toe die onafhankelijk door het flagship is goedgekeurd.

## 1. Hoe de toegang werkt

- **Sessie.** De app gebruikt Authorization Code met S256 en Basic bij Dreamkit ID. Tokens blijven in het geheugen van de server. De browser krijgt alleen willekeurige kenmerken in `__Host-`-cookies. Een sessie duurt hooguit een uur. Een herstart of stop beëindigt alle sessies.
- **Project.** Elke aanvraag met een projectsleutel leest de eigen toekenningen van de gebruiker opnieuw (`src/hooks.server.ts`, `src/lib/server/access.ts`). Organisatie, ZITADEL-project, rol en actieve status moeten uit één toekenning komen. Een route krijgt projectgegevens alleen via `requireProject`.
- **Weigering.** Geen toekenning of een onbekende sleutel geeft 403. Een storing of onvolledig antwoord geeft 503 met **Probeer opnieuw**. Zonder sessie gaat een pagina naar Dreamkit ID en krijgt een andere aanvraag 401. Geen van deze antwoorden bevat projectgegevens.
- **Logregels.** De app logt bij een fout een korte reden met `[auth]`, zonder tokens, codes of geheimen. `unexpected audience` noemt de publieke ID's uit het token. Vergelijk die bij de eerste aanmelding met het routecontract.

## 2. Voorbereiden

1. Controleer dat de host nog leeg is: geen RRset voor `beeldmaker-staging`, geen router met deze hostnaam en de app `dreamkit-image-creator-staging` gestopt.
2. Maak `/data/coolify/proxy/image-creator-staging.htpasswd`, root-eigen met modus `0600`, met een bcrypt-account per deelnemer. Houd wachtwoorden buiten argumenten, historie en uitvoer. Het patroon staat in [§ 2 van het hostdraaiboek](staging-host.md#2-beveilig-de-route-vóór-dns).
3. Zet in Coolify de goedgekeurde SHA. Houd Raw Compose aan en automatische deployments, previews en het vooraf ingestelde netwerk uit. Vergelijk de opgeslagen Compose met de goedgekeurde versie.
4. Zet `IMAGE_CREATOR_OIDC_CLIENT_SECRET` uit de kluis als runtimevariabele, met Build time uit. Vergelijk de `client id` in de kluis met de waarde in Compose. De overige instellingen staan in Compose.

## 3. Starten en controleren

1. Start de app vóór DNS. Coolify bouwt het image, maakt het netwerk met de app-UUID en sluit de proxy aan. Controleer dat alleen de app en `coolify-proxy` erop zitten en dat de container geen hostpoort heeft.
2. Controleer op `178.105.3.131` met de juiste hostnaam dat `/`, `/health`, `/auth/callback` en beide projectroutes zonder toegang `401` met Basic-challenge geven. HTTP, het kale IP en andere hostnamen mogen de app niet bereiken.
3. Publiceer één A-record naar `178.105.3.131` met TTL 3600. De eerste certificaataanvraag loopt vóór DNS en mislukt. Herstart daarna alleen deze container en controleer keten en hostnaam.
4. Draai per deelnemer de probe met de goedgekeurde SHA. De toegang komt van stdin of uit een verborgen prompt.

```bash
node scripts/staging.ts <goedgekeurde sha>
```

De probe controleert per IP eerst de weigering zonder toegang op alle vijf paden. Met toegang moet `/health` exact deze SHA noemen, `/` `200` geven, de kale callback `400`, en beide projectroutes moeten naar Dreamkit ID gaan met de juiste client en callback. Exitcode 1 betekent stoppen en herstellen volgens § 5.

## 4. Gezamenlijke proef

Vraag Auth om de proefaccounts zodra de probe slaagt. Portal heeft geen eigen staging. De link staat sinds DKP-48 in de [werkruimte op productie](https://portal.dreamkit.eu/), alleen voor wie de exacte rol heeft. De synthetische issuer dekt dezelfde gevallen in `tests/access.test.ts` en `e2e/access.spec.ts`. Meet op staging alleen wat die niet kan bewijzen. Auth heeft intrekking en verval al gemeten.

| Proef                                                        | Verwacht                                                                                           |
| ------------------------------------------------------------ | -------------------------------------------------------------------------------------------------- |
| A opent vanuit Portal `pilot-atelier`, zonder website en CMS | Aanmelding via de geregistreerde callback, huisstijl Proefatelier en een PNG. Noteer de audiences. |
| B opent `pilot-collectie`                                    | Huisstijl Proefcollectie. Het adres van A geeft 403, en andersom.                                  |
| C zonder beeldmakerrol                                       | Geen link in Portal en geen projectinhoud bij rechtstreeks bezoek.                                 |
| Afmelden                                                     | Terug op `/`. Een volgend bezoek vraagt opnieuw om aanmelding.                                     |

Leg per proef SHA, tijd en uitkomst vast in de PR, zonder persoonsgegevens, tokens of cookies.

## 5. Stoppen en terugdraaien

1. Portal schakelt de beeldmakerlink uit door `IMAGE_CREATOR_CONFIG_PATH` weg te halen, zie het [Portal-contract](https://github.com/bolsterdigital/Dreamkit-Dashboard/blob/main/docs/reference/image-creator.md). De opstartlog toont dan `Beeldmaker: (off)`.
2. Stop de Coolify-app. Dat sluit de ingang en beëindigt alle sessies. Controleer `503` op de projectroutes, ook met de oude toegang.
3. Auth deactiveert de stagingclient als de proef stopt of het geheim mogelijk gelekt is. Verwijder dan ook de runtimevariabele.
4. Verwijder na de proef het wachtwoordbestand en het A-record. Coolify ruimt het netwerk op. Wijzig de gedeelde certificaatopslag niet.

Eén toegang intrekken kan zonder stop: Auth trekt de toekenning in en de eerstvolgende aanvraag wordt geweigerd. Een al gedownloade PNG valt daarbuiten.
