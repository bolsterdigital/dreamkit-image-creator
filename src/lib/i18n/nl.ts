const failed = {
  title: 'Er ging iets mis',
  text: 'Vernieuw de pagina of open je project opnieuw vanuit Portal.',
};

const declined = 'Het CMS heeft het beeld geweigerd. Download het beeld.';

const weightNames: Record<number, string> = {
  100: 'dun',
  200: 'extra licht',
  300: 'licht',
  400: 'normaal',
  500: 'medium',
  600: 'halfvet',
  700: 'vet',
  800: 'extra vet',
  900: 'zwart',
};

const date = new Intl.DateTimeFormat('nl-NL', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'Europe/Amsterdam',
});

const brand = {
  nav: { label: 'Onderdelen van het project', make: 'Beeld maken', brand: 'Huisstijl' },
  forbidden: {
    title: 'Je mag de huisstijl van dit project niet beheren',
    text: 'De beheerder van je organisatie kan dat voor je aanvragen bij Dreamkit. Een beeld maken kan wel.',
    editor: 'Naar Beeld maken',
  },
  empty: {
    title: 'Er is nog geen huisstijl voor dit project.',
    admin: 'Publiceer eerst een profiel bij',
    editor: 'De beheerder van de huisstijl van je organisatie moet eerst een profiel publiceren.',
  },
  weight: (weight: number) => `${weight}, ${weightNames[weight] ?? 'eigen gewicht'}`,
  date: (value: Date | string) => date.format(new Date(value)).replace(/ \d{4}$/, ''),
  fullDate: (value: Date | string) => date.format(new Date(value)),
  state: {
    published: (revision: number, on: string) => `Gepubliceerd: revisie ${revision} op ${on}`,
    changed: 'Concept met wijzigingen',
    unpublished: 'Nog niet gepubliceerd',
  },
  overview: {
    title: (project: string) => `Huisstijl van ${project}`,
    lead: 'Wat je hier publiceert, gebruiken alle redacteuren van dit project bij hun volgende beeld.',
    profiles: 'Profielen',
    add: 'Nieuw profiel',
    archived: (count: number) => `Gearchiveerd (${count})`,
    restore: 'Terugzetten',
    restored: (name: string) => `${name} staat weer bij de profielen.`,
    archivedNotice: (name: string) => `${name} is gearchiveerd.`,
    published: (revision: number) =>
      `Revisie ${revision} is gepubliceerd. Redacteuren zien haar bij hun volgende beeld.`,
    fonts: 'Eigen lettertypen',
    fontCount: (count: number) =>
      count === 0 ? 'Nog geen bestanden' : count === 1 ? '1 bestand' : `${count} bestanden`,
  },
  create: {
    title: 'Nieuw profiel',
    lead: 'Geef het profiel een naam. Daarna kies je kleuren en lettertypen; het profiel begint met de waarden van het eerste profiel.',
    submit: 'Maak profiel',
    back: 'Terug naar de huisstijl',
  },
  edit: {
    colors: 'Kleuren',
    picker: (label: string) => `${label}, kleurkiezer`,
    hex: (label: string) => `${label}, hexwaarde`,
    useSecondary: 'Tweede kleurpaar gebruiken',
    fonts: 'Lettertypen',
    font: 'Lettertype',
    weight: 'Gewicht',
    catalogue: 'Open lettertypen',
    own: 'Eigen lettertypen',
    ownHint: 'Een eigen lettertype voeg je toe bij',
    preview: 'Voorbeeld van het concept',
    previewTitle: 'Voorbeeldtitel',
    previewCaption: 'Voorbeeldtekst',
    previewHint: 'Alleen voor het voorbeeld, wordt niet bewaard.',
    sampleTitle: 'Zo ziet een beeld eruit',
    sampleCaption: 'Voorbeeld van de huisstijl',
    save: 'Concept opslaan',
    publish: 'Publiceren…',
    saved: 'Het concept is opgeslagen.',
    summary: 'Controleer deze velden',
    conflict:
      'Iemand anders heeft dit concept net gewijzigd. Herlaad de pagina; je eigen wijzigingen gaan dan verloren.',
    reload: 'Herlaad',
    revisions: (count: number) => `Eerdere revisies (${count})`,
    revision: (revision: number, on: string, by?: string | null) =>
      `Revisie ${revision}, ${on}` + (by ? `, ${by}` : ''),
    useRevision: 'Gebruik als concept',
    usedRevision: (revision: number) =>
      `Revisie ${revision} staat in het concept. Publiceer om haar weer te gebruiken.`,
    archive: 'Profiel archiveren',
    fontsFailed: 'De lettertypen laden niet. Vernieuw de pagina.',
    fontUnreadable: (fonts: string) =>
      `De browser kan ${fonts} niet lezen. Kies een ander lettertype.`,
  },
  archive: {
    title: (name: string) => `${name} archiveren`,
    text: 'Redacteuren kunnen dit profiel niet meer kiezen. Bestaande beelden veranderen niet.',
    confirm: 'Archiveer profiel',
    cancel: 'Annuleren',
    last: 'Dit is het laatste gepubliceerde profiel van het project. Publiceer eerst een ander profiel, anders kunnen redacteuren geen beeld meer maken.',
  },
  publish: {
    title: (revision: number) => `Revisie ${revision} publiceren`,
    current: (revision: number) => `Nu gepubliceerd (revisie ${revision})`,
    next: (revision: number) => `Na publiceren (revisie ${revision})`,
    changes: 'Wat verandert',
    first: 'Dit wordt de eerste revisie van dit profiel.',
    problems: 'Dit kan nog niet worden gepubliceerd',
    submit: (revision: number) => `Publiceer revisie ${revision}`,
    back: 'Terug naar bewerken',
  },
  fonts: {
    title: 'Eigen lettertypen',
    lead: 'Heeft je organisatie een lettertype gekocht of laten maken? Upload het bestand hier. Daarna kies je het bij een profiel, net als een lettertype uit de lijst.',
    list: 'Geüpload',
    none: 'Nog geen eigen lettertypen.',
    meta: (format: string, on: string, by?: string | null) =>
      `${format}, geüpload op ${on}` + (by ? ` door ${by}` : ''),
    license: 'Licentie',
    add: 'Lettertype toevoegen',
    file: 'Bestand',
    fileHint: 'WOFF2, WOFF, TTF of OTF, hooguit 2 MB. Eén bestand per gewicht.',
    family: 'Naam van het lettertype',
    familyHint:
      'Zoals je organisatie het noemt, bijvoorbeeld Merk Sans. Bestanden met dezelfde naam vormen samen één lettertype.',
    licenseHint:
      'Van wie is de licentie en wat staat zij toe? Bijvoorbeeld: gekocht bij een letteruitgever, voor web en sociale media van de hele organisatie.',
    confirm:
      'De licentie staat toe dat we dit lettertype gebruiken in beelden die we downloaden en delen.',
    added: (family: string, weight: number) =>
      `${family} ${weight} is toegevoegd. Je kunt het nu kiezen bij een profiel.`,
    back: 'Terug naar de huisstijl',
    problems: {
      file: 'Kies een bestand.',
      type: 'Dit is geen lettertypebestand. Gebruik WOFF2, WOFF, TTF of OTF.',
      large: 'Het bestand is groter dan 2 MB.',
      broken: 'De browser kan dit bestand niet als lettertype lezen.',
      family: 'Vul de naam van het lettertype in, hooguit 100 tekens.',
      weight: 'Kies een gewicht.',
      license: 'Beschrijf de licentie, hooguit 500 tekens.',
      confirm: 'Bevestig dat de licentie dit gebruik toestaat.',
      duplicate: (family: string, weight: number) =>
        `Dit project heeft al een bestand voor ${family} ${weight}. Kies een ander gewicht of een andere naam.`,
    },
  },
  fieldLabels: {
    profile: 'Profiel',
    naam: 'Naam',
    'primary-background': 'Hoofdkleuren, achtergrond',
    'primary-foreground': 'Hoofdkleuren, tekst',
    'secondary-background': 'Tweede kleuren, achtergrond',
    'secondary-foreground': 'Tweede kleuren, tekst',
    'heading-font': 'Lettertype titel',
    'heading-weight': 'Gewicht titel',
    'body-font': 'Lettertype tekst',
    'body-weight': 'Gewicht tekst',
    logo: 'Logo',
  },
  fieldGroups: {
    primary: 'Hoofdkleuren',
    secondary: 'Tweede kleuren',
    background: 'Achtergrond',
    foreground: 'Tekst',
    heading: 'Titel',
    body: 'Tekst',
    name: 'Naam',
  },
  contrast: (ratio: string, value: number) =>
    value >= 4.5
      ? `Contrast ${ratio}, goed leesbaar`
      : `Contrast ${ratio}, te laag: minimaal 4,5:1`,
  problems: {
    nameEmpty: 'Vul een naam in.',
    nameLong: 'Gebruik hooguit 120 tekens.',
    color: 'Gebruik een hexwaarde zoals #123547.',
    font: 'Kies een lettertype en een gewicht uit de lijst.',
    fontUnknown: 'Dit lettertype staat niet in de lijst.',
    fontForeign: 'Dit lettertype hoort niet bij dit project.',
    weightMissing: (weight: number) => `Dit lettertype heeft geen gewicht ${weight}.`,
    fontUnreadable: 'De browser kan dit lettertype niet lezen. Kies een ander lettertype.',
    fontUnavailable: 'Dit lettertype laadt niet. Vernieuw de pagina.',
    control: 'Deze tekst bevat een onzichtbaar teken. Typ hem opnieuw.',
    logo: 'Dit logo is niet beschikbaar voor dit project.',
    invalid: 'Deze waarde klopt niet.',
    unchanged: (revision: number) => `Er is niets veranderd sinds revisie ${revision}.`,
  },
  ownFile: ' (eigen bestand)',
  otherFile: ', ander bestand',
  none: 'geen',
};

