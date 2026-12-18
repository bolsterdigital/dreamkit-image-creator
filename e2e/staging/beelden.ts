// The images for the manual of Dreamkit Docs (DKI-9). Each step walks one route
// as an editor would and saves a picture per screen, with the screen name and
// labels as shown, and the version, route, role and step. Run through run.ts
// with --beelden. Each step may run again: it opens its own windows, and a new
// picture replaces the one of the same name in beelden.json and beelden.md.
import { expect, type Page } from '@playwright/test';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileName } from '../../src/lib/cms.ts';
import type { Desk, Project, Run } from './run.ts';

interface About {
  route: string;
  stap: string;
  rol: string;
  versie: string;
}
interface Screen {
  titel: string;
  koppen: string[];
  knoppen: string[];
  velden: string[];
  meldingen: string[];
  links: string[];
  menu: string[];
}
interface Image extends About {
  bestand: string;
  utc: string;
  adres: string;
  scherm?: Screen;
  /** Only for a downloaded file. */
  download?: { naam: string; breedte: number; hoogte: number };
}

/** Fictional texts, so no image shows a run number or the word "Proef". */
const texts: Record<string, { title: string; caption: string; alt: string }> = {
  'pilot-atelier': {
    title: 'Open atelier: kom kijken en doe mee',
    caption: 'Zaterdag 14 maart, 13 tot 17 uur',
    alt: 'Kaart met de tekst: Open atelier, kom kijken en doe mee. Zaterdag 14 maart, 13 tot 17 uur.',
  },
  'pilot-collectie': {
    title: 'Nieuw in de collectie: tegels uit 1920',
    caption: 'Te zien vanaf 1 april',
    alt: 'Kaart met de tekst: Nieuw in de collectie, tegels uit 1920. Te zien vanaf 1 april.',
  },
};
const shown = 'redacteur@voorbeeld.nl';
const slow = { timeout: 60_000 };

const button = (editor: Page, name: string) => editor.getByRole('button', { name });
const manifest = (run: Run) => join(run.out, 'beelden.json');

function remember(run: Run, image: Image) {
  const file = manifest(run);
  const all = existsSync(file) ? (JSON.parse(readFileSync(file, 'utf8')) as Image[]) : [];
  const images = [...all.filter(({ bestand }) => bestand !== image.bestand), image];
  images.sort((x, y) => x.bestand.localeCompare(y.bestand));
  writeFileSync(file, JSON.stringify(images, null, 2) + '\n');
  writeFileSync(join(run.out, 'beelden.md'), table(images));
}

function table(images: Image[]) {
  const cell = (text: string) => text.replaceAll('|', '\\|');
  const list = (items: string[] = []) => items.map((x) => `‘${cell(x)}’`).join(', ');
  const rows = images.map(({ bestand, route, stap, rol, versie, utc, scherm, download }) => {
    const seen = download
      ? `Bestand ${download.naam}, ${download.breedte} × ${download.hoogte} px`
      : [
          scherm?.koppen.length && `Kop ${list(scherm.koppen)}`,
          scherm?.velden.length && `velden ${list(scherm.velden)}`,
          scherm?.knoppen.length && `knoppen ${list(scherm.knoppen)}`,
          scherm?.meldingen.length && `melding ${list(scherm.meldingen)}`,
          scherm?.menu.length && `menu ${list(scherm.menu)}`,
        ]
          .filter(Boolean)
          .join('; ');
    return `| [${bestand}](${bestand}) | ${cell(route)} | ${cell(stap)} | ${cell(rol)} | ${cell(versie)} | ${utc.slice(0, 19)} | ${seen} |`;
  });
  return [
    '# Beelden voor de handleiding',
    '',
    'Gemaakt door `e2e/staging/beelden.ts`. Tijden in UTC.',
    '',
    '| Beeld | Route | Stap | Rol | Versie | Tijd | Op het scherm |',
    '| --- | --- | --- | --- | --- | --- | --- |',
    ...rows,
    '',
  ].join('\n');
}

