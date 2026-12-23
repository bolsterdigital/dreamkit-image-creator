# Dreamkit Image Creator

Zelfstandige beeldmaker voor organisaties, met een lichte WordPress-koppeling en een geïntegreerde Mycel-route. Productscope staat in [docs](docs/README.md).

- SvelteKit 3, Svelte 5, TypeScript strict en Node 22. `npm ci`, `npm run dev`, `npm run verify`. Het Node-image heeft `GET /health` met de buildversie. Beoogde hosting is Coolify/Hetzner. [CI- en deploycontract](README.md#ci-en-deploybewijs).
- Het gedeelde huisstijlcontract is onafhankelijk van CMS en editor. Gebruik synthetische fixtures. Wijzigingen aan auth, tenantgrenzen of credentials krijgen een afzonderlijke briefing en onafhankelijke flagship-review.
- Portal is startpunt en geeft toegang via de afgesproken grants. De beeldmaker gebruikt straks een eigen Dreamkit ID-client. Lees het integratieoverzicht voordat je inlog- of exportcontracten implementeert.
- Laad bij ontwerpen en bouwen van UI `ui-action-layout`. Gebruik voor Mycel de frontend- en ADR-contracten uit die repo. Klantinrichting en klantcontact gaan via de klantrepo.

## Werkwijze

- **Planning staat privé.** `docs/plans` is een symlink naar `../dreamkit-image-creator-planning`; planningcommits gaan in die repo. Deze repo is openbaar: bewijs met hostcapaciteit, resource-ID's, kluisverwijzingen of klantinformatie en nog open kwetsbaarheden horen in de planning. Op een verse checkout: `ln -s ../../dreamkit-image-creator-planning docs/plans`. Noem een briefing hier alleen bij haar sleutel, zonder link naar `_meta`.
- **Licentie.** De app is AGPL-3.0-only, `packages/image-editor` is MIT. Neem code uit de app niet over in het pakket zonder die keuze bewust te maken.
- **Nu** staat in `docs/plans/TODO.md`. Claimbord, top-down prioriteit en budget 300 regels.
- **Briefs** staan in `docs/plans/briefs/`. Afgerond werk gaat naar `docs/plans/done/`.
- **Handoff** leest `docs/plans/HANDOFF.md`. Werk dit bij bij echte overdracht.
- **Rollen** volgen de skill `werkwijze`. De uitvoerder levert één brief per PR, waarna een onafhankelijke sessie reviewt en merget.
- **Ritmes** zijn merge-housekeeping per gedelegeerde merge, reorg-audit bij de drift-drempel en tighten-scan op aanvraag.

**Cross-repo coordination.** Gebruik `~/.claude/bin/meta briefings.sh new --from dreamkit-image-creator --to <repo> --topic <slug>` als werk een andere repo raakt. Publiceer via `briefings.sh publish`. De integratie-eigenaar implementeert zijn deel.
