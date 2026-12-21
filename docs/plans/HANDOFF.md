**Rol:** stuur

# Review-en-merge PR #23, tier flagship-review

## Stand bij vertrek

21 december 2026. [PR #23](https://github.com/bolsterdigital/dreamkit-image-creator/pull/23) op `item-30-gebruiksmeting`, head `d002e39b288d907a422abbb02f9cf476a07d8eb1`. Claim item 30 behouden. `npm run verify` gaf 84 tests en nul Svelte-fouten/waarschuwingen. De standaardbrowserrun gaf 68 geslaagde tests (inclusief staging), de afzonderlijke productie-originrun 6, de externe Chromium-pakketproef 1. Het [acceptatiebewijs op de PR-head](https://github.com/bolsterdigital/dreamkit-image-creator/blob/d002e39b288d907a422abbb02f9cf476a07d8eb1/docs/reports/item-30/acceptatie.md) bevat de werkelijk ontvangen verzoeken en tellingen. [CI push](https://github.com/bolsterdigital/dreamkit-image-creator/actions/runs/50799491803), [CI pull_request](https://github.com/bolsterdigital/dreamkit-image-creator/actions/runs/50799571149). Geen uitrol.

## Opdracht

1. Review onafhankelijk op klasse flagship, tegen de [bouwbrief](briefs/item-30-gebruiksmeting.md) en de gehele diff. Controleer de huidige head-SHA. Beoordeel in het bijzonder de autorisatie- en CSP-grens, standaard uit en server-/browser-origin, de vaste Plausible-payload, credentials, referrer, redirect, callbackmomenten en foutisolatie. DINF-12 kreeg de vaste site, eventroute en doelnaam als aanvulling. Werk alleen met synthetische gegevens.
2. Herhaal `E2E_DB_RUNTIME=1 E2E_ANALYTICS=1 npx playwright test analytics` en de standaardbrowserproef, controleer de werkelijke HTTP-aanvragen bij de lokale TLS-ontvanger, inclusief afmelden, reload, foutpaden, beheer-naar-editor, verkeerd browseradres, CMS- en PNG-export en verbroken verbinding. Bevestig dat de bestaande editor- en pakketcontracten behouden zijn, de linkstijlen en bediening volgen de bestaande UI-gate.
3. Controleer de algemene verificatie en twee groene CI-runs op de te beoordelen SHA. Leg het reviewoordeel en de beoordeelde SHA vast in de PR. Bij akkoord merge uitsluitend die SHA en voer `merge-housekeeping` uit, inclusief het sluiten van item 30 en vrijgeven van de claim. De echte Plausible-site, ontvangstcontrole en uitrol blijven bij item 5. Bij een bevinding die herstel vereist blijft de PR open en noteer je de concrete herstelopdracht.
4. Check de briefings en overschrijf deze handoff voor het startbare vervolg. Controleer de wachtregels in het doorgeefblok, inclusief DKA-111 voor item 29. Behoud de overige open punten volgens `werkwijze`. Bij een rode review gaat de herstelopdracht voor.

## Doorgeefblok

- **Item 29, productie-Compose en probe. Wacht op: DKA-111**. Uitvoer, tier `flagship-review`, [brief](briefs/item-29-productiecompose.md).
- **Item 5, uitvoering productie-uitrol. Wacht op: DINF-12, BA-163, DKA-111, DKP-57** en items 29 en 30. Stuur, tier `workhorse`. [Productiedraaiboek](../reference/production-app.md), na voorbereiding inclusief beschermde voorproef, goedgekeurde SHA, back-up/restore en akkoord voor vrijgave. Stuur bij het beschermde hostmoment Infra het verzoek om DNS-publicatie, bij vrijgavesein Portal de activering; laat de betrokken eigenaren hun onderdeel uitvoeren.
- **Item 9, link in de editor. Wacht op: DKD-46** (`dreamkit-docs--from--dreamkit-image-creator--2026-12-17.md`, vrij bij `outcome: delivered`). De briefing is geadopteerd, op 21 december nog niet geleverd. Zodra Docs de pagina meldt, zie [TODO](TODO.md). Uitvoer, tier `workhorse`.

### Beheer van de host

- Lezen, deployen, stoppen en starten in Coolify kan zonder Touch-ID met de agenttoken, zie `bolster-admin/scripts/coolify/README.md`. App-UUID `9yetlddfnze4ewi8hf65yggw`. Een instelling wijzigen, zoals de SHA of een runtimevariabele, vraagt het beheertoken en Touch-ID.
- De containerlog lees je met `bolster-admin/scripts/coolify/ssh.sh`, container `9yetlddfnze4ewi8hf65yggw-app-1` en `9yetlddfnze4ewi8hf65yggw-db-1`.
- In `/data/coolify/proxy/image-creator-staging.htpasswd` staat alleen `beheer`. `deelnemer-a` en `-b` zijn op 20 december weggehaald. Beide oude toegangen gaven om 19:50 UTC `401`. DK-836 is geleverd. Het WordPress-proefaccount, de lokale toegang en de dertig proefbeelden op `wortelschot` zijn verwijderd.

## Terugkeer-check

## Extra van Jaap
