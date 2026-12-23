# Item 5 - beschermde productievoorproef, 21 december 2026

**Actualisatie 23 december.** Beide eerste off-host back-ups en het geïsoleerde herstel zijn [bewezen](#eerste-geplande-back-ups-en-herstel-dki-34). De capaciteit tijdens de back-uprun zelf is nog niet bemonsterd.

**Stand 21 december, 19:49 UTC.** De beschermde productieapp en database zijn gezond. DINF-19 is geleverd en de [volledige beschermde TLS-probe](#dns-en-volledige-beschermde-tls-probe) is geslaagd. Staging is gezond en beschermd. De gezamenlijke login-, intrekkings-, Portal-, download-, gebruiksmeting- en backupacceptatie en vrijgave staan nog open.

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

## Hervatting en tweede anonieme buitenproef

21 december 2026, 18:11–18:15 UTC. [PR #26](https://github.com/bolsterdigital/dreamkit-image-creator/pull/26) op `bbd5a45b5eff3a82984cc088cc6cbf7fa55bc3ad` en [PR #27](https://github.com/bolsterdigital/dreamkit-image-creator/pull/27) op `148e86da5acf4d2845b75b4b92c848e8870ac837` zijn gemerged met precies die beoordeelde heads. CI [50828106166](https://github.com/bolsterdigital/dreamkit-image-creator/actions/runs/50828106166) en [50850883333](https://github.com/bolsterdigital/dreamkit-image-creator/actions/runs/50850883333) beide geslaagd op de betreffende SHA, beide jobs groen. De verschillen sinds de runtime zitten in documentatie, beheerprobe en test. De probe op de Mac komt exact overeen met de beoordeelde probe. De actuele hostbestanden (100 bron-, asset- en configuratiebestanden uit de goedgekeurde runtime) zijn met hun SHA-256 uit het git-archive vergeleken.

Vóór start zijn de opgeslagen Coolify Raw Compose (via read-only teruglezing op de host) en de gerenderde effectieve Compose opnieuw vergeleken met de goedgekeurde beschermde definitie. De drie Coolify-managementlabels zijn de enige toevoegingen. Pinned SHA, Raw, Include Source Commit aan, auto-deploy/previews/vooraf ingesteld netwerk uit, fqdn leeg. De vijf eigen runtimevariabelen en beide sets previewkopieën zijn op werkelijke waarden en flags vergeleken met de eerder gevalideerde runtime-env; uitsluitend automatisch gegenereerd `SOURCE_COMMIT` heeft buildtime aan met lege opgeslagen waarde en de exacte runtime-SHA in effectieve `.env`. De gestopte app en draaiende db hadden precies de bedoelde containeromgevingen inclusief image-defaults. Geen buildargs, hostpoorten of runtimegeheimen in imageconfig/history. De eigen htpasswd is root:root 0600 met één bcrypt-beheeraccount, proxylogging en tracing uit, en geen concurrerende productierouter. App-image `sha256:733085a2f8a75d81718bfd89012facb17a6ada72a907df1454d14af4ee225767` en staging-image `sha256:0f841f8982bd0b91ef203cb547009756c542d8f25ef738ae0270c99b7980b04c` aanwezig. Netwerken en benoemd DB-volume kwamen overeen. Postgres 16, bootstrap LOGIN/SUPERUSER, migrator en runtime LOGIN zonder superuser. De exacte beperkte runtimeprivileges, beide migraties en read-only runtime-manifest komen overeen met het kopiebewijs. Alle drie dumps en beide manifesten nog 0600 aanwezig.

Coolify had geen actieve deployment. De twee resterende Tafelmonitor-builders gebruikten 3,89% en 0% CPU en 81,16 en 47,4 MiB RAM. De host heeft schijfmarge, beide app-images en Postgres behouden. Docker System DF meldde om 18:11 UTC 0 B buildcache (tegen 3,232 GB bij de vorige meting). Alleen bestaande productieapp `f5d55fda652aee6aee712a089292146dca076aa740b944687d42dbe826a7c1d7` gestart via `docker start`; geen build, hercreatie, migratie of kopie. De bestaande DB `734d49773a1dc05820bafffeecbbe57eae63b3a5be83590947a25bb63448e27f` bleef healthy.

| UTC                        | Schijf gebruikt (bytes) |   Vrij (bytes) | Gebruik | RAM beschikbaar (bytes) | Swap gebruikt (bytes) |
| -------------------------- | ----------------------: | -------------: | ------: | ----------------------: | --------------------: |
| 18:11:56                   |          23.455.854.592 | 14.819.598.336 |     62% |           1.835.610.112 |         1.201.876.992 |
| 18:14:49 vóór start        |          23.455.768.576 | 14.819.684.352 |     62% |           1.852.104.704 |         1.186.934.784 |
| 18:15:22 app en db healthy |          23.455.805.440 | 14.819.647.488 |     62% |           1.815.543.808 |         1.187.184.640 |
| 18:15:25 na buitenproef    |          23.455.809.536 | 14.819.643.392 |     62% |           1.837.608.960 |         1.187.184.640 |

Interne health gaf exact `{"ok":true,"version":"bbd5a45b5eff3a82984cc088cc6cbf7fa55bc3ad"}`. App en db van productie en staging healthy. De proxy + productieapp zijn de enige leden van het externe netwerk, app + db de enige leden van het interne netwerk.

Om 18:15:22–25 UTC is op de beheer-Mac de bestaande wrapper `.scratch/item-5-pre-dns.ts` gecontroleerd en gedraaid met direct IP `178.105.3.131` en SNI `beeldmaker.dreamkit.eu`, met uitsluitend anonieme TLS-uitzondering. Alle elf bedoelde HTTPS-verzoeken (health, root, callback, project, beheer, JSON, twee data-enveloppen, POST, logo, font) gaven HTTP 401 en exact `Basic realm="Dreamkit productievoorproef"`. Alle twintig negatieve controles van de beoordeelde probe slaagden, met acht HTTPS 503 en twaalf HTTP 404. De probe verifieert de status, exacte generieke proxytekst en afwezigheid van appheaders. De wrapper eindigde succesvol bij de vraag om toegang en weigerde credentials te sturen. Beide deSEC-nameservers gaven om 18:15:50 UTC nog NXDOMAIN voor A/AAAA/CNAME; staging HTTPS 401 met geldige TLS. Coolify rapporteerde direct na start `running:starting` bij de bevestigde interne health, staging `running:healthy` op `a05f171fa88ecf2d194f42210138e6722dde97cc`. De volgende Coolify-readback bevestigde productie `running:healthy` op de goedgekeurde runtime-SHA.

DINF-19 vraagt uitsluitend de beschermde productie-DNS-publicatie op basis van dit bewijs. Herhaal na levering de volledige beschermde probe met geldig certificaat en de verborgen toegang. De runtime-SHA blijft `bbd5a45b5eff3a82984cc088cc6cbf7fa55bc3ad`, de probe-SHA `148e86da5acf4d2845b75b4b92c848e8870ac837`. De productieapp blijft beschermd, DB blijft draaien voor de nachtelijke backup. De back-upnameting voor BA-164/DKI-34 volgt na BA-174.

## DNS en volledige beschermde TLS-probe

21 december 2026, 19:45–19:47 UTC. [DINF-19 is geleverd](https://github.com/CIIICnl/_meta/blob/main/briefings/evidence/2026-12/dreamkit-infra--from--dreamkit-image-creator--2026-12-21--3.md). Beide autoritatieve nameservers en publieke resolvers 1.1.1.1 en 8.8.8.8 gaven exact één A-record 178.105.3.131, TTL autoritatief 3600, NOERROR zonder AAAA of CNAME. Staging gaf 401 met geldige TLS. Productie gaf aanvankelijk `TRAEFIK DEFAULT CERT`, curl exit 60. De proxylog vermeldde vóór DNS-publicatie NXDOMAIN en daarna tijdelijk een ACME-limiet (laatste retry-after 19:29:25/36 UTC). De volledige anonieme IP/SNI-proef slaagde opnieuw (11 exacte challenges, 20 generieke negatieve routes); geen credentials verzonden tijdens de ongeldige TLS-stand. Om 19:46:50 UTC gaf productie HTTP 401 met geldige TLS. Het certificaat heeft CN en SAN `beeldmaker.dreamkit.eu`, issuer Let's Encrypt YR1, geldig 21 december 2026 18:48:15 UTC tot 21 maart 2027 18:48:14 UTC. Geen router-, proxy-, host- of deploymentwijziging uitgevoerd om het certificaat te verkrijgen.

De gemergede [PR #26](https://github.com/bolsterdigital/dreamkit-image-creator/pull/26) en [PR #27](https://github.com/bolsterdigital/dreamkit-image-creator/pull/27) zijn respectievelijk op runtime `bbd5a45b5eff3a82984cc088cc6cbf7fa55bc3ad` en probe `148e86da5acf4d2845b75b4b92c848e8870ac837` teruggelezen (changes en verify beide groen, onafhankelijke reviews op de betreffende heads). De lokale `scripts/production.ts` was byte-identiek met de beoordeelde probe. De vorige read-only hostpreflight herhaald voor draaiende containers: 100 bronhashes, opgeslagen Raw Compose, effectieve Compose met uitsluitend de drie managementlabels, exacte runtime- en previewwaarden, pinned SHA, productie-htpasswd, netwerken en volume, staging, imageconfig en history, proxylogging/tracing, productiedatabaserechten en migraties, catalogusmanifesten en herstelpunten opnieuw bevestigd. Geen extra productierouter. App-image `sha256:733085a2f8a75d81718bfd89012facb17a6ada72a907df1454d14af4ee225767` en staging-image `sha256:0f841f8982bd0b91ef203cb547009756c542d8f25ef738ae0270c99b7980b04c` behouden. Coolify productie `running:healthy` op de runtime-SHA, staging `running:healthy` op `a05f171fa88ecf2d194f42210138e6722dde97cc`, geen actieve deployment. De twee builders gebruikten beide 0% CPU en 111,9 MiB en 45,34 MiB RAM. Docker meldde 807 MB buildcache; beide rollbackimages en de productie-DB blijven aanwezig.

| UTC               | Schijf gebruikt (bytes) |   Vrij (bytes) | Gebruik | RAM beschikbaar (bytes) | Swap gebruikt (bytes) |
| ----------------- | ----------------------: | -------------: | ------: | ----------------------: | --------------------: |
| 19:45:45          |          24.780.636.160 | 13.494.816.768 |     65% |           1.837.584.384 |         1.291.567.104 |
| 19:47:06 na probe |          24.780.709.888 | 13.494.743.040 |     65% |           1.853.583.360 |         1.275.314.176 |

Om 19:47:00–06 UTC draaide `node scripts/production.ts bbd5a45b5eff3a82984cc088cc6cbf7fa55bc3ad protected` met stdin uit het lokale 0600 beheerbestand. Exit 0. De probe valideerde eerst alle 11 Basic Auth-challenges en 20 negatieve routes met normale certificaatvalidatie, vóór de toegang werd gelezen en verzonden. Daarna bevestigde hij alle onderstaande routes op 178.105.3.131. Alle appheaders voldeden (`private, no-store`, `noindex, nofollow`, geen COOP of WWW-Authenticate achter de Basic Auth). De redirectwaarden zijn alleen in het proces beoordeeld, zonder state, nonce of code te loggen.

| Methode en pad                               | TLS | Status en getoetst contract                            |
| -------------------------------------------- | --- | ------------------------------------------------------ |
| GET /health                                  | OK  | 200, exacte runtimeversie                              |
| GET /                                        | OK  | 200                                                    |
| GET /auth/callback                           | OK  | 400, no-referrer                                       |
| GET /projects/dreamkit                       | OK  | 303, exacte OIDC-client, callback, Code/S256 en scopes |
| GET /projects/dreamkit/huisstijl             | OK  | 303, zelfde OIDC-contract                              |
| GET /projects/dreamkit (JSON)                | OK  | 401                                                    |
| GET /projects/dreamkit/__data.json           | OK  | 200, exacte signed-out/error-envelop                   |
| GET /projects/dreamkit/huisstijl/__data.json | OK  | 200, exacte signed-out/error-envelop                   |
| POST /projects/dreamkit/huisstijl/nieuw      | OK  | 401                                                    |
| GET /projects/dreamkit/logos/probe           | OK  | 401                                                    |
| GET /projects/dreamkit/fonts/probe           | OK  | 401                                                    |

### Notificaties en gebruiksmeting voor de gezamenlijke proef

- Eigen app: code en gelezen productieconfiguratie bevatten geen mail-/pushverzending of CMS-bestemming. Download gebeurt lokaal in de browser. Platform-login en mails worden door Auth verzorgd.
- Coolify read-only (19:49 UTC), productie-app behoort tot team 0. SMTP en Resend staan instancebreed uit. Team 0 heeft SMTP, Resend, Discord, Pushover, Slack, Telegram en webhook allemaal uit, en `use_instance_email_settings=false`. De gebeurtenisvlaggen voor deploysuccess en statuswijzigingen staan uit; deployfailures staan op alle zes kanalen aan, maar zonder actief kanaal. Geen Coolify-afleverproef van toepassing zolang deze stand geldt. De onafhankelijke backup-/disk- en uptime-meldingen blijven afzonderlijke vrijgavecriteria. Geen notificatie-instelling gewijzigd.
- Plausible: via de bestaande beheer-SSH naar `dreamkit-plausible` is site 27 in `plausible_events_db.events_v2` om 19:48:42 UTC gelezen: 0 events. De productie-runtimevlag is 0. Voor de gezamenlijke proef kan de beheerder dezelfde read-only query uitvoeren vóór en na exact de browseracties, zonder nieuwe API-key. `SELECT name, count(), min(timestamp), max(timestamp), countIf(pathname != '/editor') AS unexpected_path FROM plausible_events_db.events_v2 WHERE site_id=27 GROUP BY name ORDER BY name`. Vergelijk met de browserpayload en ontvangststatus, reken alleen de proefperiode. De vlag wordt pas tijdens de gecontroleerde browserproef aangezet en bij afwijking uitgezet.

## Eerste geplande back-ups en herstel (DKI-34)

Gemeten op 23 december 2026, 14:43–14:46 UTC, met [BA-163 § 2](https://github.com/bolsterdigital/bolster-admin/blob/8ee9026/docs/reports/ba163-beeldmaker-host-backup-2026-12-21.md#herhaalrecept-bij-productie-item-5). Alleen gelezen op de host, plus één tijdelijke herstelcontainer.

**Dumps.** Beide geplande runs eindigden met `backup done` zonder fout (22 december 08:00:01–08:01:08, 23 december 08:00:02–08:01:12). Dumpnaam `kmoc0lpcccgxdyyzsgth7hb3-db-1.sql.gz`, `gzip -t` geslaagd, per dag byte-gelijk op beide doelen.

| Run    | Doel        | Snapshot   | Tijd UTC | Bytes | Uitlezen | SHA-256                                                            |
| ------ | ----------- | ---------- | -------- | ----: | -------: | ------------------------------------------------------------------ |
| 22 dec | Scaleway    | `83b94ab0` | 08:00:15 | 3.776 |   1,45 s | `69fe90449392f06b32788b7e2d4f85bce7dcb82e0d2cbaf0030d99cd44fa96f2` |
| 22 dec | Storage Box | `fd86e9e0` | 08:00:18 | 3.776 |   2,68 s | idem                                                               |
| 23 dec | Scaleway    | `b63bba1d` | 08:00:17 | 3.775 |   1,63 s | `a9943d05206e70a2eebe70e632d2e9c23a913bb95a647bb41329e91a5a3aa967` |
| 23 dec | Storage Box | `c5c61845` | 08:00:20 | 3.775 |   2,83 s | idem                                                               |

**Herstel.** De Scaleway-dump van 23 december is hersteld in een tijdelijke Postgres 16.15 zonder netwerk of live mounts, met `ON_ERROR_STOP=1`. Exit 0, 2,94 s inclusief init. `copy-project.ts --verify` als beperkte runtime gaf hetzelfde manifest als live én als de vijf hashes van [21 december](#database-en-terugweg). Migraties 001 en 002, de drie rollen en alle tabelrechten zijn gelijk aan live. Laatste teruggezette conceptwijziging: 20 december 23:31:11 UTC. Eén verwacht verschil: runtime heeft in het herstel formeel CONNECT op `template0`; live niet. `pg_dumpall` neemt die regel niet mee en `template0` laat geen verbindingen toe. De herstelcontainer en tijdelijke bestanden zijn weg. De werkelijke PNG uit een herstelde database is niet beproefd.

**Capaciteit.** Schijf uit de Sentinel-historie (elke 5 minuten), RAM en swap uit `sar` (elke 10 minuten).

| UTC                  |   Vrij (bytes) | Gebruik | RAM beschikbaar (bytes) | Swap gebruikt (bytes) |
| -------------------- | -------------: | ------: | ----------------------: | --------------------: |
| 22 dec 07:57 / 08:00 | 14.637.473.792 |     63% |           1.587.871.744 |         1.094.709.248 |
| 22 dec 08:02 / 08:10 | 14.637.019.136 |     63% |           1.462.235.136 |         1.003.716.608 |
| 23 dec 07:57 / 08:00 |  6.010.646.528 |     85% |           1.200.291.840 |         1.179.041.792 |
| 23 dec 08:02 / 08:10 |  6.010.572.800 |     85% |           1.299.632.128 |         1.118.900.224 |
| 23 dec 14:45 (nu)    | 10.174.259.200 |     74% |           1.578.110.976 |         1.444.462.592 |

- **Piek tijdens de run: niet gemeten.** De runs duren 67 en 70 seconden en vallen tussen de meetpunten. Het back-uplog telt 115.937.943 en 116.469.833 bytes aan tijdelijke dumps en SQLite-kopieën. Dat is een berekende ondergrens voor de extra schijfruimte; restic gebruikt daarnaast eigen tijdelijke bestanden. Voor RAM tijdens de run bestaat geen meting.
- **De tweede back-up liep boven de grens van 80%.** De schijf stond van 22 december rond 20:00 tot 23 december rond 14:22 UTC op 81–85% gebruik, met minimaal 5.951.610.880 bytes vrij. De productieapp was toen niet opnieuw gebouwd. Bolster ruimde op tot 62% (BA-183), maar om 14:43 UTC was het door nieuwe uitrollen weer 74%. Meet daarom vlak vóór elke build opnieuw.
- **Rollback en andere services.** Productie-image `733085a2` en staging-image `0f841f89` zijn aanwezig. 34 containers draaien, 0 ongezond, 15 volumes. Productie-health geeft de goedgekeurde runtime-SHA.

DINF-13 is geleverd: onafhankelijke bewaking van beide doelen en de job, met [twee negatieve proeven en herhaalrecept](https://github.com/bolsterdigital/dreamkit-infra/blob/7e3dc14a27b7d5a7881a4d193e16bea69d528f3f/docs/reports/dinf-13-backupstatus-2026-12-22.md). De bemonstering tijdens een back-uprun en de lokale meldingsproeven liggen bij BA-174. DKI-34 blijft open tot die bemonstering er is.

## Nog open

- De gezamenlijke browserproef. DKA-112 en DKP-59 zijn geleverd, dus die kan beginnen: A/B/C, intrekkingen, Portal-kandidaatregister, echte PNG en Plausible-ontvangst op site 27.
- BA-174: bemonstering tijdens een back-uprun en de lokale meldingsproeven.
- Jaaps akkoord, daarna pas de vrijgaveprobe, Portal-activering en monitor.
