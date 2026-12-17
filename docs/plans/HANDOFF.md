**Rol:** uitvoer

# Uitvoer item 9, beelden en schermnamen voor de handleiding (DKI-9), tier workhorse

Uitvoerwerk op de MacBook, met Jaap erbij voor één Touch-ID. Dreamkit Docs wacht hierop om de handleiding voor redacteuren te schrijven.

## Stand bij vertrek

17 december 2026. PR #12 is gemerged en uitgerold: staging draait sinds 10:26 UTC `d47ba943fd0c4ee79909c051c5f9e6f3249bf600` en de probe slaagt. Bestemmingen: `proefatelier` en `proefcollectie` op Mycel, `wortelschot` op WordPress. Op de host heeft alleen `beheer` toegang. Er zijn geen proefaccounts in Dreamkit ID. De vorige Mycel-uitnodigingen zijn gebruikt, en Mycel ruimt de oude proefgebruikers op (MY-353).

## Opdracht

1. Claim item 9 in `TODO.md`. Lees DKI-9 (`dreamkit-image-creator--from--dreamkit-docs--2026-12-15.md`, geadopteerd, in `_meta/briefings/done/2026-12/`).
2. Vraag `mycel` met een briefing om twee nieuwe uitnodigingen met de rol Auteur, pas na het opruimen uit MY-353: `jaapstronks+proef-beeldmaker-atelier@bureaubolster.nl` op `proefatelier` en `jaapstronks+proef-beeldmaker-collectie@bureaubolster.nl` op `proefcollectie`. Een uitnodiging werkt voor één account.
3. Doe intussen wat zonder accounts kan: een script dat de beelden maakt, op basis van `e2e/staging/`, met de restpunten die bij item 9 staan. Oefen met `--rehearse`; dat zet wel proefbeelden in Media van `wortelschot`. Verzamel de schermnamen en labels uit de code.
4. Zijn de uitnodigingen er, maak dan `deelnemer-a` en `deelnemer-b` op de host ([draaiboek § 2](../reference/staging-app.md#2-voorbereiden)) en draai het script één keer onder `image-creator-proefaccounts.py run --` van Auth. Gebruik voor WordPress `wortelschot` met `~/.local/state/dk801-proef/wortelschot-redacteur.toegang`. Leg per beeld versie, route, rol en stap vast. Haal daarna beide deelnemers van de host en controleer dat hun oude toegang `401` geeft.
5. De tegel in Portal staat alleen op productie en alleen voor wie de rol heeft. Lukt een beeld daarvan niet met de proefaccounts, meld dat dan aan Docs en maak geen Portal-gebruikers.
6. Lever aan `dreamkit-docs` met een briefing. Meld daarin dat het beheer van de huisstijl nog niet bestaat (item 17). Registreer het bewijs op DKI-9 pas als het aan de criteria voldoet. Daarna mag Dreamkit het account op `wortelschot` verwijderen (DK-832).
7. Open een PR voor de wijzigingen in de repo. Overschrijf deze handoff met de review-en-merge-sessie voor die PR, tier `workhorse`, en neem het doorgeefblok over.

## Doorgeefblok

- **Items 17 en 18.** Eerst een bouwbrief. Overleg met Jaap welke van de twee voorgaat: eigen huisstijl (17) of fotolayout (18).

### Beheer van de host

- Lezen, deployen, stoppen en starten in Coolify kan zonder Touch-ID met de agenttoken, zie `bolster-admin/scripts/coolify/README.md`. App-UUID `9yetlddfnze4ewi8hf65yggw`. Een instelling wijzigen, zoals de SHA, vraagt het beheertoken en Touch-ID.
- De containerlog lees je met `bolster-admin/scripts/coolify/ssh.sh`, container `9yetlddfnze4ewi8hf65yggw-app-1`.
- In `/data/coolify/proxy/image-creator-staging.htpasswd` staat alleen `beheer`. De WordPress-accounts staan in `~/.local/state/dk801-proef/`.

## Terugkeer-check

Geen open punten.

## Extra van Jaap