export const nl = {
  title: 'Dreamkit Image Creator',
  brand,
  signOut: 'Afmelden',
  portal: 'Naar Portal',
  start: {
    title: 'Open de beeldmaker vanuit Portal',
    text: 'Kies in Portal je project en daarna Beeldmaker. Je komt dan meteen in de juiste huisstijl.',
  },
  retry: 'Probeer opnieuw',
  editor: {
    unreadable: (name: string) =>
      `${name} is niet te gebruiken: de browser kan een lettertype ervan niet lezen. Vraag de beheerder van de huisstijl om het te vervangen.`,
    unavailable: (name: string) => `De lettertypen van ${name} laden niet. Vernieuw de pagina.`,
  },
  export: {
    alt: 'Alt-tekst',
    altMissing: 'Vul een alt-tekst in.',
    public: (name: string) => `Het beeld wordt openbaar in Media van ${name}.`,
    send: 'Zet in Media',
    busy: 'Bezig met opslaan…',
    stored: (name: string) => `Het beeld staat in Media van ${name}.`,
    close: 'Sluit en ga terug',
    gone: 'De pagina in je CMS is niet meer open. Download het beeld of open de beeldmaker opnieuw vanuit Media.',
    refused: {
      'signed-out':
        'Je bent afgemeld in je CMS. Meld je daar in een ander tabblad aan en probeer het opnieuw.',
      forbidden:
        'Je mag in dit CMS geen beelden toevoegen. Download het beeld of vraag de beheerder om toegang.',
      'too-large': declined,
      rejected: declined,
      unknown:
        'We weten niet of het beeld is opgeslagen. Kijk eerst in Media voordat je het opnieuw probeert.',
    },
  },
  otherAccount: 'Heb je nog een ander account? Meld je dan eerst af.',
  failed,
  /** A form no page of this app sends, such as a version that is no number. */
  malformed: {
    title: 'Het formulier kwam niet goed aan',
    text: 'Ga terug, vernieuw de pagina en probeer het opnieuw.',
  },
  errors: {
    400: {
      title: 'Aanmelden is niet gelukt',
      text: 'Open je project opnieuw vanuit Portal. Je meldt je dan opnieuw aan.',
    },
    401: {
      title: 'Je bent niet meer aangemeld',
      text: 'Open je project opnieuw vanuit Portal. Je meldt je dan opnieuw aan.',
    },
    403: {
      title: 'Je hebt geen toegang tot dit project',
      text: 'Vraag de beheerder van het project om toegang tot de beeldmaker.',
    },
    404: {
      title: 'Deze pagina bestaat niet',
      text: 'Controleer het adres of open je project vanuit Portal.',
    },
    503: {
      title: 'We kunnen je toegang nu niet controleren',
      text: 'De controle bij Dreamkit ID lukt even niet. Wacht een paar minuten en probeer het dan opnieuw.',
    },
  } as Record<number, typeof failed>,
};
