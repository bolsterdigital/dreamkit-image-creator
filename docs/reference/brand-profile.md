# Huisstijlprofielen

Een project kan meerdere profielen hebben, bijvoorbeeld de organisatiehuisstijl en een campagnevariant. Een profiel heeft één bevoegde bron en één stabiel ID, onafhankelijk van een domeinnaam of site. Een project kan zonder site bestaan.

## Bron, opslag en consumptie

- **Bron** is waar een beheerder corrigeert. Een Mycel-site kan haar effectieve thema en logo leveren via een adapter. Een oudere WordPress-site kan uit Wings-tokens en het ingestelde logo worden geïmporteerd. Directus kan een beheerde collectie leveren. Voor een project zonder geschikte CMS-bron kan een bevoegde beheerder in Dreamkit een profiel invullen of importeren.
- **Opslag** is een kleine profielcatalogus. Begin als afgebakende module van de beeldmaker, met Postgres voor projectkoppelingen, bronverwijzingen en onveranderlijke profielrevisies, en objectopslag voor gelicentieerde fonts en logo’s. Dit is de voorgestelde productieopzet. In de scaffold leven alleen synthetische fixtures.
- **Portaal** biedt een ingang om bron, project en profiel te beheren. Projecttoegang en producttoegang volgen het afgesproken Portal/Dreamkit ID-contract. De bronconnector en profielcatalogus blijven los van de Portal-database.
- **Editors** kiezen een gepubliceerd profiel en bewaren ID én revisie bij elk ontwerp. Dezelfde snapshot en dezelfde font- en logobestanden blijven beschikbaar binnen de bewaartermijn. Een bronwijziging maakt een nieuwe revisie. Bestaand werk kan die versie bewust overnemen.
- **Bronwissel** is een expliciete beheerhandeling. Gebruik een voorbeeldweergave en een vergelijk vóór publiceren. Bij uitval van een gekoppelde bron blijft de laatste geldige revisie beschikbaar. Een import mag geen stille wijzigingen in commerciële fonts, kleuren of logo’s introduceren.

## Draagbare kern

De voorlopige versie `dreamkit.brand-profile/draft-1` is uitvoerbaar in `src/lib/brand/profile.ts`. Ze bevat profiel-ID en revisie, voor- en achtergrondparen, een titel- en bodyfont en een optioneel logo. Een font verwijst naar de gedeelde catalogus of een beheerd bestand. Assets verwijzen naar een ID en inhoudshash. De applicatie moet nog afdwingen dat de ingelogde gebruiker toegang heeft, dat alle bestanden bij hetzelfde project horen en dat de rechten gebruik voor het bedoelde medium toelaten. Een leesbare kleurencombinatie en geldige fontgewichten worden bij het publiceren van een profiel getoetst.

De profielcatalogus houdt bron, bevoegdheden en syncstatus server-side. Een gepubliceerd profiel bevat geen credentials, download-URL’s met tokens of templates. Ieder product vertaalt de gedeelde rollen naar eigen vormen. Slideovergangen, ondertitelposities en websitehoeken blijven productinstellingen. Voeg een veld pas toe aan de gedeelde kern als meerdere toepassingen het nodig hebben. Beproef compatibiliteit met Dreamkit Slides/Deckyard en de bedoelde video-editor vóór de eerste stabiele contractversie.

## Voorbeeld zonder Dreamkit- of Mycel-site

Een project zoals Vers Beton kan een eigen project-ID en huisstijlprofiel hebben. Als de organisatie kleuren, fonts en logo’s al in een Directus-collectie beheert, leest een adapter die collectie. Anders volstaat een beheerd profiel met dezelfde structuur. Een beeld- of video-editor ziet in beide gevallen hetzelfde profiel per revisie. Een eventuele Directus-media-export volgt later als aparte bestemming. Er is geen klantdata gebruikt in de scaffold.
