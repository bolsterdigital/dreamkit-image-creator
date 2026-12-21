# Item 5 - beschermde productievoorproef, 21 december 2026

**Stand 16:46 UTC:** database en projectkopie geslaagd. Productieapp gestopt wegens een te strikte negatieve routeringscontrole in de probe. Database en herstelpunten blijven behouden. DNS voor `beeldmaker.dreamkit.eu` geeft autoritatief NXDOMAIN; Portal staat op staging en staging-app en -db zijn gezond. Gebruik [DKI-36](../plans/done/dki-36-probe-traefik-503.md) voor de herstelwijziging.

## Bron en effectieve toepassing

- [Flagship-review PR #26](https://github.com/bolsterdigital/dreamkit-image-creator/pull/26#pullrequestreview-6443267784) en [CI 50828106166](https://github.com/bolsterdigital/dreamkit-image-creator/actions/runs/50828106166): head `bbd5a45b5eff3a82984cc088cc6cbf7fa55bc3ad`, beide jobs groen. Staging en productiebron waren gelijk aan beoordeelde code. [DKP-57 en DKI-35](../reference/production-app.md#portal-dkp-57--dki-35) verwerkt.
- Apart Coolify-app `dreamkit-image-creator`, UUID `kmoc0lpcccgxdyyzsgth7hb3`, gepind op die SHA. Bestaande read-only deploy key `173313639`/Coolify `qbawgdeeyiv8dawj9ubj7qjq` teruggelezen bij beide resources (BA-173). Raw aan, auto-deploy/previews/vooraf ingesteld netwerk uit, Include Source Commit aan, domeinen leeg. Coolify 4.7.13 haalde het commit-object op, maar kon vanuit de ondiepe gedeeltelijke clone de Compose niet lezen. De productieapp gebruikt nu volledige clone, submodules en LFS uit (deze repo gebruikt ze niet), zodat `loadComposeFile()` slaagde. De gelezen Raw Compose was exact de gegenereerde beschermde definitie, op terminal-newline na.
- De normale parser van Coolify levert daarnaast een niet-Raw definitie die alle envs bij beide services zet. Die definitie is uitsluitend read-only beoordeeld en niet toegepast. De werkelijk gebruikte Raw-parser (`oldRawParser`) produceerde de gereviewde definitie plus drie managementlabels. Het gerenderde JSON was na weglaten van die drie labels byte-inhoudelijk gelijk aan de gereviewde definitie. Geen buildargs, hostpoorten of extra netwerken. Op de host is de gereviewde git-archive uitgepakt naar de werkmap van de eigen resource `/data/coolify/applications/kmoc0lpcccgxdyyzsgth7hb3`; de 0600 `.env` en `docker-compose.yaml` staan daar. Dezelfde Compose-projectnaam is gebruikt voor build en run. De bron was exact de gepinde SHA; reguliere Coolify-deploy volgt pas na goedkeuring van de herstelstap. Bij een volgende deploy laadt Coolify Raw opnieuw van git. Controleer dat de effectieve vrijgavedefinitie dus niet terugvalt op de bron in de vrijgavestap.
- Gescheiden database-item `Dreamkit-Infra/Dreamkit Image Creator productie - Postgres`, 1Password-ID `23vcnutjppqwu75jv3gonbkgnu`. OIDC-client-ID teruggelezen uit kluis, alle vijf Coolify runtimewaarden en previewkopieën met kluis/verwachting vergeleken, Build time uit. Eigen productie-htpasswd 0600 root:root, één bcrypt-beheeraccount. Beheertoegang staat 0600 op de Mac in `~/.local/state/dki-5-production/beheer.toegang`. Briefing DINF-18 registreert de nieuwe credentials en consumer.
- App-image `sha256:733085a2f8a75d81718bfd89012facb17a6ada72a907df1454d14af4ee225767`, 347 MB in Docker image ls (image inspect Size 93.654.819 bytes). Image-config/history gecheckt op afwezigheid van de drie runtimegeheimen. App (user node) en db (user postgres) read-only en healthy bij start, appnetwerken exact `kmoc0lpcccgxdyyzsgth7hb3` en `kmoc0lpcccgxdyyzsgth7hb3_db`, database alleen intern DB-netwerk, volume `kmoc0lpcccgxdyyzsgth7hb3_image-creator-production-db` onder `/var/lib/postgresql/data`. Alleen productieapp en proxy op proxynetwerk. Runtime-envs corresponderen met Compose en de drie rollen zijn gescheiden; bootstrap- en eigenaarswachtwoord ontbreken in app. OIDC ontbreekt in db. Proxy accesslogs/tracing uit. Interne health gaf `{"ok":true,"version":"bbd5a45b5eff3a82984cc088cc6cbf7fa55bc3ad"}`.

## Capaciteit (BA-164 / DKI-34)

Wachtte eerst op een Samen-deployment en een actieve Tafelmonitor-builder. Om 16:42:13 UTC waren alle drie Tafelmonitor-builders healthy en CPU 0–2,76%, Coolify had geen lopende deploy. Daarna productiebuild uitgevoerd, elke circa drie seconden met `df -B1 /` en `free -b` gemeten. Geen 80%-overschrijding, staging beide healthy.

| UTC                              | Schijf gebruikt (bytes) |   Vrij (bytes) | Gebruik | RAM beschikbaar | Swap gebruikt |
| -------------------------------- | ----------------------: | -------------: | ------: | --------------: | ------------: |
| 16:33:37 eerste preflight        |          26.093.424.640 | 12.182.028.288 |     69% |       1.720 MiB |     1.085 MiB |
| 16:42:20 vlak vóór build         |          26.519.719.936 | 11.755.732.992 |     70% |   1.830.514.688 | 1.174.224.896 |
| Build en DB-start extremen       |          26.848.632.832 | 11.426.820.096 |     71% |   1.571.098.624 | 1.229.406.208 |
| 16:42:57 db healthy              |          26.783.072.256 | 11.492.380.672 |     70% |   1.571.098.624 | 1.221.419.008 |
| 16:45:26 app + db healthy        |          26.955.825.152 | 11.319.627.776 |     71% |       1.498 MiB |     1.170 MiB |
| 16:46:20 app gestopt, db healthy |          26.993.840.128 | 11.281.612.800 |     71% |   1.654.063.104 | 1.228.742.656 |

Schijf totaal 39.964.635.136 bytes. Piek tijdens build circa 329 MB boven start; na runtime netto circa 436 MB boven start. Beide app-images 347 MB in Docker image ls, gedeelde Postgres 16.15-alpine 420 MB reeds aanwezig. Staging-image behouden. Eerste productie-image behouden voor rollback. Er is nog geen eerdere productieversie. Na stop 34 containers (33 draaiend), 15 volumes (voorheen 14), 49 images, 97 buildcache-items (3,232 GB). Productiedatabase 8.092.695 bytes. Ruimte onder de 80%-grens ongeveer 4 GB in de gemeten eindstand. Herhaal vóór volgende build en tijdens eerste back-up. Tweede fase van DKI-34 blijft open tot die meting. Boxbackup cron 08:00 UTC volgende keer 22 december. Laat de productie-db draaien voor opname.

## Database en terugweg

16:42–16:45 UTC: lege DB eerst gestart, bootstrap in één transactie geslaagd, 001/002 gemigreerd vanuit dezelfde image in intern netwerk. Beperkte runtime: vijf rolkenmerken false, CONNECT alleen image_creator, geen schema CREATE/temp/revision UPDATE/font DELETE/ledger UPDATE, vijf tabellen SELECT/INSERT maar geen volledige UPDATE/DELETE/TRUNCATE. Uitsluitend UPDATE op `brand_profile_drafts.content/updated_at/updated_by/version` en `brand_profiles.archived_at`. Lege pre-copydump 17.456 bytes, stagingdump 15.016 bytes, hersteld in afzonderlijke tijdelijke Postgres zonder extern netwerk met SELECT-only bronrol. Bron telde dreamkit 1 profiel, pilot-atelier 2, pilot-collectie 1. Kopie en runtime `--verify` manifest gelijk:

| Tabel                   | Aantal | SHA-256                                                            |
| ----------------------- | -----: | ------------------------------------------------------------------ |
| brand_profiles          |      1 | `9ec40370eb03fd356045e3994a173c48d68e68ce38b8964c70d972bd7349d6b1` |
| brand_fonts             |      0 | `e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855` |
| brand_logos             |      0 | `e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855` |
| brand_profile_drafts    |      1 | `2dfae7e7c2933d5540a82ddd6b60012e8ecea28c6070034fadcc616303ab4bf1` |
| brand_profile_revisions |      1 | `96f174c138dc2ef6c00318f7b3e4beacf57740aab4291bdfb0d602f87a881f0e` |

Alleen dreamkit in productie. Tijdelijke bron-, kopiecontainer en bronnetwerk verwijderd. Productiedump vóór vrijgave 18.026 bytes. Drie 0600 root-eigen dumps en manifesten in `/root/dki-5-production/`, tot geslaagde off-host backup/restore en acceptatie. Daarna de tijdelijke dumps gericht opruimen en lezen dat ze weg zijn. `PG_MAJOR=16`, `POSTGRES_USER=image_creator_bootstrap` met LOGIN/SUPERUSER via socket. Owner/runtime LOGIN zonder superuser. Herhaal bootstrap of eerste kopie niet tegen deze gevulde database.

## Eerste anonieme buitenproef en stop

16:45 UTC, met hostnaam/SNI `beeldmaker.dreamkit.eu` en expliciet IP 178.105.3.131, uitsluitend anoniem met voorlopige TLS-uitzondering: alle elf gereviewde routes gaven 401 en exact `Basic realm="Dreamkit productievoorproef"` (root, health, callback, project, beheer, JSON, beide data-enveloppen, POST, logo, font). HTTP health gaf generieke 404. De gereviewde `refusedRouting` weigerde daarna het 503-antwoord op HTTPS `Host: probe.invalid` omdat de body de tekst `no available server\n` bevatte. Geen Basic-wachtwoord gelezen/verstuurd. Productieapp meteen gestopt via hetzelfde Compose-project, db blijft healthy. De exacte status/body van de proxy op de vier negatieve routes is herhaald met productieapp gestopt (16:46 UTC):

| Route / protocol                             | Waarneming op elk van health, callback, project, beheer                           |
| -------------------------------------------- | --------------------------------------------------------------------------------- |
| HTTPS probe.invalid / kale IP als Host       | 503 `no available server\n`. Geen Cache-Control, X-Robots-Tag of WWW-Authenticate |
| HTTP bedoelde host / probe.invalid / kale IP | 404 `404 page not found\n`; dezelfde afwezigheid van appheaders                   |
| HTTPS bedoelde host, app gestopt             | 503 `no available server\n`                                                       |

Beide autoritatieve servers NXDOMAIN voor A/AAAA/CNAME; staging HTTPS 401, app en DB healthy. Geen DNS-verzoek aan Infra gedaan. De proxytekst is een generieke weigering, maar de exacte probe wijst die af. Herstelvoorstel DKI-36 accepteert alleen de feitelijk gemeten 503-tekst binnen de bestaande negatieve-routeringscontrole. Controleer de tegenproeven en laat de SHA onafhankelijk beoordelen. Geen wijziging aan gedeelde proxy of toegangsgrens. Hervat daarna met bestaande database, controleer eerst versie/cache/ruimte en effectieve Raw Compose, voer de volledige anonieme probe uit vóór DNS. Echte TLS en login pas na publicatie.

## Controle na PR #27

[Review](https://github.com/bolsterdigital/dreamkit-image-creator/pull/27#pullrequestreview-6444971904) en [CI](https://github.com/bolsterdigital/dreamkit-image-creator/actions/runs/50850883333) van probe `148e86da5acf4d2845b75b4b92c848e8870ac837`, gemerged op `670bff8`. Met gestopte app kwamen alle twintig negatieve antwoorden overeen met de meting van 16:46 UTC. De nieuwe probe accepteerde ze. De acht afwijkende HTTPS-aanvragen gaven exact 503 en `no available server\n`, alle twaalf HTTP-aanvragen de generieke 404. Geen van de drie appheaders aanwezig. De controles op de bedoelde HTTPS-host met draaiende app moeten nog worden herhaald.

De productiecontainer was gestopt met exitcode 0 en verwees naar de hierboven geregistreerde image en `APP_GIT_SHA=bbd5a45b5eff3a82984cc088cc6cbf7fa55bc3ad`. DB healthy. Tussen runtime en probe verschillen alleen documentatie, beheerprobe en test. De Docker-bouwfase kopieert de werkboom. De Vite-app importeert de beheerprobe niet en de runtime kopieert alleen seed, migrate en copy-project uit scripts. Alle 97 vergeleken bron- en configuratiebestanden op de host kwamen overeen. De effectieve Compose was na weglaten van `coolify.applicationUuid`, `coolify.managed` en `coolify.type` per service gelijk aan de beschermde definitie. Hergebruik de bestaande image en geef de **runtime-SHA** mee aan de nieuwe probe.

## Nog open

- Hernieuwde beschermde probe en bewijs voor DNS-publicatie, daarna volledige TLS-probe.
- A/B/C, intrekkingen, Portal-kandidaatregister, echte PNG en mails, Plausible-ontvangst op site 27, eerste off-host backup en herstel, DINF-13 en daadwerkelijke meldingsproeven. Jaaps akkoord, vrijgaveprobe, Portal-activering en monitor pas daarna.
