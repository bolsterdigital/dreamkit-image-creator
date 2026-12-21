**Rol:** stuur
Wacht op: DINF-19 (`dreamkit-infra--from--dreamkit-image-creator--2026-12-21--3.md`), vrij bij outcome delivered.

# Uitwerksessie item 5, beschermde TLS- en toegangsproef, tier workhorse

## Stand bij vertrek

21 december 2026. De [beschermde productieapp en herhaalde anonieme buitenproef](../reports/item-5-productievoorproef-2026-12-21.md#hervatting-en-tweede-anonieme-buitenproef) zijn geslaagd. Alle elf productiechallenges en twintig negatieve routes bevestigd, geen credentials verzonden. Productieapp en DB healthy in Coolify, staging healthy en 401. Alleen bestaande app gestart, beide images behouden, runtime- en databaserechten teruggelezen. Schijf 62%, 14.819.643.392 bytes vrij en 1.837.608.960 bytes RAM beschikbaar na de proef. DINF-19 gepubliceerd met DNS-recept en bewijs. DNS bij laatste meting NXDOMAIN, Portal staat op staging. Gebruik probe `148e86da5acf4d2845b75b4b92c848e8870ac837` met de goedgekeurde runtime `bbd5a45b5eff3a82984cc088cc6cbf7fa55bc3ad`. Geen nieuwe build, bootstrap, migratie of projectkopie nodig.

## Opdracht

1. Controleer levering van DINF-19 en lees bewijs. Claim [item 5](TODO.md). Laad `livegang` en `ci-inrichting`, lees [eerste toepassing en geslaagde hervatting](../reports/item-5-productievoorproef-2026-12-21.md) en [draaiboek § 3–6](../reference/production-app.md). Controleer beide resolvers, publieke resolvers, geen AAAA/CNAME, geldige TLS, staging, gezonde app/DB en exact dezelfde beschermde configuratie en beide beoordeelde SHA's. Meet capaciteit inclusief andere builds en rollbackruimte. Bij ongeldige TLS wacht op herstel van de certificaatroute; verzend dan geen credentials. Bij afwijking van de bescherming stop de productieapp en behoud de DB.
2. Draai op de beheer-Mac `node scripts/production.ts bbd5a45b5eff3a82984cc088cc6cbf7fa55bc3ad protected` met geldige TLS en verborgen invoer uit de eigen 0600 beheercombinatie (`~/.local/state/dki-5-production/beheer.toegang`, niet afdrukken). De probe verifieert de routes anoniem vóór de toegang wordt gelezen. Bewijs alle routes, correcte OIDC-client/callback/scopes, versie en projectweigeringspaden. Bij mislukking stop alleen de productieapp en behoud de database volgens het draaiboek.
3. Vraag na die geslaagde proef via een eigen briefing Auth om A/B/C, intrekkingen en gecontroleerde mailroutes volgens § 5. Portal test het geïsoleerde kandidaatregister, behoudt staging als live ingang tot het vrijgavesein. Toets login/logout, directe weigering, beheer/POST, data/assetaanvragen en werkelijke PNG-download; vergelijk met het stagingprofiel. Toets Plausible-ontvangst op site 27 met de tijdelijke productie-instelling en de bedoelde browserpayload; bij afwijking uitzetten. Registreer de daadwerkelijke mail-/notificatietekst en bestemmingen. Volg de overige vrijgavevoorwaarden in het doorgeefblok zodra mogelijk.
4. Houd bewijs, TODO en briefings bij. Overschrijf deze handoff voor het concrete vervolg, inclusief alle resterende voorwaarden en onuitgevoerde opdrachten.

## Doorgeefblok

- **Item 5, back-up en capaciteit. Wacht op: BA-174** (Bolster, eerste boxbackup 22 december 08:00 UTC, twee off-host doelen en meldingsproeven). Bouw- en runtimebewijs is al bij Bolster. Controleer job, dumps, hashes, beide snapshots, piek en rollbackruimte. Herstel geïsoleerd en toets de werkelijke PNG. Meld de nameting aan BA-164 en sluit DKI-34 (`dreamkit-image-creator--from--bolster-admin--2026-12-21--3.md`, geadopteerd) pas met volledig bewijs. Behoud de herstelpunten tot acceptatie.
- **Item 5, vrijgave. Wacht op: DINF-13** (onafhankelijke detectie en negatieve proef, Infra wacht op BA-165 en AR-18). Vereis ook BA-174, daadwerkelijke meldingsproeven met ontvangen tekst en bestemming, alle controles uit § 5 en Jaaps akkoord. Na de geslaagde vrijgaveprobe afzonderlijke briefings aan Portal en Infra voor activering en monitor. Bewijs de echte download via Portal en de nachtelijke back-up volgens § 6.

- **Item 9, link in de editor. Wacht op: DKD-46** (`dreamkit-docs--from--dreamkit-image-creator--2026-12-17.md`, vrij bij `outcome: delivered`). De briefing is geadopteerd, op 21 december nog niet geleverd. Zodra Docs de pagina meldt, zie [TODO](TODO.md). Uitvoer, tier `workhorse`.

### Beheer van de staginghost

- Lezen, deployen, stoppen en starten in Coolify kan zonder Touch-ID met de agenttoken, zie `bolster-admin/scripts/coolify/README.md`. App-UUID `9yetlddfnze4ewi8hf65yggw`. Een instelling wijzigen, zoals de SHA of een runtimevariabele, vraagt het beheertoken en Touch-ID.
- De containerlog lees je met `bolster-admin/scripts/coolify/ssh.sh`, container `9yetlddfnze4ewi8hf65yggw-app-1` en `9yetlddfnze4ewi8hf65yggw-db-1`.
- In `/data/coolify/proxy/image-creator-staging.htpasswd` staat alleen `beheer`. `deelnemer-a` en `-b` zijn op 20 december weggehaald. Beide oude toegangen gaven om 19:50 UTC `401`. DK-836 is geleverd. Het WordPress-proefaccount, de lokale toegang en de dertig proefbeelden op `wortelschot` zijn verwijderd.

## Terugkeer-check

## Extra van Jaap
