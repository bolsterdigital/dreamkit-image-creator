# TODO

Claim werk vóór uitvoering. Top-down prioriteit. Budget 300 regels. Afgerond gaat naar `done/register.md`.

## Claimbord

Geen actieve claims.

## Open werk

### 9. De editor linkt nog niet naar de handleiding voor redacteuren [workhorse]

Wacht op: DKD-46. Docs heeft de [27 beelden en schermnamen](../reports/dki-9-handleiding/beelden.md) uit DKI-9.

**Wat is er aan de hand:** redacteuren kunnen vanuit de editor nog geen uitleg vinden. Docs heeft https://docs.dreamkit.eu/handleidingen/nl/beeldmaker-afbeelding-in-huisstijl/ gereserveerd. De publicatie is nog niet bevestigd.

**Goed gedaan:** na bevestiging krijgt de editor een onderstreepte tekstlink naar de handleiding waar een redacteur uitleg zoekt. Het adres bevat geen sessie- of projectgegevens. Werk de schermnamen en browserproeven bij.

**Klaar als:** de link op staging staat en een browserproef bevestigt dat hij naar de gepubliceerde pagina leidt.

### 5. De beeldmaker draait alleen op besloten staging [workhorse]

**Wat is er aan de hand:** twee proefprojecten en Dreamkit staan achter een extra wachtwoord. De [hostproef](../reference/staging-host.md#5-uitgevoerde-proef-op-15-december-2026) en loginproef zijn geslaagd. Productieadres, productieclient en gebruiksmeting ontbreken.

**Goed gedaan:** werk met de skill `livegang` [stap 5](../reference/integrations.md#uitrolvolgorde) uit voor domein, Coolify, client en callback, geheimen, Plausible, meldingen en terugweg. Regel een beperkte databaserol in plaats van de superuser op staging, kies opslag voor lettertypen en logo’s en toets [back-up en herstel](../reference/staging-app.md#7-database-eerste-vulling-back-up-en-terugzetten).

**Klaar als:** het draaiboek is uitgevoerd, de probe groen is op productie en een echte redacteur zich daar heeft aangemeld en een beeld heeft gedownload.

### 22. Een eigen lettertype of logo kan niet meer weg [flagship-review]

Bij de eerste vraag of bij de opslagkeuze van item 5. De migratie wijzigt de verwijderbeveiliging van bestanden en kan bij een fout revisies onbruikbaar maken.

**Wat is er aan de hand:** een verkeerd bestand of een upload met verlopen licentie blijft staan. De combinatie van naam en gewicht blijft bezet. Eigen lettertypen laat niet zien welk bestand de browser niet kan lezen.

**Goed gedaan:** beheerders kunnen ongebruikte bestanden van hun eigen project verwijderen. Bij gebruik zien ze welk profiel het bestand nodig heeft. Markeer onleesbare lettertypen bij de betreffende upload.

**Klaar als:** tests voor logo’s en lettertypen verwijdering toestaan bij ongebruikte bestanden en weigeren bij verwijzingen in concepten of revisies en bij toegang vanuit een ander project. Een aparte test wijst het onleesbare lettertype aan.

## Recently done

- 2026-12-21, item 17 en DKI-26. Jaap bevestigde de eerste gepubliceerde [Dreamkit-huisstijl in de editor](done/item-17-huisstijl.md#eerste-echte-huisstijl-op-21-december-2026). Beheerhandleiding overgedragen via DKD-48.

- 2026-12-20, item 17, [PR #20](https://github.com/bolsterdigital/dreamkit-image-creator/pull/20). Dreamkit staat op [staging](../reference/staging-app.md) zonder CMS-bestemming.
- 2026-12-20, item 17. [Stagingproef met twee proefprojecten](done/item-17-huisstijl.md) geslaagd, inclusief logo en fotokaart.
- 2026-12-19, DKI-23 en DKI-24. [dreamkit-image-editor@0.1.0](../reports/dki-23/acceptatie.md#publicatie-19-december-2026) gepubliceerd onder MIT en geverifieerd. Mycel heeft MY-369 naast MY-367.
- 2026-12-18, item 13. [Bouwbrief ingebouwde Mycel-editor](done/item-13-mycel-editor.md) afgerond.
