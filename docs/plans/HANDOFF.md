**Rol:** uitvoer

# DKI-4 stap D, stagingproef met accounts

Uitvoerwerk voor de workhorse, op de MacBook met Jaap erbij voor één Touch-ID.

## Stand bij vertrek

16 december 2026. Staging draait besloten op `6afed2a9a6ef37d56426b94ce8479265c6364da1`, met per project een Mycel- en een WordPress-bestemming. De Compose op de host is gecontroleerd en de probe slaagt voor `beheer`, `deelnemer-a` en `deelnemer-b`.

De proef zelf kan pas met twee accounts die een beeldmakerrol hebben. Auth heeft daarvoor één commando geleverd (DKA-107, terugbriefing DKI-19). Wat zonder die accounts te bewijzen was, staat in de [bouwbrief](briefs/dki-4-beeld-naar-cms.md#stagingproef).

## Opdracht

1. Lees de briefing van Auth met het commando. Werk de branch `dki-4-stagingproef` bij met `main`. Koppel `revoke` in `e2e/staging/run.ts` aan de manier om de rol van A in te trekken.
2. Oefen met `npm run build && node e2e/staging/run.ts --rehearse`. Dat maakt geen accounts en zet wel nieuwe proefbeelden in Media van beide WordPress-sites.
3. Draai de proef met het commando van Auth en `node e2e/staging/run.ts`. **Een Mycel-uitnodiging werkt voor één account, dus stop de run niet na een fout.** Repareer `e2e/staging/steps.ts` en schrijf de stapnaam naar `.scratch/dki-4/next`, of `klaar` om te stoppen. Na een fout wacht het script veertig minuten. De stappen voor Mycel en `rol-weg` zijn nog nooit gedraaid, reken daar dus op een reparatie.
4. Stop daarna de app in Coolify. Controleer dat beide CMS'en en de opgeslagen beelden blijven werken, start de app weer en draai de probe.
5. Leg per rij van de stagingproef SHA, tijd en uitkomst vast in de bouwbrief. Open een PR met het script en de uitkomst.
6. Geslaagd: registreer het bewijs op DKI-14 en DKI-15 met `briefings.sh evidence` en `close … --outcome delivered`. Beide zijn geadopteerd op TODO-item 4 en staan in `done/`. Meld de uitkomst met een briefing aan `dreamkit`, dan verwijderen zij de proefaccounts en de site `beeldproef` (DK-819). Vraag daarin om de site pas te verwijderen als item 16 is uitgerold, en om ook de proefbeelden op `wortelschot` te wissen. Vraag `mycel` om de twee proefgebruikers en de proefbeelden op te ruimen. Een fout in een CMS gaat als aparte briefing naar `mycel` of `dreamkit`.
7. Haal `deelnemer-a` en `deelnemer-b` uit het wachtwoordbestand op de host en verwijder hun toegangsbestanden, zie [§ 2 van het draaiboek](../reference/staging-app.md#2-voorbereiden).
8. Overschrijf deze handoff met het vervolg: de review van de PR, daarna item 16 en item 9. Neem de rest van het doorgeefblok over.

## Doorgeefblok

### Kan los van de proef

Voor item 17 (eigen huisstijl) en item 18 (fotolayout) is eerst een bouwbrief nodig. Die kan een sessie schrijven zonder op DKA-107 te wachten. Overleg eerst met Jaap welke van de twee voorgaat.

### Beheer van de host

- Lezen en deployen in Coolify kan zonder Touch-ID met de agenttoken, zie `bolster-admin/scripts/coolify/README.md`. Een instelling wijzigen, zoals de SHA, vraagt het beheertoken en Touch-ID.
- De containerlog lees je met `bolster-admin/scripts/coolify/ssh.sh`, container `9yetlddfnze4ewi8hf65yggw-app-1`.
- De WordPress-accounts staan in `~/.local/state/dk801-proef/`, de proxytoegang in `~/.local/state/dki-3-staging/`. Het proefscript leest beide zelf.

### Telling in Media

Na de oefening van 16 december staan er vier items op `beeldproef` en drie op `wortelschot`. Op Mycel stonden er drie op `proefatelier` en één op `proefcollectie`. Het script telt zelf vanaf wat er staat.

### Handleiding voor Docs

TODO-item 9 (DKI-9). Start pas als de stagingproef van DKI-4 voor beide CMS'en is geslaagd.

## Terugkeer-check

Geen open punten.

## Extra van Jaap
