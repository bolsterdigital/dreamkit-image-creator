const failed = {
  title: 'Er ging iets mis',
  text: 'Vernieuw de pagina of open je project opnieuw vanuit Portal.',
};

const declined = 'Het CMS heeft het beeld geweigerd. Download het beeld.';

export const nl = {
  title: 'Dreamkit Image Creator',
  signOut: 'Afmelden',
  portal: 'Naar Portal',
  start: {
    title: 'Open de beeldmaker vanuit Portal',
    text: 'Kies in Portal je project en daarna Beeldmaker. Je komt dan meteen in de juiste huisstijl.',
  },
  retry: 'Probeer opnieuw',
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
