**Rol:** stuur

# Uitwerksessie item 5, beschermde productievoorproef hervatten, tier workhorse

## Stand bij vertrek

21 december 2026. [DKI-36](done/dki-36-probe-traefik-503.md) gesloten na [flagship-review van PR #27](https://github.com/bolsterdigital/dreamkit-image-creator/pull/27#pullrequestreview-6444971904) en [groene CI](https://github.com/bolsterdigital/dreamkit-image-creator/actions/runs/50850883333). Probe `148e86da5acf4d2845b75b4b92c848e8870ac837` gemerged op `670bff8`. Gebruik voor health en als argument van de probe de goedgekeurde **runtime** `bbd5a45b5eff3a82984cc088cc6cbf7fa55bc3ad`. [Image en Compose herbruikbaar](../reports/item-5-productievoorproef-2026-12-21.md#controle-na-pr-27). App gestopt, DB gezond, Coolify daardoor `degraded:unhealthy`. Laatste DNS-controle NXDOMAIN. Portal nog op staging. DKI-35 geleverd en geregistreerd.

## Opdracht

1. Claim [item 5](TODO.md). Laad `livegang` en `ci-inrichting`. Lees [eerste toepassing en herstelpunten](../reports/item-5-productievoorproef-2026-12-21.md) en [draaiboek § 3–6](../reference/production-app.md). Controleer beide SHA’s, CI en ongewijzigde runtime-inputs. Meet capaciteit inclusief andere builds, staging en rollbackruimte. Controleer DNS, de exacte effectieve beschermde Raw Compose, eigen htpasswd, image-ID, variabelen, netwerken, bestaand volume, rollen en manifest. Herhaal geen bootstrap, migratie of projectkopie.
2. Start bij overeenstemming uitsluitend de bestaande beschermde app van project `kmoc0lpcccgxdyyzsgth7hb3`. Controleer interne health en versie. Bij afwijking de productieapp stoppen en de database behouden. Lees op de beheer-Mac eerst `.scratch/item-5-pre-dns.ts` en controleer de import van de beoordeelde `probe` uit `scripts/production.ts`. Voer `node .scratch/item-5-pre-dns.ts` uit met IP 178.105.3.131 en SNI beeldmaker.dreamkit.eu. TLS-uitzondering alleen anoniem vóór DNS. Vereis alle elf exacte productiechallenges en twintig negatieve routes. De wrapper weigert credentials en stopt bij de vraag om toegang. Leg het bewijs vast.
3. Vraag pas na die geslaagde proef via een briefing aan Infra om DNS-publicatie. Controleer na levering resolvers, TLS en staging. Draai `node scripts/production.ts bbd5a45b5eff3a82984cc088cc6cbf7fa55bc3ad protected` met geldige TLS en verborgen invoer. Toets Auth en Portal A/B/C, intrekkingen, mailroutes, daadwerkelijke PNG-download en ontvangst bij Plausible. Volg de overige vrijgavevoorwaarden in het doorgeefblok zodra mogelijk.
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
