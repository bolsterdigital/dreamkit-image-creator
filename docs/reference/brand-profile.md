# Huisstijlprofielen

Een project kan meerdere profielen hebben, bijvoorbeeld de organisatiehuisstijl en een campagnevariant. Een profiel heeft één bevoegde bron en één stabiel ID, onafhankelijk van een domeinnaam of site. Een project kan zonder site bestaan.

## Bron, opslag en consumptie

- **Bron** is waar een beheerder corrigeert. Een Mycel-site kan haar effectieve thema en logo leveren via een adapter. Een oudere WordPress-site kan uit Wings-tokens en het ingestelde logo worden geïmporteerd. Directus kan een beheerde collectie leveren. Voor een project zonder geschikte CMS-bron kan een bevoegde beheerder in Dreamkit een profiel invullen of importeren.
- **Opslag** is een kleine profielcatalogus. Begin als afgebakende module van de beeldmaker, met Postgres voor projectkoppelingen, bronverwijzingen en onveranderlijke profielrevisies, en objectopslag voor gelicentieerde fonts en logo’s. Items 17 en 18 bouwden de catalogus in Postgres, met eigen lettertypen en logo’s daarin. Voor de eerste productie-uitrol blijft die opslag in Postgres met off-site back-ups; een aparte assetbucket volgt bij aangetoonde behoefte. Zie het [productiedraaiboek](production-app.md#1-doel-en-uitgangspunten) en [Catalogus in de beeldmaker](#catalogus-in-de-beeldmaker-item-17).
- **Portaal** biedt een ingang om bron, project en profiel te beheren. Projecttoegang en producttoegang volgen het afgesproken Portal/Dreamkit ID-contract. De bronconnector en profielcatalogus blijven los van de Portal-database.
- **Editors** kiezen een gepubliceerd profiel en bewaren ID én revisie bij elk ontwerp. Dezelfde snapshot en dezelfde font- en logobestanden blijven beschikbaar binnen de bewaartermijn. Een bronwijziging maakt een nieuwe revisie. Bestaand werk kan die versie bewust overnemen.
- **Bronwissel** is een expliciete beheerhandeling. Gebruik een voorbeeldweergave en een vergelijk vóór publiceren. Bij uitval van een gekoppelde bron blijft de laatste geldige revisie beschikbaar. Een import mag geen stille wijzigingen in commerciële fonts, kleuren of logo’s introduceren.

## Draagbare kern

De voorlopige versie `dreamkit.brand-profile/draft-1` is uitvoerbaar in `packages/image-editor/src/brand/profile.ts`. Ze bevat profiel-ID en revisie, voor- en achtergrondparen, een titel- en bodyfont en een optioneel logo. Een font verwijst naar de gedeelde catalogus of een beheerd bestand. Assets verwijzen naar een ID en inhoudshash. De applicatie moet nog afdwingen dat de ingelogde gebruiker toegang heeft, dat alle bestanden bij hetzelfde project horen en dat de rechten gebruik voor het bedoelde medium toelaten. Een leesbare kleurencombinatie en geldige fontgewichten worden bij het publiceren van een profiel getoetst.

De profielcatalogus houdt bron, bevoegdheden en syncstatus server-side. Een gepubliceerd profiel bevat geen credentials, download-URL’s met tokens of templates. Ieder product vertaalt de gedeelde rollen naar eigen vormen. Slideovergangen, ondertitelposities en websitehoeken blijven productinstellingen. Voeg een veld pas toe aan de gedeelde kern als meerdere toepassingen het nodig hebben. Beproef compatibiliteit met Dreamkit Slides/Deckyard en de bedoelde video-editor vóór de eerste stabiele contractversie.

## Catalogus in de beeldmaker (item 17)

Sinds item 17 staan de profielen niet meer als vaste bestanden in de code maar in Postgres, en beheert een beheerder ze in de beeldmaker zelf (schermen in [Schermnamen en labels](schermnamen.md#huisstijlbeheer)). Code: `src/lib/server/brands.ts`, schema in `src/lib/server/db/migrations.ts`.

- **Tabellen.** `brand_profiles` (ID, project, volgorde, archief), `brand_profile_drafts` (het concept met een versienummer tegen gelijktijdig opslaan), `brand_profile_revisions` (elke gepubliceerde revisie als volledig draft-1-document, met tijd en naam van wie publiceerde) en `brand_fonts` (eigen lettertypen). Revisies en lettertypen veranderen nooit: een trigger weigert `UPDATE` en `DELETE`.
- **Publiceren** toetst het schema, het contrast van elk kleurpaar (minimaal 4,5:1), of elk gewicht in de catalogus of als eigen bestand bestaat en of het lettertype bij het project hoort. Een revisie zonder wijziging wordt geweigerd. Een open editor houdt de revisie die hij laadde.
- **Logo** is optioneel. Item 18 voegt de onveranderlijke projectgebonden tabel `brand_logos` toe (migratie 002). De referentie bestaat uit ID en SHA-256 van de genormaliseerde PNG, met gebruikstoestemming bij het bestand. De beheerder kiest een logo of Geen logo, ziet de achtergrond van het profiel in het voorbeeld en publiceert een revisie. De server valideert project en hash bij publicatie en levering. De browser controleert hash en leesbaarheid voor gebruik. De oude revisie en haar logo blijven beschikbaar.

### Open lettertypen

De catalogus heeft de dertien families uit Mycel (`FONT_KEYS`, met dezelfde sleutels en gewichten) plus Bricolage Grotesque en Funnel Sans voor Dreamkit zelf. De bestanden komen uit Fontsource, Latin-subset als WOFF2, en zitten in de app; de editor laadt alleen wat een gepubliceerd profiel gebruikt. Alle families staan onder de SIL Open Font License 1.1, die gebruik in beelden zonder voorwaarden toestaat.

| Sleutel               | Familie             | Gewichten               | Pakket                                     |
| --------------------- | ------------------- | ----------------------- | ------------------------------------------ |
| `inter`               | Inter               | 100–900                 | `@fontsource-variable/inter`               |
| `mycel-serif`         | Source Serif 4      | 200–900                 | `@fontsource-variable/source-serif-4`      |
| `open-sans`           | Open Sans           | 300–800                 | `@fontsource-variable/open-sans`           |
| `rubik`               | Rubik               | 300–900                 | `@fontsource-variable/rubik`               |
| `roboto`              | Roboto              | 100–900                 | `@fontsource-variable/roboto`              |
| `raleway`             | Raleway             | 100–900                 | `@fontsource-variable/raleway`             |
| `work-sans`           | Work Sans           | 100–900                 | `@fontsource-variable/work-sans`           |
| `poppins`             | Poppins             | 400, 500, 600, 700, 800 | `@fontsource/poppins`                      |
| `quicksand`           | Quicksand           | 300–700                 | `@fontsource-variable/quicksand`           |
| `gabarito`            | Gabarito            | 400–900                 | `@fontsource-variable/gabarito`            |
| `source-sans-3`       | Source Sans 3       | 200–900                 | `@fontsource-variable/source-sans-3`       |
| `zilla-slab`          | Zilla Slab          | 400, 500, 600, 700      | `@fontsource/zilla-slab`                   |
| `vesper-libre`        | Vesper Libre        | 400, 500, 700           | `@fontsource/vesper-libre`                 |
| `bricolage-grotesque` | Bricolage Grotesque | 200–800                 | `@fontsource-variable/bricolage-grotesque` |
| `funnel-sans`         | Funnel Sans         | 300–800                 | `@fontsource-variable/funnel-sans`         |

Een bereik betekent elk honderdtal daartussen. Een nieuwe familie vraagt een pakket, een regel in `src/lib/brand/fonts.ts` en `src/lib/brand/font-files.ts`, en een controle van de licentie.

### Eigen lettertypen

Een beheerder uploadt per project een eigen lettertypebestand: WOFF2, WOFF, TTF of OTF, hooguit 2 MB, één bestand per familie en gewicht. Het formaat wordt op de eerste bytes herkend, niet op naam of MIME-type. Meer controleert de server niet: of de browser het bestand echt kan lezen, toetst het beheer bij het kiezen van het bestand en in de publiceerstap, die zonder leesbaar lettertype geen knop heeft. Komt een onleesbaar bestand er toch in, dan valt in de editor alleen de huisstijl uit die het gebruikt (item 21). Bij elk bestand staan een verplichte licentietekst en de bevestiging dat de licentie gebruik in gedownloade en gedeelde beelden toestaat, met datum en naam van de uploader.

De publiceerknop is uitgeschakeld zolang de paginascripts laden. Zodra de pagina de browsercontrole kan uitvoeren, is hij bedienbaar en wacht een klik op het resultaat van de controle. Met JavaScript uitgeschakeld is het formulier rechtstreeks te gebruiken en gelden alleen de controles op de server.

- **Opslag.** De bytes staan in Postgres (`bytea`), niet in objectopslag zoals hierboven voorgesteld: bij hooguit 2 MB per bestand en een handvol bestanden per project is een tweede opslag de moeite niet waard, en zo zit alles in één dump. Herzie dat als er logo's of foto's bij komen.
- **In het profiel** wordt een eigen lettertype `face: { kind: 'asset', asset: { id, sha256 } }`, met `font-<16 hex>` als ID. De familienaam in het profiel is wat de beheerder invulde; de editor laadt het bestand onder een eigen CSS-naam (`dk-font-<id>-<bronhash>`), zodat twee bestanden met dezelfde interne naam elkaar niet vervangen.
- **Levering.** `GET /projects/<project>/fonts/<id>` geeft het bestand alleen aan wie dat project mag openen, als bijlage en met een CSP die niets toestaat. De editor controleert de SHA-256 voordat hij het bestand gebruikt.
- **Onveranderlijk.** Een bestand vervangen of verwijderen kan in deze versie niet; een nieuwe versie krijgt een andere naam of een ander gewicht. Een verwijderfunctie (alleen als geen revisie het gebruikt) is vervolgwerk.

## Voorbeeld zonder Dreamkit- of Mycel-site

Een project zoals Vers Beton kan een eigen project-ID en huisstijlprofiel hebben. Als de organisatie kleuren, fonts en logo’s al in een Directus-collectie beheert, leest een adapter die collectie. Anders volstaat een beheerd profiel met dezelfde structuur. Een beeld- of video-editor ziet in beide gevallen hetzelfde profiel per revisie. Een eventuele Directus-media-export volgt later als aparte bestemming. Er is geen klantdata gebruikt in de scaffold.

## Contractproef DKI-2

De [uitvoerbare voorbeelden](../../tests/brand-sources.test.ts) gebruiken uitsneden van vier bronnen. De catalogus levert steeds een stabiele `profileId`, de afgesproken profielnaam en het volgende revisienummer. Een CMS-versie kan helpen een wijziging te herkennen. Ze bepaalt het revisienummer niet, want bijvoorbeeld thema en logo wijzigen in Mycel onafhankelijk. De proef begint na het ophalen en verwerken van bestanden. Alle ID’s, hashes en gebruiksrechten zijn fictief.

### Herkomst per profiel

- **WordPress** gebruikt Wings Config V2 (`dreamkit@c310b8411`, `wordpress/plugins/wings-client-config-v2/includes/token-map.php`). Neem `primary_color` en `primary_text_color` als achtergrond en tekst. Koppel `heading_font_family` en `body_font_family` met hun respectieve `*_font_weight` aan bekende catalogusvarianten. De proef kent uitsluitend Inter. Laat het tweede paar weg als alleen `secondary_color` bekend is. In productie kiest `wordpress/themes/wings/header.php` eerst het Wings-logo (`wings_v2_logo_id` uit `wordpress/plugins/wings-client-config-v2/includes/media-functions.php`). De synthetische proef levert alleen de WordPress-fallback `custom_logo`.
- **Mycel** gebruikt `ResolvedTheme` (`mycel@ceaa156e`, `packages/core/src/theme/model.ts` en `docs/reference/theme.md`). De proef kiest expliciet `palettes.light.primary` en `palettes.light.accent` als eerste en tweede paar. Bewaar de modus bij de broninstellingen. Gebruik `headingFont`, `headingWeight` en `bodyFont`. Voor body kiest deze proef 400 bij gebrek aan een apart gewicht. Controleer die variant in de catalogus. Gebruik het actieve WebP-logo apart. Het woordmerkfont is uitsluitend voor de sitenaam.
- **Directus** gebruikt een voorgestelde collectie per project. De voorbeeldrij heeft `bg`, `fg`, `title_font`, `text_font` en optioneel `logo_file`. De fontvelden bevatten hier al genormaliseerde rollen, het titelfont verwijst naar een beheerd bestand. Leg de echte kolomnamen en bestandsrelaties per collectie vast.
- **Handmatig** levert de beheerder rechtstreeks `colors.primary`, eventueel `colors.secondary`, `typography.heading`, `typography.body` en eventueel `logo`. Een project zonder website doorloopt dezelfde validatie.

### Wat de editors kunnen gebruiken

| Editor en gecontroleerde bron                                    | Vertaling van draft-1                                                                                                                                                                                                                          | Blijft bij de editor                                                                                                                                                                       |
| ---------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Mycel, bovengenoemd themamodel                                   | Beide kleurparen passen in primary en accent van één palet. Catalogussleutels moeten in FONT_KEYS staan en het titelgewicht moet tussen 400 en 800 liggen in stappen van 100. Controleer ook of de gekozen familie de gevraagde variant bevat. | Een volledig thema vereist ook andere rollen en een tweede modus. Een los titelfontbestand kan niet als catalogussleutel terug.                                                            |
| Dreamkit Slides, `dreamkit-slides@c2123c73`, `themes/brand.json` | Gebruik de primaire achtergrond voor `colors.primary`, de families voor `fonts.heading` en `fonts.body`. Een adapter kan een vrijgegeven logo naar `logoUrl` vertalen.                                                                         | Kies per vlak de passende `textLight` of `textDark` en toets het contrast. De twee familienamen leggen geen gewichten vast. Achtergronden, grafiekpalet en klein logo vragen eigen keuzes. |
| Videostudio, `videostudio@b387a3c`, `src/stijl/stijl.ts`         | Vul `kleur.accent/opAccent` met het primaire paar en desgewenst `vlak/inkt` met het tweede. Zet families en gewichten in `letter.kop` en `letter.tekst`. Valideer de volledige stijl met `controleerStijl`.                                    | De basisstijl levert overige kleuren, mono, vorm en beweging. Het type Stijl heeft geen generiek logoveld.                                                                                 |

Videostudio is hier het referentiemodel voor de beoogde video-editor. De drie contracten geven geen aanleiding om draft-1 uit te breiden. Gebruik het als invoer voor een bestaande stijl. Een volledige rondgang zonder verlies door alle editors is niet mogelijk.

### Herhaalbare controles

Draai `node --test tests/brand-sources.test.ts`. Elke bron publiceert eerst revisie 1 met logo voor beeld. Voor video ontbreekt toestemming voor dat logo. Een ontbrekende achtergrond of gewijzigde logohash blokkeert een nieuwe beeldrevisie. Daarna verschijnt revisie 2 met een andere achtergrond en bewust verwijderd logo. Video mag deze versie gebruiken. Slides mist rechten voor het titelfont. Bij een mislukte download moet de connector stoppen voordat hij een profiel aanbiedt, zodat uitval nooit als verwijdering geldt.

De proef simuleert rechten per medium op catalogussleutel en gewicht of bestands-ID en hash. Een toekomstige dienst moet zelf de bytes controleren, rechten bij gebruik opnieuw toetsen en projecttoegang afdwingen. De proef doet geen netwerkverzoeken, slaat niets duurzaam op en voert geen externe editor uit.

### Contractproef met Videostudio

De adapter moet na de omzetting `controleerStijl` op de samengestelde stijl uitvoeren. Meld bij fouten welke combinatie faalt en blokkeer die videostijl. Een geldige beeldrevisie blijft bruikbaar voor beeld. Ook kleuren uit de basisstijl tellen mee voor de minimale contrastverhoudingen.

- **7:1** voor inkt op vlak, inkt op kaart en codetekst op codevlak.
- **4,5:1** voor zachte tekst op vlak, tekst op accent en inkt op markering.
- **3:1** voor accent op vlak.

Voer dit uit vanuit de repo-root met Node 22.22 en Videostudio op `b387a3c` in de aangegeven zustermap. De handmatige revisie 2 slaagt. Bij vervanging van alleen het primaire paar accepteert draft-1 ook het lichte accent, maar Videostudio meldt 1,4:1 op wit.

```sh
node --input-type=module <<'JS'
import assert from 'node:assert/strict';
import { draftBrandProfile } from './src/lib/brand/profile.ts';
import { STIJLEN, controleerStijl } from '../../infra/videostudio/src/stijl/stijl.ts';

const inter = { family: 'Inter', face: { kind: 'catalog', key: 'inter' } };
const letter = ({ family, weight }) => ({ familie: family, gewicht: weight });
function proef(background, foreground) {
  const { colors, typography } = draftBrandProfile.parse({
    schema: 'dreamkit.brand-profile/draft-1', profileId: 'manual-demo', name: 'Test', revision: 2,
    colors: { primary: { background, foreground }, secondary: { background: '#FFFFFF', foreground: '#191933' } },
    typography: { heading: { ...inter, weight: 700 }, body: { ...inter, weight: 400 } },
  });
  const stijl = structuredClone(STIJLEN.dreamkit);
  stijl.kleur.accent = colors.primary.background;
  stijl.kleur.opAccent = colors.primary.foreground;
  stijl.kleur.vlak = colors.secondary.background;
  stijl.kleur.inkt = colors.secondary.foreground;
  stijl.letter.kop = letter(typography.heading);
  stijl.letter.tekst = letter(typography.body);
  return controleerStijl(stijl);
}

assert.deepEqual(proef('#111111', '#FFFFFF'), []);
const fouten = proef('#E8DBBC', '#111111');
assert.equal(fouten.length, 1);
assert.match(fouten[0], /accent op vlak haalt contrast 1\.4, minimaal 3$/);
console.log('Revisie 2 akkoord. Licht accent geweigerd.', fouten[0]);
JS
```
