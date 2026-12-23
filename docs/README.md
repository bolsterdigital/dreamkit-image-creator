# Documentatie

- [Huisstijlcontract](reference/brand-profile.md) beschrijft bron, opslag en versies.
- [Integraties](reference/integrations.md) benoemt eigenaarschap en aflevercriteria per dienst.
- [Beeld naar het CMS](reference/cms-export.md) legt de berichten en controles tussen de beeldmaker en een CMS-pagina vast.
- [Beeldmaker op staging](reference/staging-app.md) beschrijft de toegang, het starten, de proef en het terugdraaien. De [routes en waarden](reference/staging-auth-routes.md) staan apart.
- [Productiedraaiboek](reference/production-app.md) bevat de eerste uitrol, afhankelijkheden, verificatie en terugweg.
- `plans/` is een symlink naar de private repo `dreamkit-image-creator-planning` en staat in `.gitignore`. Verwijzingen naar `docs/plans/…` in deze map zijn voor beheerders met toegang. Op een verse checkout: `ln -s ../../dreamkit-image-creator-planning docs/plans` vanuit de root.

Het voorafgaande [productplan staat in Dash](https://dash-links.jaapstronks.nl/open/document/dreamkit-image-creation-kit).
