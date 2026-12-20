**Rol:** stuur

# Afronding item 17 na de eerste huisstijl, tier workhorse

## Stand bij vertrek

[PR #20](https://github.com/bolsterdigital/dreamkit-image-creator/pull/20#issuecomment-7895630209) is gemerged. Besloten staging draait de goedgekeurde head `3e83089`, zie [uitrol](../reference/staging-app.md). De probe van 21 december bevestigt de build en alle zeven routes tot aan Dreamkit ID. DKI-26 heeft nog geen uitslag. Geen nieuwe seed of proefpublicatie. De [eerdere proef en twaalf beelden](done/item-17-huisstijl.md) horen bij `e4d2dd7`.

## Opdracht

1. Controleer het antwoord op DKI-26. Zonder bevestiging blijft item 17 open. Help bij problemen met de toegang of publicatie. Het bestand `~/.local/state/dki-3-staging/beheer.toegang` bevat de proxytoegang op de Mac. Houd die buiten chat en git.
2. Alleen na bevestiging dat de eerste echte huisstijl in de editor staat, sluit item 17 en archiveer de brief met behoud van het proefverslag dat al op het doelpad staat.
3. Brief dan dreamkit-docs voor de beheerhandleiding (DKD-40) met de stagingbeelden en [schermnamen](../reference/schermnamen.md#huisstijlbeheer). Gebruik 11 en 12 voor het geladen logo, 06 alleen voor de kleurvergelijking.
4. Overschrijf deze handoff voor het volgende startbare werk of de wachtende vervolgstap en behoud open punten.

## Doorgeefblok

- **Item 9, link in de editor. Wacht op: DKD-46** (`dreamkit-docs--from--dreamkit-image-creator--2026-12-17.md`, vrij bij `outcome: delivered`). De briefing is geadopteerd. Zodra Docs de pagina voor redacteuren meldt, zie [TODO](TODO.md). Uitvoer, tier `workhorse`.

### Beheer van de host

- Lezen, deployen, stoppen en starten in Coolify kan zonder Touch-ID met de agenttoken, zie `bolster-admin/scripts/coolify/README.md`. App-UUID `9yetlddfnze4ewi8hf65yggw`. Een instelling wijzigen, zoals de SHA of een runtimevariabele, vraagt het beheertoken en Touch-ID.
- De containerlog lees je met `bolster-admin/scripts/coolify/ssh.sh`, container `9yetlddfnze4ewi8hf65yggw-app-1` en `9yetlddfnze4ewi8hf65yggw-db-1`.
- In `/data/coolify/proxy/image-creator-staging.htpasswd` staat alleen `beheer`. `deelnemer-a` en `-b` zijn op 20 december weggehaald. Beide oude toegangen gaven om 19:50 UTC `401`. DK-836 is geleverd. Het WordPress-proefaccount, de lokale toegang en de dertig proefbeelden op `wortelschot` zijn verwijderd.

## Terugkeer-check

- [x] **DKI-26** Mac. Publiceer de eerste huisstijl van Dreamkit.
  1. Open Huisstijl. De eerste wachtwoordvraag is voor staging. Gebruik naam en wachtwoord uit `~/.local/state/dki-3-staging/beheer.toegang` op je Mac. Meld je daarna aan met Dreamkit ID.
  2. Kies Nieuw profiel, vul Dreamkit in en kies Maak profiel. Bestaat het profiel al, open het dan.
  3. Voorstel uit de Dreamkit-huisstijl: achtergrond `#F3ECD9`, tekst `#0A0E1A`, titel Bricolage Grotesque 700, tekst Funnel Sans 400.
  4. Kies Publiceren… en Publiceer revisie 1. Open Beeld maken en ververs.
  Toets 2026-12-21: geslaagd - Jaap zag na publiceren en verversen de Dreamkit-huisstijl in Beeld maken.

  Klopt als: de voorbeeldkaart na verversen de gekozen kleuren en lettertypen toont.

  Link: https://beeldmaker-staging.dreamkit.eu/projects/dreamkit/huisstijl

## Extra van Jaap
