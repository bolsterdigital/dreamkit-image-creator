**Rol:** stuur

# Review-en-merge PR #12, tier flagship-review

Review [PR #12](https://github.com/bolsterdigital/dreamkit-image-creator/pull/12) (item 16) als onafhankelijke flagship-sessie, merge bij akkoord en rol uit. Dreamkit wacht hierop om de tijdelijke site te verwijderen (DK-832).

## Stand bij vertrek

17 december 2026. PR #12 haalt `beeldproef` uit `IMAGE_CREATOR_DESTINATIONS` en laat het proefscript met één WordPress-site werken. Head-SHA bij openen: `d47ba94`. De uitvoerder controleerde `grep`, `docker compose config` met `readDestinations` (drie bestemmingen), `npm run verify` en `node e2e/staging/run.ts --rehearse` (vijf stappen geslaagd, `alleen-download` voor beide projecten). De repetitie zette drie proefbeelden in Media van `wortelschot`. Staging draait nog `6afed2a9`.

## Opdracht

1. Review de diff tegen item 16 in `TODO.md` en § 1 van het [draaiboek](../reference/staging-app.md). Let op: alleen de origin van `beeldproef` mag eruit, en de JSON moet geldig blijven. Herhaal zelf wat je nodig hebt van de controles in de PR-body.
2. Leg het oordeel met de beoordeelde head-SHA vast als PR-review. Bij akkoord en groene checks: merge alleen die SHA (`gh pr merge 12 --merge --match-head-commit <sha>`) en draai daarna `merge-housekeeping`.
3. Rol uit volgens het draaiboek, § 2 stap 3 tot en met § 3. Zet in Coolify de goedgekeurde head-SHA, zoals bij PR #10 (staging draait de head-SHA `6afed2a9`, niet de merge-commit). Controleer vooraf dat `git diff <sha> origin/main -- deploy/` leeg is, en na de start dat `docker-compose.yaml` in de appmap op de host geen `beeldproef` meer noemt.
4. Draai de probe: `node scripts/staging.ts <sha>`, met de toegang uit `~/.local/state/dki-3-staging/beheer.toegang`. Exitcode 1 betekent stoppen en herstellen volgens § 5.
5. Controleer dat `grep beeldproef deploy/staging/compose.yaml` op `main` niets geeft. Werk de stand in het draaiboek bij (SHA, tijd, review), zet item 16 in `done/register.md` en maak het claimbord vrij.
6. Zet een `note` met de SHA en de uitroltijd op DK-832, zodat Dreamkit de site kan verwijderen: `~/.claude/bin/meta briefings.sh note dreamkit--from--dreamkit-image-creator--2026-12-17.md --text "…"`.
7. Overschrijf deze handoff met de volgende opdracht uit het doorgeefblok, en neem het doorgeefblok over.

## Doorgeefblok

- **Item 9** [workhorse], startbaar (DKI-9). Voor de beelden van de redacteursroute zijn nieuwe accounts via het commando van Auth nodig (één Touch-ID), twee nieuwe Mycel-uitnodigingen voor dezelfde adressen (aanvragen bij `mycel`) en nieuwe deelnemerstoegang op de host (draaiboek § 2: stop en start met zes seconden ertussen, daarna oude toegang `401`). Gebruik voor WordPress `wortelschot`. Het account daar blijft staan tot DKI-9 geleverd is (afspraak in DK-832). De restpunten van het proefscript staan bij het item.
- **Items 17 en 18.** Eerst een bouwbrief. Overleg met Jaap welke van de twee voorgaat: eigen huisstijl (17) of fotolayout (18).

### Beheer van de host

- Lezen, deployen, stoppen en starten in Coolify kan zonder Touch-ID met de agenttoken, zie `bolster-admin/scripts/coolify/README.md`. App-UUID `9yetlddfnze4ewi8hf65yggw`. Een instelling wijzigen, zoals de SHA, vraagt het beheertoken en Touch-ID.
- De containerlog lees je met `bolster-admin/scripts/coolify/ssh.sh`, container `9yetlddfnze4ewi8hf65yggw-app-1`.
- In `/data/coolify/proxy/image-creator-staging.htpasswd` staat alleen `beheer`. De WordPress-accounts staan in `~/.local/state/dk801-proef/`.

## Terugkeer-check

Geen open punten.

## Extra van Jaap
