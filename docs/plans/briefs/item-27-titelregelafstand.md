# Item 27 · Compactere regelafstand voor grote titels

Status: uitvoeringsklaar, 2026-12-21. [TODO](../TODO.md#27-de-regels-van-een-grote-titel-staan-te-ver-uit-elkaar-workhorse). Tier `workhorse`. Vóór de eerste productie-uitrol.

## Doel

Jaap zag het eerste echte Dreamkit-voorbeeld op staging en vond de regelafstand van de grote titel te ruim. Een meerregelige titel moet als één typografisch geheel lezen. De algemene les staat in `ui-action-layout`, § Typografie van grote tekst.

## Aanpak

1. Lees `packages/image-editor/src/card.ts`. De gedeelde `fit()` gebruikt nu `Math.ceil(size * 1.2)` voor zowel titel als bijschrift, voor beide kaartindelingen. Maak de regelafstand van de titel bewust afhankelijk van het gewenste beeld en de gebruikte fontmetrics. Vergelijk een compactere instelling met de huidige render op werkelijke grootte; kies op het oog voor de gebruikte families en gewichten. Vermijd een nieuwe universele instelling in het huisstijlcontract.
2. Laat dezelfde meting voor passen én tekenen gelden. Controleer accenten, stok- en staartletters, regeloverlap, de afstand tot bijschrift en de marges, ook bij een titel op één regel, een lange titel en kleine lettergrootte. Houd bijschriften comfortabel leesbaar. Test op normale tekstkaart en Foto met tekst in beide formaten, met en zonder logo.
3. Gebruik synthetische teksten en verschillende beschikbare families (ook een smal en een breed font) voor voor/na-beelden. Beoordeel de meerregelige titels in de PNG zelf. Laat de gedeelde editor via de gebruikelijke pakket- en app-entrypoints renderen. Leg de keuze en beelden in de PR vast.
4. Na onafhankelijke workhorse-review: draai de beeldproef op besloten staging met de bestaande Dreamkit-huisstijl zonder haar catalogus te wijzigen. Publiceer na review een patchversie van `dreamkit-image-editor` volgens DKI-23 en meld die aan Mycel (MY-369), zodat de ingebouwde editor dezelfde renderer kan gebruiken.

## Acceptatie

- [ ] De voor/na-beelden tonen bij meerdere titelregels meer optische samenhang; alle letters blijven vrij en passen in de bedoelde tekstzone. Bijschriften blijven leesbaar.
- [ ] Tekstkaart, vierkante en staande fotokaart, logo en lange teksten zijn beproefd; preview en gedownloade PNG komen overeen. `npm run verify`, relevante browserproeven en `npm run test:package` slagen.
- [ ] De PR legt het visuele bewijs en de gekozen regelafstand vast. De stagingproef en patchpublicatie zijn na review gepland en uitgevoerd, met bevestiging van versie en overdracht aan Mycel.