/** Puts a fictional address in place of every account address, and checks that none is left. */
async function hide(run: Run, page: Page) {
  const left = await page.evaluate(
    ({ hidden, shown }) => {
      const swap = (text: string) => hidden.reduce((all, x) => all.replaceAll(x, shown), text);
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      for (let node = walker.nextNode(); node; node = walker.nextNode())
        if (node.textContent) node.textContent = swap(node.textContent);
      for (const element of document.querySelectorAll<HTMLElement>('*')) {
        for (const name of ['title', 'alt', 'aria-label', 'placeholder', 'value'])
          if (element.hasAttribute(name))
            element.setAttribute(name, swap(element.getAttribute(name)!));
        if (element instanceof HTMLInputElement || element instanceof HTMLTextAreaElement)
          element.value = swap(element.value);
      }
      const fields = [...document.querySelectorAll('input, textarea')].map(
        (x) => (x as HTMLInputElement).value,
      );
      const visible = [document.title, document.body.innerText, ...fields].join('\n');
      return hidden.filter((x) => visible.includes(x)).length;
    },
    { hidden: run.hidden, shown },
  );
  if (left) throw new Error('een accountadres blijft zichtbaar');
}

/** The names and labels on the screen, inside the part that belongs to the page. */
function screen(page: Page, scope: string): Promise<Screen> {
  return page.evaluate((scope) => {
    const root = document.querySelector(scope) ?? document.body;
    const visible = (x: Element) =>
      x.getClientRects().length > 0 && getComputedStyle(x).visibility !== 'hidden';
    const clean = (text?: string | null) => (text ?? '').replace(/\s+/g, ' ').trim();
    // A label holds its field, so only its own text counts.
    const own = (x: Element) =>
      clean(
        [...x.childNodes]
          .map((n) => (n.nodeType === Node.TEXT_NODE ? n.textContent : ''))
          .join(' '),
      );
    const name = (x: Element) =>
      own(x) ||
      clean((x as HTMLElement).innerText) ||
      clean(x.getAttribute('aria-label')) ||
      clean((x as HTMLInputElement).value);
    const all = (where: ParentNode, selector: string) => [
      ...new Set([...where.querySelectorAll(selector)].filter(visible).map(name).filter(Boolean)),
    ];
    return {
      titel: document.title,
      koppen: all(root, 'h1, h2, h3'),
      knoppen: all(root, 'button, [role="button"], input[type="submit"], input[type="button"]'),
      velden: all(root, 'label, legend'),
      meldingen: all(root, '[role="status"], [role="alert"]'),
      links: all(root, 'a[href]').slice(0, 12),
      menu: all(document, '[aria-current="page"], #adminmenu li.current > a'),
    };
  }, scope);
}

/** The update notice of WordPress belongs to the site, not to the route. */
const noise = '.update-nag { display: none !important; }';

/** A whole page, or with full false only the window, as for a long media list. */
async function shoot(
  run: Run,
  page: Page,
  name: string,
  about: About,
  scope = 'body',
  full = true,
) {
  // A focus ring from filling in a field is not part of the screen.
  await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(400);
  await hide(run, page);
  const bestand = name + '.png';
  await page.screenshot({
    path: join(run.out, bestand),
    fullPage: full,
    caret: 'hide',
    style: noise,
  });
  const { origin, pathname, search } = new URL(page.url());
  const adres = origin + pathname + search;
  const scherm = await screen(page, scope);
  remember(run, { bestand, utc: new Date().toISOString(), ...about, adres, scherm });
}

const editorVersion = (run: Run) => 'beeldmaker ' + run.version;
const projectRole = (key: string) => 'Dreamkit ID image-creator:' + key;

