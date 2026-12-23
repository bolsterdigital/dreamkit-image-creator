**Rol:** stuur

# Review-en-merge en openbaar maken DKI-40, tier flagship-review

## Stand bij vertrek

23 december 2026, einde middag. De PR van branch `dki-40-open-source` staat open (`gh pr view dki-40-open-source`). De repo is nog privé. De private planning-repo `bolsterdigital/dreamkit-image-creator-planning` bestaat, met de historie van `docs/plans`. Jaap gaf akkoord voor openbaar maken; daar is geen nieuwe vraag voor nodig. Item 5 hieronder is niet uitgevoerd.

## Opdracht

1. Beoordeel de PR op de huidige head als onafhankelijke flagship-sessie. Toets vooral de keuze om de historie te behouden: openbaar maken is niet terug te draaien. De PR noemt wat er in historie, PR's, afbeeldingen en logs zichtbaar wordt. Twijfel je over één onderdeel, zet dan niet om en leg vast welk.
2. Controleer dat `docs/plans` en het item-5-rapport op `main` sinds de splitsing niet zijn gewijzigd (commando in de PR). Zo wel, neem die wijzigingen eerst over in de planning-repo.
3. Merge de beoordeelde SHA. Zet daarna lokaal de symlink: `ln -s ../../dreamkit-image-creator-planning docs/plans`. Weigert GitHub runs door het budget, dan is het lokale bewijs in de PR het mergebewijs en volgt de volledige run direct na de omzetting.
4. Zet de repo om en stel de forkroute in, met de commando's uit de PR. Lees alles terug.
5. Draai een volledige `Verify` op `main`, rol staging opnieuw uit en controleer `/health`. Lees vlak vooraf schijf en RAM en kijk of er geen andere uitrol loopt. Productie blijft ongemoeid.
6. Lees het billingrapport zodra de run erin staat en sluit DKI-40 met bewijs. Meld de nieuwe stand aan `bolster-admin`.
7. Werk TODO en deze handoff bij in de planning-repo. Maak daarbij item 5 weer de opdracht, met alle punten hieronder.

## Doorgeefblok

### Item 5, gezamenlijke beschermde login- en downloadacceptatie (uitwerksessie, workhorse)

