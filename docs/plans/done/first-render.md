# DKI-1 Vierkante renderproef

Afgerond 2026-12-15 · [PR #1](https://github.com/bolsterdigital/dreamkit-image-creator/pull/1)

## Opdracht

Maak een vierkante socialkaart met titel, optionele korte bijtekst en één gekozen huisstijlprofiel. Hergebruik het conceptcontract en synthetische fixtures. Onderzoek bestaand titel-fitgedrag in Dreamkit OG en fotocrop in Mycel voordat je de kleinste renderer kiest. Gebruik dezelfde renderer voor preview en PNG-export.

## Klaar als

- Via de lokale app-ingang wijzigt een redacteur de titel, kiest een profiel en downloadt een echte 1080 × 1080 PNG.
- Beide profielen leveren zichtbaar verschillende opmaak met dezelfde template, zonder per-klantlogica. Een lange titel geeft een leesbare uitkomst of een heldere validatiemelding.
- Leg de gekozen rendertechniek, vergelijking van herbruikbare delen en beperkingen vast. De proef werkt met synthetische invoer en vereist geen tokens, productieaccount of werk in een andere repo.
- Run `npm run verify`. Toets de primaire taak met toetsenbord. Leg linkstijl vast. Toon de UI-actiegroep op 320 CSS px, 200% zoom en met de langste labels, inclusief volledig zichtbare teksten, terugval naar stapelen en tikvlakken. Zet bewijs in de PR onder `UI-gate`.