/** The entrance without a project, as someone who comes without Portal sees it. */
async function entrance(run: Run) {
  const context = await run.fresh(run.projects[0]!.account);
  try {
    const page = await context.newPage();
    await page.goto(run.editor + '/');
    await expect(
      page.getByRole('heading', { name: 'Open de beeldmaker vanuit Portal' }),
    ).toBeVisible();
    await shoot(run, page, '01-ingang', {
      route: 'Zelfstandige ingang',
      stap: 'Het adres van de beeldmaker zonder project',
      rol: 'niet aangemeld',
      versie: editorVersion(run),
    });
    return { url: page.url() };
  } finally {
    await context.close();
  }
}

/** A project opened on its own address, as the link in Portal does: only a download. */
async function standalone(run: Run, project: Project, order: string) {
  const { key, account, context } = project;
  const prefix = `${order}-${key}`;
  const text = texts[key]!;
  const editor = await context.newPage();
  await editor.goto(`${run.editor}/projects/${key}`);
  await run.signIn(editor, account, () => button(editor, 'Download PNG'));
  await expect(button(editor, 'Download PNG')).toBeEnabled();
  const name = await editor.locator('.project').innerText();
  const about = {
    route: `Zelfstandig, ${name}, geopend op het projectadres zoals vanuit Portal`,
    rol: projectRole(key),
    versie: editorVersion(run),
  };
  await shoot(run, editor, `${prefix}-1-editor`, {
    ...about,
    stap: 'De editor na aanmelden, met de voorbeeldtekst',
  });
  const choices = editor.getByRole('group', { name: 'Huisstijl' }).getByRole('radio');
  if ((await choices.count()) > 1) {
    await choices.nth(1).check();
    await shoot(run, editor, `${prefix}-2-huisstijl`, {
      ...about,
      stap: 'Een andere huisstijl van het project gekozen',
    });
    await choices.nth(0).check();
  }
  await editor.getByLabel('Titel').fill(text.title);
  await editor.getByLabel('Bijtekst (optioneel)').fill(text.caption);
  await shoot(run, editor, `${prefix}-3-ingevuld`, {
    ...about,
    stap: 'Titel en bijtekst ingevuld, met de voorvertoning',
  });
  const download = editor.waitForEvent('download');
  await button(editor, 'Download PNG').click();
  const file = await download;
  const bestand = `${prefix}-4-download.png`;
  await file.saveAs(join(run.out, bestand));
  const png = readFileSync(join(run.out, bestand));
  const [breedte, hoogte] = [png.readUInt32BE(16), png.readUInt32BE(20)];
  expect([breedte, hoogte]).toEqual([1080, 1080]);
  remember(run, {
    bestand,
    utc: new Date().toISOString(),
    ...about,
    stap: 'Het bestand van Download PNG',
    adres: editor.url(),
    download: { naam: file.suggestedFilename(), breedte, hoogte },
  });
  await editor.close();
  return { project: key, download: file.suggestedFilename(), size: [breedte, hoogte] };
}

/** The refusal on the address of a project without the role for it. */
async function refused(run: Run) {
  const [own, other] = run.projects as [Project, Project];
  const editor = await own.context.newPage();
  const heading = () =>
    editor.getByRole('heading', { name: 'Je hebt geen toegang tot dit project' });
  await editor.goto(`${run.editor}/projects/${other.key}`);
  await run.signIn(editor, own.account, heading);
  expect((await editor.reload())!.status()).toBe(403);
  await shoot(run, editor, '04-geen-toegang', {
    route: 'Zelfstandig, een project zonder beeldmakerrol',
    stap: 'Het adres van een ander project',
    rol: projectRole(own.key) + ', niet ' + other.key,
    versie: editorVersion(run),
  });
  await editor.close();
  return { project: other.key, status: 403 };
}

async function openFromCms(run: Run, desk: Desk) {
  const { cms, page, context } = desk;
  if (!desk.signedIn) await cms.signIn(page);
  desk.signedIn = true;
  await page.goto(cms.createPage);
  await expect(cms.openButton(page)).toBeVisible();
  const opened = context.waitForEvent('page');
  await cms.openButton(page).click();
  const editor = await opened;
  await run.signIn(editor, desk.account, () => button(editor, 'Download PNG'));
  await expect(button(editor, 'Zet in Media')).toBeEnabled();
  return editor;
}

