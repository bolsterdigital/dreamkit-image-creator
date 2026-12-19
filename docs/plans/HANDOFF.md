**Rol:** stuur

# Review-en-merge PR #19, tier workhorse

## Stand bij vertrek

[PR #18](https://github.com/bolsterdigital/dreamkit-image-creator/pull/18) is onafhankelijk gereviewd en gemerged als `3e9cfd4eb81566f700f4c974c2375c2a0338ceb8`. De inhoud, licentie, app-adapter, brongebonden fontnamen, contextwissel, UI-gate en CSP zijn gecontroleerd. De openbare npm-scope `@dreamkit` is in gebruik bij swordev/dreamkit; `npm view dreamkit-image-editor` gaf E404. Jaap gaf 19 december expliciete toestemming voor de eerste openbare MIT-publicatie van 0.1.0. Op de aanbevolen naam `dreamkit-image-editor` is voortgebouwd. [PR #19](https://github.com/bolsterdigital/dreamkit-image-creator/pull/19), head `2dcdf26c79b131d5be1a73ab47f74c22f218cba9`, werkt die naam door in de manifests, lockfile, app- en fixture-imports, README en bouwbrief. Verify 75/75, Chromium 65/65 en schone pakketconsument 3/3 browsers groen. Beide GitHub-verify-checks op de head zijn groen. Tarball 15 bestanden, integriteit `sha512-BGxdmCYbppZJQa9vfbFx99n+IMUn1ediEV8eFSjqgDQJMolUzu9f/VOHclXH/g8oKgXN7lOMcqX8hLLCJcn81Q==`. Historisch bewijs PR #18 blijft op zijn SHA. Mycel wacht op de pakketversie bij MY-367. DKA-108 en DKA-109 staan open, DKD-46 is geadopteerd.

## Opdracht

1. Review PR #19 onafhankelijk tegen [stap A van de bouwbrief](briefs/item-13-mycel-editor.md#a-gedeeld-pakket-dki-23-image-creator). Controleer dat de package-identiteit en imports overal kloppen, de tarball uit dezelfde pakketbron ontstaat en geen afhankelijkheden of gedrag gewijzigd zijn. Draai de relevante proeven zelf, inspecteer de head-SHA en verplichte CI-checks, leg het oordeel met beoordeelde SHA vast in de PR. Merge bij akkoord alleen die SHA en volg `merge-housekeeping`. DKI-23 blijft open totdat ook de pakketpublicatie en kennisgeving zijn geleverd.
2. Verpak `dreamkit-image-editor@0.1.0` opnieuw vanuit de gemergede bron. Controleer pakketnaam, bron, MIT-licentie en tarball-integriteit. **Autorisatie voor de eerste openbare MIT-publicatie is gegeven op 19 december.** Controleer `npm whoami`, bevestig de bevoegde bestaande account en laat Jaap zo nodig de npm-aanmelding en passkey afhandelen (DKI-24; volg `sleutels` als toegang moet worden geregeld). Publiceer de geïnspecteerde tarball via die account. Controleer daarna `npm view dreamkit-image-editor@0.1.0 dist.integrity` en installatie uit het openbare register. Brief Mycel met gewijzigde pakketnaam, exacte versie, integriteit en gemergede bron-SHA als aanvulling op MY-367. Sluit DKI-23 na die levering, met bewijs; werk de acceptatie- en releasevermelding bij. Als de npm-aanmelding nog wacht, laat de publicatiestap startbaar zodra Jaap er is.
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
