**Rol:** stuur

# Publicatie DKI-23, tier workhorse

## Stand bij vertrek

[PR #19](https://github.com/bolsterdigital/dreamkit-image-creator/pull/19) is onafhankelijk gereviewd op `2dcdf26c79b131d5be1a73ab47f74c22f218cba9` en gemerged als `ffa7061f3bc2438c90b1b20acaba2e5f0e409d66`. Verify 75/75, Chromium-app 65/65, tarballconsument 3/3 browsers, beide CI-checks groen. De naamswijziging naar `dreamkit-image-editor` verandert uitsluitend de package-identiteit. De MIT-tarball uit de gemergede bron is opnieuw verpakt, alle 15 bestanden komen byte voor byte overeen met Git. Integriteit `sha512-BGxdmCYbppZJQa9vfbFx99n+IMUn1ediEV8eFSjqgDQJMolUzu9f/VOHclXH/g8oKgXN7lOMcqX8hLLCJcn81Q==`. Jaap gaf 19 december expliciete toestemming voor de eerste openbare MIT-publicatie. `npm whoami` geeft E401; DKI-24 staat open. De pakketnaam is op 19 december nog vrij volgens npm. Mycel wacht op de pakketversie bij MY-367.

## Opdracht

1. Rond de bestaande npm-aanmelding af met Jaap (DKI-24). Controleer met `npm whoami` de bevoegde bestaande account. Volg `sleutels` als toegang moet worden geregeld. Verpak `dreamkit-image-editor@0.1.0` vanuit de hierboven gemergede bron en controleer de bron, MIT-licentie, inhoud en integriteit. Publiceer het geïnspecteerde archief met de bevoegde account. Controleer de integriteit via `npm view dreamkit-image-editor@0.1.0 dist.integrity` en installatie uit het openbare register.
2. Brief Mycel met gewijzigde pakketnaam, exacte versie, integriteit en gemergede bron-SHA als aanvulling op MY-367. Sluit DKI-23 na die levering met bewijs. Werk de acceptatie- en releasevermelding bij, sluit DKI-24 zodra de aanmelding geslaagd is.
3. Overschrijf deze handoff voor het volgende startbare werk of de wachtende publicatiestap en behoud het doorgeefblok hieronder.

## Doorgeefblok

- **Item 17, uitrol en stagingproef. Wacht op: DKA-108.** [PR #14](https://github.com/bolsterdigital/dreamkit-image-creator/pull/14) is gemerged als `5beb0a1`. Uitvoer, tier `flagship-review`. De goedgekeurde uitrolversie voor items 17 en 18 is `e4d2dd7a6ceb247879e8c703c095e7e013e7240a` ([PR #17](https://github.com/bolsterdigital/dreamkit-image-creator/pull/17), [herreview](https://github.com/bolsterdigital/dreamkit-image-creator/pull/17#issuecomment-7853824808)). Controleer vóór uitrol de doelarchitectuur en laat sharp in het doelimage een PNG maken. Alleen Linux/arm64 is al getest. Latere appcode vraagt een eigen goedkeuring voordat zij mee uitgerold wordt.
  1. Maak het databasewachtwoord aan als 1Password-item in `Dreamkit-Infra`, zet het als runtimevariabele `IMAGE_CREATOR_DB_PASSWORD` (Build time uit) en brief `dreamkit` in dezelfde sessie (`--topic sleutelregister-image-creator-db --size S`). Zie [stagingdraaiboek § 2](../reference/staging-app.md#2-voorbereiden), stap 6 en 7.
  2. Rol de goedgekeurde SHA uit, controleer de migratielog en het interne netwerk (§ 3, stap 5) en vul de catalogus volgens [§ 7](../reference/staging-app.md#7-database-eerste-vulling-back-up-en-terugzetten). Maak meteen een eerste `pg_dump`.
  3. Doe de [stagingproef](briefs/item-17-huisstijl.md#stagingproef) met de proefaccounts van Auth (één Touch-ID) en leg haar vast in `done/item-17-huisstijl.md`. Leg ook buildversie, logobeheer, preview en beide exportformaten vast. Brief Docs pas na de echte proef. Hergebruik je `e2e/staging/run.ts` hiervoor of voor de beheerbeelden: het leest bij de start altijd `~/.local/state/dk801-proef/wortelschot-redacteur.toegang`, en dat account verdwijnt met DK-836. Maak de WordPress-site dan eerst optioneel, of vraag `dreamkit` om een nieuw account.
  4. Daarna, zodra DKA-109 het organisatie-ID geeft: project `dreamkit` in `IMAGE_CREATOR_PROJECTS` (PR, flagship-review), dan zet Jaap de huisstijl van Dreamkit erin. Dat sluit item 17. Brief daarna `dreamkit-docs` voor de helppagina van de beheerder, met [schermnamen § Huisstijlbeheer](../reference/schermnamen.md#huisstijlbeheer).
- **Item 9, link in de editor. Wacht op: DKD-46.** Zodra Docs de pagina voor redacteuren meldt, zie [TODO](TODO.md). Uitvoer, tier `workhorse`.

### Beheer van de host

- Lezen, deployen, stoppen en starten in Coolify kan zonder Touch-ID met de agenttoken, zie `bolster-admin/scripts/coolify/README.md`. App-UUID `9yetlddfnze4ewi8hf65yggw`. Een instelling wijzigen, zoals de SHA of een runtimevariabele, vraagt het beheertoken en Touch-ID.
- De containerlog lees je met `bolster-admin/scripts/coolify/ssh.sh`, container `9yetlddfnze4ewi8hf65yggw-app-1`; na item 17 ook `9yetlddfnze4ewi8hf65yggw-db-1`.
- In `/data/coolify/proxy/image-creator-staging.htpasswd` staat alleen `beheer`. `deelnemer-a` en `-b` van de run voor DKI-9 zijn op 17 december om 13:46 UTC weggehaald, hun oude toegang geeft `401`. De WordPress-toegang staat in `~/.local/state/dk801-proef/` tot Dreamkit die met DK-836 opruimt. De review van PR #15 zette nog twee proefbeelden op `wortelschot`; DK-836 dekt die.

## Terugkeer-check

- [ ] **DKI-24** Meld de bestaande npm-account aan voor de eerste publicatie van `dreamkit-image-editor@0.1.0`. Jaap gaf al toestemming voor openbare MIT-publicatie. `npm whoami` geeft nog E401; de sessie kan `npm login --registry=https://registry.npmjs.org --auth-type=web` starten. Bevestig de geopende npm-inlogpagina met de bestaande account en eventuele passkey. De agent controleert daarna de account met `npm whoami`.

## Extra van Jaap