/** Where an editor finds the image creator in each CMS, from the code of both. */
const ways = {
  wordpress: {
    library: () => '/wp-admin/upload.php',
    link: '#adminmenu a[href*="page=dreamkit-image-creator"]',
    step: 'Media, met in het menu de weg naar de beeldmaker',
  },
  mycel: {
    library: (site: string) => `/admin/${site}/media`,
    link: 'a[href$="/media/create"]',
    step: 'Media, met de knop naar de beeldmaker',
  },
};

const scopeOf = (desk: Desk) => (desk.cms.kind === 'wordpress' ? '#wpbody-content' : 'main');
/** On the item, only the part with the image and its texts. */
const itemScopeOf = (desk: Desk) => (desk.cms.kind === 'wordpress' ? '#post-body-content' : 'main');

/** Whether the text is on the page, as text or in a field. */
const shows = (page: Page, text: string) =>
  page.evaluate((text) => {
    const fields = [...document.querySelectorAll('input, textarea')].map(
      (x) => (x as HTMLInputElement).value,
    );
    return [document.body.innerText, ...fields].some((x) => x.includes(text));
  }, text);

/** From Media to the editor and back, on one CMS site. */
async function fromCms(run: Run, desk: Desk) {
  const { cms, page } = desk;
  const text = texts[cms.project]!;
  const prefix = `${cms.kind}-${cms.site}`;
  if (!desk.signedIn) await cms.signIn(page);
  desk.signedIn = true;
  // The CMS shows its version on the page of the image creator only.
  await page.goto(cms.createPage);
  await expect(cms.openButton(page)).toBeVisible();
  const site = {
    route: `${cms.kind === 'wordpress' ? 'WordPress' : 'Mycel'}, ${cms.name}, vanuit Media`,
    rol: `${projectRole(cms.project)}; ${await cms.role(page)}`,
    versie: `${editorVersion(run)}; ${await cms.version(page)}`,
  };
  // The way in starts in the media library, as an editor would look for it.
  const way = ways[cms.kind];
  await page.goto(cms.origin + way.library(cms.site));
  await expect(page.locator(way.link).first()).toBeVisible();
  await shoot(
    run,
    page,
    `${prefix}-0-bibliotheek`,
    { ...site, stap: way.step },
    scopeOf(desk),
    false,
  );
  await page.locator(way.link).first().click();
  await page.waitForURL((url) => url.href.startsWith(cms.createPage));
  await expect(cms.openButton(page)).toBeVisible();
  await shoot(
    run,
    page,
    `${prefix}-1-media`,
    { ...site, stap: 'De pagina in Media met de knop' },
    scopeOf(desk),
  );

  const editor = await openFromCms(run, desk);
  await shoot(run, editor, `${prefix}-2-editor`, {
    ...site,
    stap: 'De editor in een nieuw venster, na aanmelden',
  });
  const known = new Set((await cms.items(page)).map(({ id }) => id));
  await editor.getByLabel('Titel').fill(text.title);
  await editor.getByLabel('Bijtekst (optioneel)').fill(text.caption);
  await editor.getByLabel('Alt-tekst').fill(text.alt);
  await shoot(run, editor, `${prefix}-3-ingevuld`, {
    ...site,
    stap: 'Titel, bijtekst en alt-tekst ingevuld',
  });
  await button(editor, 'Zet in Media').click();
  await expect(editor.getByRole('status')).toHaveText(
    `Het beeld staat in Media van ${cms.name}.`,
    slow,
  );
  await shoot(run, editor, `${prefix}-4-opgeslagen`, { ...site, stap: 'Na Zet in Media' });
  const item = (await cms.items(page)).find(({ id }) => !known.has(id));
  expect(item).toBeDefined();
  if (cms.kind === 'wordpress') expect(item!.alt).toBe(text.alt);

  const closed = editor.waitForEvent('close');
  await button(editor, 'Sluit en ga terug').click();
  await closed;
  const link = cms.links(page).last();
  await expect(link).toHaveText(`Bekijk “${text.title}” in Media`);
  // Mycel shows the alt text with the link, to paste where the image is used.
  if (cms.kind === 'mycel')
    await expect(page.getByText(text.alt, { exact: true }).last()).toBeVisible();
  await shoot(
    run,
    page,
    `${prefix}-5-terug`,
    {
      ...site,
      stap: 'Terug in het CMS na Sluit en ga terug',
    },
    scopeOf(desk),
  );
  await link.click();
  await page.waitForURL((url) => url.href.includes(item!.id));
  // WordPress shows the alt text in a field. Mycel names the item by its file,
  // which the editor makes from the title.
  const expected =
    cms.kind === 'wordpress' ? [text.alt] : [text.title, fileName(text.title).slice(0, 20)];
  await expect
    .poll(async () => (await Promise.all(expected.map((x) => shows(page, x)))).some(Boolean), slow)
    .toBe(true);
  await shoot(
    run,
    page,
    `${prefix}-6-item`,
    { ...site, stap: 'Het opgeslagen beeld in Media, via de link' },
    itemScopeOf(desk),
  );
  return { site: cms.site, item: item!.id };
}