**23 december 2026, 14:46 UTC.** DKA-112, DKP-59 en DINF-13 zijn geleverd; de gezamenlijke proef kan beginnen. De eerste twee geplande back-ups staan byte-gelijk op beide doelen en het geïsoleerde herstel is gelijk aan live ([bewijs](../reports/item-5-productievoorproef-2026-12-21.md#eerste-geplande-back-ups-en-herstel-dki-34)). Schijf 74%, 10.174.259.200 bytes vrij; dat wisselt sterk door andere uitrollen. BA-184 (serververgroting) staat gepland voor 23 december 22.00–23.00 uur Amsterdam; lees de uitkomst vóór je de preflight draait. Hieronder de stand van 21 december.

21 december 2026, 19:49 UTC. [DINF-19 geleverd en volledige beschermde TLS-probe geslaagd](../reports/item-5-productievoorproef-2026-12-21.md#dns-en-volledige-beschermde-tls-probe). Vier resolvers exact A 178.105.3.131, geen AAAA/CNAME, Let's Encrypt-certificaat geldig. Alle elf routes met werkelijke beheercombinatie en twintig negatieve routes bevestigd met normale TLS-validatie. Runtime `bbd5a45b5eff3a82984cc088cc6cbf7fa55bc3ad`, probe `148e86da5acf4d2845b75b4b92c848e8870ac837`. Productie en staging app/DB healthy, effectieve Raw Compose, runtimewaarden, DB-rechten, catalogus en herstelpunten opnieuw bevestigd. Geen nieuwe build, migratie of kopie nodig. Schijf 65%, 13.494.743.040 bytes vrij en 1.853.583.360 bytes RAM beschikbaar na de proef. Coolify team 0 en instance hebben alle notificatiekanalen uit; Plausible site 27 telde nul events om 19:48:42 UTC en de productieflag staat op 0. Portal publieke health geslaagd, actuele live configuratie nog terug te lezen door DKP-59 (SSH-signing mislukte). DKA-112 vraagt Auth het uitvoerbare productieproefaccountrecept, grant-readbacks en gecontroleerde echte mailproeven te leveren; DKP-59 vraagt Portal een uitvoerbare geïsoleerde kandidaatproef voor die readbacks te leveren. Beide briefings zijn gepubliceerd en mogen onafhankelijk starten.

**Opdracht item 5**

1. Lees de geleverde recepten van DKA-112 en DKP-59 via item 5; gebruik Portal-SHA `5caac5091905675deb4e871c038926ee43dbe4a1`. Claim [item 5](TODO.md). Laad `livegang` en `ci-inrichting`, lees [TLS-bewijs](../reports/item-5-productievoorproef-2026-12-21.md#dns-en-volledige-beschermde-tls-probe) en [draaiboek § 3–6](../reference/production-app.md). Herhaal effectieve configuratie (herbruikbare lokale preflight in `.scratch/item-5-resume-preflight.py`, aangepast aan draaiende app/netwerkleden zoals bij de TLS-proef), capaciteit inclusief andere builds en rollbackruimte, beide resolvers en geldige TLS, staging en beschermde probe met de beoordeelde SHA's en verborgen 0600 beheercombinatie. Geen credentials bij ongeldige TLS. Bij afwijking van de bescherming of mislukte volledige probe stop alleen de productieapp en behoud de DB.
2. Gebruik het geleverde Auth-commando met de drie tijdelijke accounts en de controlesocket. Bereid de browserproef voor op de beheer-Mac (hergebruik de aanmeldopzet uit `e2e/staging/run.ts`, selectors en downloadcontrole uit `e2e/access.spec.ts`, `e2e/staging/beelden.ts`). Geef productie Basic Auth uitsluitend voor de productie-origin mee; gebruik voor B's stagingproef de staging-beheercombinatie. Voer met de echte tijdelijke accounts A/B/C en beide intrekkingen de login/logout, directe weigering inclusief verkeerde projecten, beheer/POST, data/assetaanvragen en werkelijke PNG-download uit. Bewijs de beheerautorisatie met GET en POST, inclusief ongeldige invoer; bewijs een muterende publicatie alleen via een gecontroleerde omkeerbare proefroute en toets de catalogus voor en na. Gebruik voor de overige publicatieproef de geïsoleerde herstelomgeving en noteer eventuele nog ontbrekende productieacceptatie. Vergelijk met de staging-PNG. Voer de geïsoleerde kandidaatproef van DKP-59 met de werkelijke Auth-readbacks uit. Lees Portal live stagingregister, beide stagingingangen en health terug. Auth-proefaccounts alleen binnen de gecontroleerde run in geheugen; bevestig einde en cleanup op ID en e-mailadres en de permanente grants. Houd de echte mail-/notificatietekst en bestemmingen uit DKA-112 bij.
3. Voer de Plausible-ontvangstproef in dezelfde gecontroleerde run uit. Lees eerst site 27 via de bestaande beheer-SSH naar `dreamkit-plausible` met de read-only query uit het TLS-bewijs. Zet alleen productie `IMAGE_CREATOR_ANALYTICS=1`, met de Coolify-beheerroute achter Touch-ID voor de runtime- en previewwaarden, dezelfde effectieve 0600 `.env` en bestaande image (geen build, recreëer alleen app). Verifieer alle andere waarden, beschermde router, app/DB, SHA en de volledige protected-probe na iedere toepassing. Bewijs browserpayload en ontvangststatus, echte gebeurtenissen met tijd en uitsluitend pad `/editor` in site 27. Bij afwijking of afgebroken proef zet de vlag terug op 0 en lees effectieve stand terug. Houd de meting uit tot een gecontroleerde proef gestart kan worden; zet haar na de proef terug op 0 tot de vrijgavebeslissing. Registreer de feitelijk ontvangen events, stuur Infra de benodigde terugmelding. Gebruik de overige vrijgavevoorwaarden uit het doorgeefblok zodra mogelijk.
4. Houd bewijs, TODO en briefings bij. Overschrijf deze handoff voor het concrete vervolg, inclusief alle resterende voorwaarden en onuitgevoerde opdrachten.

### Overige punten

- **Item 5, back-up en capaciteit. Wacht op: BA-190 en BA-174** (Bolster, meting tijdens een back-uprun om 08:00 UTC en de lokale meldingsproeven). Dumps, hashes, snapshots, herstel en rollbackimages zijn bewezen. Verwerk de meting en registreer daarna het bewijs op DKI-34 (`dreamkit-image-creator--from--bolster-admin--2026-12-21--3.md`, geadopteerd). Behoud de herstelpunten in `/root/dki-5-production/` tot de acceptatie. De PNG uit een herstelde database is nog niet beproefd.
- **Item 5, vrijgave.** Vereis BA-174, werkelijke meldingsproeven met ontvangen tekst en bestemming, alle controles uit § 5 en Jaaps akkoord. Na de geslaagde vrijgaveprobe afzonderlijke briefings aan Portal en Infra voor activering en monitor. Bewijs de echte download via Portal en de nachtelijke back-up volgens § 6.

- **Item 9, link in de editor. Wacht op: DKD-46** (`dreamkit-docs--from--dreamkit-image-creator--2026-12-17.md`, vrij bij `outcome: delivered`). De briefing is geadopteerd, op 21 december nog niet geleverd. Zodra Docs de pagina meldt, zie [TODO](TODO.md). Uitvoer, tier `workhorse`.

### Beheer van de staginghost

- Lezen, deployen, stoppen en starten in Coolify kan zonder Touch-ID met de agenttoken, zie `bolster-admin/scripts/coolify/README.md`. App-UUID `9yetlddfnze4ewi8hf65yggw`. Een instelling wijzigen, zoals de SHA of een runtimevariabele, vraagt het beheertoken en Touch-ID.
- De containerlog lees je met `bolster-admin/scripts/coolify/ssh.sh`, container `9yetlddfnze4ewi8hf65yggw-app-1` en `9yetlddfnze4ewi8hf65yggw-db-1`.
- In `/data/coolify/proxy/image-creator-staging.htpasswd` staat alleen `beheer`. `deelnemer-a` en `-b` zijn op 20 december weggehaald. Beide oude toegangen gaven om 19:50 UTC `401`. DK-836 is geleverd. Het WordPress-proefaccount, de lokale toegang en de dertig proefbeelden op `wortelschot` zijn verwijderd.

## Terugkeer-check

## Extra van Jaap
