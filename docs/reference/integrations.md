# Integraties en eigenaarschap

| Onderdeel       | Eigenaar                  | Aansluiting en bewijs                                                                                                                                                                                                                                                    |
| --------------- | ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Dreamkit ID     | Dreamkit Auth             | Eigen client bij de bestaande issuer. Toets login, teamscheiding, juiste grant en intrekking voordat de app open gaat.                                                                                                                                                   |
| Portal          | Dreamkit Portal           | Gebruik het bestaande launchpadpatroon met een projectgereedschap. Toets dat een bevoegd project zonder website ook een werkende ingang heeft. Portal is geen sessieproxy.                                                                                               |
| Docs            | Dreamkit Docs             | Begin met de taak 'Maak een afbeelding in huisstijl' en een korte uitleg voor de beheerder over bron en profielen. Toets de help-link en instructies met de werkende pilot voordat ze publiek worden.                                                                    |
| WordPress       | Dreamkit                  | Dunne ingang vanuit Media, die de beeldmaker in een eigen venster opent. De pagina slaat het beeld op als gewone bijlage via de Media REST API, met alt-tekst. Zie het [exportcontract](cms-export.md). Het CMS houdt het uiteindelijke bestand.                         |
| Mycel           | Mycel                     | Eigen CMS-pagina onder Media met de bestaande mediasessie en upload. Ze gebruikt eerst hetzelfde [exportcontract](cms-export.md) als WordPress. Een gedeelde editor binnen het CMS, met themawaarden, logo en gekozen media van de actuele tenant, volgt later (DKI-13). |
| Directus        | Beheerder van het project | Als bron via een afgesproken profielcollectie of zonder connector via een beheerd profiel. Media-export is een apart, later te toetsen contract.                                                                                                                         |
| Video en Slides | Betrokken productrepo's   | Valideer een voorbeeldprofiel met bestaande themevelden. Zodra het profiel stabiel is, leest een adapter een vastgepinde revisie en maakt de eigen template-uitvoer.                                                                                                     |

Lees het Portal-referentiedocument `dreamkit-portal/docs/reference/LAUNCHPAD.md` en het Mycel-contract `mycel/docs/reference/theme.md`. Mycel heeft al een eigen share-cardrenderer en uploadpad. Voor WordPress is de bestaande OG-service inspiratie voor rendering. Een campagnebeeld blijft privé in de beeldmaker tot de redacteur een expliciete export kiest.

## Uitrolvolgorde

1. Bouw de lokale renderproef met fixtures en een echte download.
2. Stem project- en grantkoppeling af met Portal en Dreamkit Auth, en de invoer- en exportvelden met Mycel. Leg per repo de eigenaar en een af te nemen contractproef vast.
3. Proef de werkende sessie en CMS-overdracht op staging met twee voorbeeldorganisaties, waaronder een organisatie zonder site. Voeg Docs toe vanuit die doorlopen taak. WordPress krijgt een eigen kleine proef.
4. Gebruik voor DKI-3 het [stagingroutecontract van DKI-6](staging-auth-routes.md) en het [draaiboek voor staging](staging-app.md). Dreamkit Auth leverde de aparte stagingclient in DKA-87.
5. Richt voor de livegang de productiehost, productieclient, Plausible, Coolify en beheerde backups voor Postgres en objectopslag in. Inventariseer bestaande registraties en het sleutelregister en bevestig de productiehost vóór registratie van callbacks.
