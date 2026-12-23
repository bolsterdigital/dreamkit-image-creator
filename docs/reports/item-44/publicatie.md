# Item 44: `dreamkit-image-editor@0.2.0` op npm

23 december 2026, uitvoersessie. Versie 0.2.0 bevat het herstel uit [PR #30](https://github.com/bolsterdigital/dreamkit-image-creator/pull/30) (DKI-39): label en uitleg van het alt-tekstveld staan los van elkaar, en een host met een eigen `photoPicker` toont de naam van de foto zelf. De controles zijn dezelfde als bij [0.1.1](../item-27/acceptatie.md#openbare-pakketpublicatie-21-december-2026).

## Bron en archief

- Bron: `998bfdccf5ccaab02a9961937fcd697b84f031cc`, de merge van PR #30 na [onafhankelijke review](https://github.com/bolsterdigital/dreamkit-image-creator/pull/30#issuecomment-8003017271) van `f1ddf2e`. `packages/` is tussen `f1ddf2e`, `998bfdc` en `dfbe4e6` (`main` bij publicatie) ongewijzigd.
- Het archief is gemaakt met `git archive 998bfdc packages/image-editor` en `npm pack --ignore-scripts`: `dreamkit-image-editor-0.2.0.tgz`, 15 bestanden, 16.386 bytes. Alle 15 bestanden zijn byte voor byte gelijk aan Git.
- Integriteit: `sha512-0klOfg4OaNGFGq0Z/22jpAfkm7hGFxpYXzORF+cmz2vBWUAnlAOAY2jUTY6RDtcgeL5IJ4G3Ql130Q4PsDokUg==`, shasum `8a710c96afaffa9082a7c814135aeebbcf8fab42`.
- `npm run test:package` op `dfbe4e6` verpakt dezelfde integriteit en slaagde 3/3: de schone SvelteKit-host in Chromium, Firefox en WebKit.

## Publicatie

Jaap heeft met de bestaande npm-account `jaapstronks` opnieuw ingelogd (`npm whoami` gaf eerst E401) en het geïnspecteerde archief zelf gepubliceerd met `npm publish <tgz> --access public --registry=https://registry.npmjs.org`, met bevestiging in de browser. De registry nam de publicatie om 20:16 UTC aan (HTTP 202) en registreerde de versie om 20:18:23 UTC. De tarball gaf tot 20:22 UTC nog 404; daarna was de versie openbaar.

Vanuit een opdrachtregel zonder terminal stopt `npm publish` met `EOTP`: npm print dan de bevestigingslink en wacht niet. Publiceer vanuit een gewoon terminalvenster.

## Controle vanaf de openbare registry

Uitgevoerd om 20:22 UTC, na de verwerking.

- `npm view dreamkit-image-editor version` geeft 0.2.0; de [versie](https://www.npmjs.com/package/dreamkit-image-editor/v/0.2.0) is MIT, met tarball `https://registry.npmjs.org/dreamkit-image-editor/-/dreamkit-image-editor-0.2.0.tgz`, 15 bestanden en de integriteit hierboven.
- De publieke tarball is byte voor byte gelijk aan het geïnspecteerde archief.
- Schone installatie in een nieuwe map buiten de repo, met lege gebruikers- en globale npm-configuratie, een eigen cache en zonder auth-tokenvariabelen: `npm install dreamkit-image-editor@0.2.0 --save-exact --ignore-scripts --no-audit --no-fund` is geslaagd. De lockfile geeft de exacte versie, de openbare tarball-URL en dezelfde integriteit.
- Alle 15 geïnstalleerde bestanden zijn byte voor byte gelijk aan Git op `998bfdc`.

## Voor hosts

Mycel is ingelicht met MY-386. De ene wijziging die een host raakt: met een eigen `photoPicker` toont het pakket de naam van de gekozen foto niet meer. `onReady` en `onDownload` zijn nieuw en optioneel.
