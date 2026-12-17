---
schema: dashdoc/1
id: dreamkit-image-creator-item-17-keuzes
title: 'Huisstijlbeheer: vier keuzes voor item 17'
kind: besluit
summary: De bouwbrief voor huisstijlbeheer in de beeldmaker ligt klaar. Vier keuzes bepalen de omvang van de eerste versie en welke organisatie als eerste echt meedoet. Bij alle vier een advies.
recipients: [jaap]
source:
  repo: dreamkit-image-creator
  path: docs/plans/item-17-keuzes.md
assets: []
questions:
  - id: fonts
    kind: choice
    text: 'Fonts in de eerste versie?'
    options: ['Alleen de catalogus met open fonts (advies)', 'Ook eigen fontbestanden met licentie']
  - id: logo
    kind: choice
    text: 'Logo in de eerste versie?'
    options: ['Later, met de fotolayout van item 18 (advies)', 'Nu al uploaden en bewaren']
  - id: beheerder
    kind: choice
    text: 'Wie mag de huisstijl van een organisatie wijzigen?'
    options:
      ['Een aparte beheerrol die Bolster toekent (advies)', 'Iedere redacteur van het project']
  - id: eerste
    kind: choice
    text: 'Welke organisatie zet als eerste haar echte huisstijl erin?'
    options:
      ['Dreamkit zelf, met jou als beheerder (advies)', 'Een klant; noem welke in de toelichting']
  - id: anders
    kind: text
    text: 'Nog iets dat anders moet in de opzet?'
---

<Lead>
Een beheerder kan straks per project een huisstijl invullen, een voorbeeld zien, vergelijken met wat nu live staat en een nieuwe versie publiceren. Redacteuren krijgen die versie bij hun volgende beeld, zonder codewijziging of uitrol. De bouw kan starten op basis van de vier adviezen hieronder. Wijk je ergens af, dan past de bouwer de omvang aan.
</Lead>

<Callout tone="recommendation" title="Neem alle vier de adviezen over">
Dat geeft de kleinste eerste versie die toch een echte organisatie bedient: open fonts, geen logo, een aparte beheerrol en Dreamkit als eerste organisatie. Logo, eigen fonts en import uit WordPress volgen als eigen stappen.
</Callout>

<Facts>
<Fact label="Wat er gebouwd wordt">
Beheerschermen per project, opslag van concepten en gepubliceerde versies in een database, en een projectlijst in configuratie in plaats van code.
</Fact>
<Fact label="Wie bouwt">
De workhorse. Een aparte flagship-sessie keurt goed en merget, want het gaat over wie bij welke huisstijl mag.
</Fact>
<Fact label="Werk elders">
Dreamkit Auth maakt de nieuwe beheerrol aan. Portal hoeft niets te veranderen.
</Fact>
</Facts>

## 1. Fonts

De beeldmaker krijgt dezelfde lijst lettertypen als Mycel: dertien open fonts (onder andere Inter, Raleway, Poppins, Source Sans 3 en Zilla Slab). Dat zijn de fonts die de Dreamkit-sites nu gebruiken, dus een bestaande klant vindt de eigen letters terug. Een eigen fontbestand, zoals een gekocht commercieel font, vraagt opslag voor bestanden en een vastgelegde licentie per medium. Een webfontlicentie dekt namelijk vaak geen beelden die je downloadt en deelt.

<Columns count="2" framed="true">
<Column title="Alleen de catalogus" recommended="true">
Geen licentievragen, geen bestandsopslag. Een organisatie met een commercieel font kiest het dichtstbijzijnde open font tot eigen fonts er zijn.
</Column>
<Column title="Ook eigen fontbestanden">
Past bij organisaties met een gekocht font. Kost een uploadroute, objectopslag en een licentiecontrole per medium (beeld, video, slides).
</Column>
</Columns>

<Question id="fonts" />

## 2. Logo

De editor maakt nu alleen tekst op een kleurvlak. Er is nog geen plek waar een logo staat. Die komt met de fotolayout van item 18. Een logo nu al uploaden betekent bewaren zonder te gebruiken, plus objectopslag die er anders pas met item 18 hoeft te komen.

<Columns count="2" framed="true">
<Column title="Later, met item 18" recommended="true">
Het logo komt tegelijk met de layout die het plaatst. Dan zie je meteen of het goed staat.
</Column>
<Column title="Nu al uploaden">
Een organisatie levert alles in één keer aan. Je ziet het logo nog nergens terug.
</Column>
</Columns>

<Question id="logo" />

## 3. Wie mag de huisstijl wijzigen?

Een redacteur heeft nu de rol `image-creator:<project>` in Dreamkit ID. Voor beheer komt er een tweede rol bij, `image-creator-brand:<project>`, naar het patroon van `wp-admin` en `wp-editor` bij WordPress. Bolster kent die toe als de organisatie erom vraagt, net als nu de redacteursrol. Ook Bolster zelf krijgt geen stille toegang: wie helpt, krijgt de rol expliciet en tijdelijk.

<Columns count="2" framed="true">
<Column title="Aparte beheerrol" recommended="true">
Een vrijwilliger die een beeld maakt, kan niet per ongeluk de kleuren van de hele organisatie wijzigen. Kost één briefing aan Dreamkit Auth.
</Column>
<Column title="Iedere redacteur">
Geen nieuwe rol en geen Auth-werk. Wel kan iedereen met de beeldmaker de huisstijl veranderen voor alle collega's.
</Column>
</Columns>

<Question id="beheerder" />

## 4. De eerste echte organisatie

Item 17 is pas af als de huisstijl van een echte organisatie via de schermen in de editor staat. Dreamkit zelf is de makkelijkste eerste: geen klantcontact, jij bent de beheerder, en de marketing kan de beelden echt gebruiken. Wel staan de Dreamkit-fonts (Bricolage Grotesque en Funnel Sans) niet in de Mycel-lijst. Die twee open fonts komen er dan bij. Een klant als eerste vraagt een gesprek via de klantrepo en een beheerder aan hun kant.

<Columns count="2" framed="true">
<Column title="Dreamkit zelf" recommended="true">
Snel en zonder afhankelijkheid van een klant. Twee fonts erbij in de catalogus.
</Column>
<Column title="Een klant">
Meteen een echte gebruiker. Vraagt klantcontact, een beheerder bij de klant en een project bij Dreamkit Auth en Portal.
</Column>
</Columns>

<Question id="eerste" />

<Question id="anders" />

<Disclosure title="Wat bewust buiten deze versie blijft">
Import uit WordPress, Mycel of Directus, het wisselen van bron, aansluiting op Slides en video, en het bewaren van ontwerpen met de huisstijlversie erbij. Import uit WordPress is waarschijnlijk de eerste vervolgstap, omdat de meeste klanten daar hun kleuren en fonts al hebben.
</Disclosure>
