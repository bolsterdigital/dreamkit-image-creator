**Rol:** uitvoer

# Herstel PR #26, item 29, tier flagship-review

## Stand bij vertrek

21 december 2026. De [onafhankelijke review](https://github.com/bolsterdigital/dreamkit-image-creator/pull/26#pullrequestreview-6442019009) van `b7db74c063f5516686fdae440029f80e07556e36` vraagt twee wijzigingen. Geen merge of uitrol. DKA-111 is geleverd. Lokaal 92/92 tests en beide productie-originproeven groen. [CI](https://github.com/bolsterdigital/dreamkit-image-creator/actions/runs/50817488688) groen, inclusief staging, analytics en pakket. De twee negatieve gevallen uit de review ontbreken in de suite.

## Opdracht

1. Werk verder op `item-29-productiecompose` van [PR #26](https://github.com/bolsterdigital/dreamkit-image-creator/pull/26). Lees de review, [bouwbrief](briefs/item-29-productiecompose.md) en [productiedraaiboek](../reference/production-app.md) op die branch. Gebruik synthetische waarden. Laat staging en de host ongemoeid.
2. Leg met falende tests de verwisseling van middleware en realm vast. Borg vóór activatie dat de router alleen de productievoorproef of de expliciet gekozen productievrijgave kan laden. Test ontbrekend, leeg, witruimte, vreemde namen, staging en lijsten. Vereis op elke route en elk adres de exacte productiechallenge vóór de probe toegang leest. Werk de instructies voor voorproef, vrijgave en terugrol bij.
3. Reproduceer de HTTP 308 met juiste Location en onverwachte JSON-inhoud. Weiger die vóór de toegang wordt opgevraagd. Test ook geldige redirects, afwijkende Host en beide fasen. Houd querywaarden uit logs.
4. Draai `npm run verify` met de lokale Postgres uit README en `E2E_DB_RUNTIME=1 E2E_PRODUCTION=1 npx playwright test`. Verifieer de effectieve Compose voor beide fasen. Push op dezelfde PR, vul de PR-body aan met bewijs per bevinding en controleer de volledige CI op de nieuwe head. Niet zelf mergen.
5. Overschrijf deze handoff voor onafhankelijke review en merge op het flagship van de nieuwe SHA. Behoud het doorgeefblok, controleer de wachtende briefings en laat DKI-34 bij item 5.

## Doorgeefblok

- **Item 5, uitvoering productie-uitrol. Wacht op: DKP-57** (`dreamkit-portal--from--dreamkit-image-creator--2026-12-21.md`, vrij bij `outcome: delivered`) en merge item 29. Stuur, tier `workhorse`. [Productiedraaiboek](../reference/production-app.md), na herhaalde capaciteitsmeting BA-164 (DKI-34 geadopteerd, preflight 67%, echte build-/runtime-/backupmeting terugmelden), beschermde voorproef met Plausible-ontvangst op de juiste site, goedgekeurde SHA, back-up/restore, geleverde DINF-13 en akkoord voor vrijgave. Stuur bij het beschermde hostmoment Infra het verzoek om DNS-publicatie, bij vrijgavesein Infra de monitoractivatie en Portal de activering; laat de betrokken eigenaren hun onderdeel uitvoeren.
- **Item 9, link in de editor. Wacht op: DKD-46** (`dreamkit-docs--from--dreamkit-image-creator--2026-12-17.md`, vrij bij `outcome: delivered`). De briefing is geadopteerd, op 21 december nog niet geleverd. Zodra Docs de pagina meldt, zie [TODO](TODO.md). Uitvoer, tier `workhorse`.

### Beheer van de host

- Lezen, deployen, stoppen en starten in Coolify kan zonder Touch-ID met de agenttoken, zie `bolster-admin/scripts/coolify/README.md`. App-UUID `9yetlddfnze4ewi8hf65yggw`. Een instelling wijzigen, zoals de SHA of een runtimevariabele, vraagt het beheertoken en Touch-ID.
- De containerlog lees je met `bolster-admin/scripts/coolify/ssh.sh`, container `9yetlddfnze4ewi8hf65yggw-app-1` en `9yetlddfnze4ewi8hf65yggw-db-1`.
- In `/data/coolify/proxy/image-creator-staging.htpasswd` staat alleen `beheer`. `deelnemer-a` en `-b` zijn op 20 december weggehaald. Beide oude toegangen gaven om 19:50 UTC `401`. DK-836 is geleverd. Het WordPress-proefaccount, de lokale toegang en de dertig proefbeelden op `wortelschot` zijn verwijderd.

## Terugkeer-check

## Extra van Jaap
