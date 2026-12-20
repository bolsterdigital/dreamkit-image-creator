**Rol:** stuur

# Afronding item 17 na de eerste huisstijl, tier workhorse

Gedeelde taak: reorg-audit-2a5fef3ad203 (reorg-audit) - claim vóór uitvoering

## Stand bij vertrek

[PR #20](https://github.com/bolsterdigital/dreamkit-image-creator/pull/20#issuecomment-7895630209) is gemerged. Besloten staging draait de goedgekeurde head `3e83089`, zie [uitrol](../reference/staging-app.md). Geen nieuwe seed of proefpublicatie. De [eerdere proef en twaalf beelden](done/item-17-huisstijl.md) horen bij `e4d2dd7`.

## Opdracht

1. Controleer het antwoord op DKI-26. Zonder bevestiging blijft item 17 open. Help bij problemen met de toegang of publicatie. Het bestand `~/.local/state/dki-3-staging/beheer.toegang` bevat de proxytoegang op de Mac. Houd die buiten chat en git.
2. Alleen na bevestiging dat de eerste echte huisstijl in de editor staat, sluit item 17 en archiveer de brief met behoud van het proefverslag dat al op het doelpad staat.
3. Brief dan dreamkit-docs voor de beheerhandleiding met de stagingbeelden en [schermnamen](../reference/schermnamen.md#huisstijlbeheer). Gebruik 11 en 12 voor het geladen logo, 06 alleen voor de kleurvergelijking.
4. Overschrijf deze handoff voor het volgende startbare werk of de wachtende vervolgstap en behoud open punten.

## Doorgeefblok

- **Item 9, link in de editor. Wacht op: DKD-46.** Zodra Docs de pagina voor redacteuren meldt, zie [TODO](TODO.md). Uitvoer, tier `workhorse`.

### Beheer van de host

- Lezen, deployen, stoppen en starten in Coolify kan zonder Touch-ID met de agenttoken, zie `bolster-admin/scripts/coolify/README.md`. App-UUID `9yetlddfnze4ewi8hf65yggw`. Een instelling wijzigen, zoals de SHA of een runtimevariabele, vraagt het beheertoken en Touch-ID.
- De containerlog lees je met `bolster-admin/scripts/coolify/ssh.sh`, container `9yetlddfnze4ewi8hf65yggw-app-1` en `9yetlddfnze4ewi8hf65yggw-db-1`.
- In `/data/coolify/proxy/image-creator-staging.htpasswd` staat alleen `beheer`. `deelnemer-a` en `-b` zijn op 20 december weggehaald. Beide oude toegangen gaven om 19:50 UTC `401`. De WordPress-toegang staat in `~/.local/state/dk801-proef/` tot Dreamkit die met DK-836 opruimt. De review van PR #15 zette nog twee proefbeelden op `wortelschot`; DK-836 dekt die.

## Terugkeer-check

- [ ] **DKI-26** Mac. Meld je met Dreamkit ID aan bij Huisstijl van Dreamkit. Kies Nieuw profiel, vul de Dreamkit-kleuren en lettertypen in en publiceer de eerste revisie. Open Beeld maken en ververs. Klopt als: de voorbeeldkaart toont de gekozen kleuren en lettertypen. De eerste wachtwoordvraag is voor de besloten stagingomgeving. De toegang staat op je Mac in `~/.local/state/dki-3-staging/beheer.toegang` als naam:wachtwoord.
      Link: https://beeldmaker-staging.dreamkit.eu/projects/dreamkit/huisstijl

## Extra van Jaap
