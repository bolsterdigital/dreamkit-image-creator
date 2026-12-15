---
schema: dashdoc/1
id: dreamkit-image-creator-huisstijl
title: Eén huisstijl voor beeld, video en slides
kind: voorstel
summary: Leg per huisstijlprofiel één bron vast. Een gedeelde catalogus publiceert versies die de beeldmaker, video-editor en Deckyard kunnen gebruiken, ook zonder Dreamkit- of Mycel-site.
recipients: [jaap]
source:
  repo: dreamkit-image-creator
  path: docs/plans/huisstijlen-voor-dreamkit-editors.md
assets: []
questions: []
---

<Lead>
Laat de editors dezelfde gepubliceerde huisstijl lezen. Waar het team wijzigingen maakt, kan per project verschillen. Voor een Mycel-klant kan dat het sitethema zijn. Voor een Directus-project kan het een collectie in Directus of een beheerd profiel in Dreamkit zijn.
</Lead>

## Waar staat wat?

<Facts>
<Fact label="Eén bron">
Per profiel kiest de beheerder één plek waar wijzigingen worden gedaan. Dat kan Mycel, WordPress, Directus of handmatige invoer zijn.
</Fact>
<Fact label="Gedeelde catalogus">
De catalogus bewaart de gepubliceerde versies en de bijbehorende toegestane fonts en logo’s. Begin als afgebakende module bij de beeldmaker.
</Fact>
<Fact label="Portal">
De ingang voor projecttoegang en beheer. Een project kan een beeldmaker en een huisstijl hebben zonder website.
</Fact>
</Facts>

## Wat delen de editors?

Begin met titel- en bodylettertype, gewichten, voor- en achtergrondkleuren en optioneel een logo. De beeldmaker gebruikt die velden bijvoorbeeld voor een socialkaart. De video-editor vertaalt ze naar titelschermen en de slides-editor naar de stijl van een presentatie. Iedere editor houdt zelf bij welke layout of animatie is gekozen.

Een ontwerp bewaart welke profielversie het gebruikte. Als een organisatie later haar kleuren wijzigt, kan een redacteur een bestaand ontwerp opnieuw exporteren in de oorspronkelijke stijl of bewust bijwerken naar de nieuwe versie.

## Hoe werkt dit voor een project zoals Vers Beton?

Maak een zelfstandig project in Dreamkit. Als Directus al de plek is waar de organisatie haar huisstijl beheert, publiceert een adapter de relevante velden als profiel. Anders vult een beheerder hetzelfde profiel rechtstreeks in. De beeldmaker, video-editor en Deckyard krijgen in beide gevallen dezelfde velden. Aanleveren aan de Directus-mediabibliotheek is een aparte keuze, los van waar de huisstijl vandaan komt.

## Eerste proef

De scaffold heeft twee fictieve profielen met dezelfde structuur. De eerste bouwopdracht maakt daaruit met één layout twee verschillende socialkaarten. Daarna kan de volgende sessie het conceptcontract naast de echte eisen van Mycel, Slides en de video-editor leggen. Dan blijkt welke velden nodig zijn voordat de eerste vaste versie wordt gepubliceerd.