/** The message when the CMS session ended while the editor was open, and the way out. */
async function signedOut(run: Run, desk: Desk) {
  const { cms, page, context } = desk;
  const text = texts[cms.project]!;
  const prefix = `${cms.kind}-${cms.site}`;
  const editor = await openFromCms(run, desk);
  const site = {
    route: `${cms.kind === 'wordpress' ? 'WordPress' : 'Mycel'}, ${cms.name}, vanuit Media`,
    rol: `${projectRole(cms.project)}; ${await cms.role(page)}`,
    versie: `${editorVersion(run)}; ${await cms.version(page)}`,
  };
  await editor.getByLabel('Titel').fill(text.title);
  await editor.getByLabel('Alt-tekst').fill(text.alt);
  await cms.endSession(context);
  await button(editor, 'Zet in Media').click();
  await expect(editor.getByRole('status')).toHaveText(/^Je bent afgemeld in je CMS\./, slow);
  await shoot(run, editor, `${prefix}-7-afgemeld`, {
    ...site,
    stap: 'Zet in Media nadat de sessie in het CMS verliep',
  });
  await shoot(
    run,
    page,
    `${prefix}-8-afgemeld-cms`,
    { ...site, stap: 'De pagina in het CMS bij diezelfde melding' },
    scopeOf(desk),
  );
  const tab = await context.newPage();
  await cms.signIn(tab);
  await tab.close();
  await button(editor, 'Zet in Media').click();
  await expect(editor.getByRole('status')).toHaveText(
    `Het beeld staat in Media van ${cms.name}.`,
    slow,
  );
  await editor.close();
  return { site: cms.site };
}

/** Every site of a kind; in a rehearsal only WordPress has one. */
function each(kind: string, step: (run: Run, desk: Desk) => Promise<unknown>, once = false) {
  return async (run: Run) => {
    const desks = run.desks.filter(({ cms }) => cms.kind === kind).slice(0, once ? 1 : undefined);
    const seen = [];
    for (const desk of desks) seen.push(await step(run, desk));
    return seen.length ? seen : 'geen site van deze soort in deze run';
  };
}

export const steps: Record<string, (run: Run) => Promise<unknown>> = {
  ingang: entrance,
  'zelfstandig-a': (run) => standalone(run, run.projects[0]!, '02'),
  'zelfstandig-b': (run) => standalone(run, run.projects[1]!, '03'),
  'geen-toegang': refused,
  'cms-wordpress': each('wordpress', fromCms),
  'cms-mycel': each('mycel', fromCms),
  'afgemeld-wordpress': each('wordpress', signedOut, true),
  'afgemeld-mycel': each('mycel', signedOut, true),
};
