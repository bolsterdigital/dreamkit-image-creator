import { expect, test, type Locator, type Page } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { app, atelier, collection, scenario, signIn } from './support.ts';

// Account e manages the brand of Proefatelier; a only edits there, b only in Proefcollectie.
const brand = atelier + '/huisstijl';
const forbidden = 'Je mag de huisstijl van dit project niet beheren';
const denied = 'Je hebt geen toegang tot dit project';
const ownFont = 'node_modules/@fontsource/poppins/files/poppins-latin-900-normal.woff2';
/** The first four bytes of a WOFF2 file and nothing else: the server lets it in, no browser reads it. */
const brokenFont = Buffer.concat([Buffer.from('wOF2'), Buffer.alloc(60, 1)]);

/** Holds back the uploaded font files, so a click can come before the browser has read them. */
const slowFonts = (page: Page) =>
  page.route(/\/fonts\/font-[0-9a-f]{16}$/, async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 1500));
    await route.continue();
  });

test.beforeEach(({ page }) => scenario(page, 'reset').then(() => {}));

const group = (page: Page, name: string) => page.getByRole('group', { name, exact: true });
/** After a full page load: wait for hydration, which would otherwise reset a field just filled. */
const ready = (page: Page) => expect(page.locator('main.admin[data-ready]')).toBeAttached();
const notice = (page: Page) => page.locator('.notice');

/** The colour of the card's lower left corner, once the editor has drawn. */
async function corner(page: Page) {
  await expect(page.getByRole('button', { name: 'Download PNG' })).toBeEnabled();
  return page.locator('canvas').evaluate((canvas: HTMLCanvasElement) => {
    const [r, g, b] = canvas.getContext('2d')!.getImageData(8, 1070, 1, 1).data;
    return (
      '#' +
      [r, g, b]
        .map((v) => v!.toString(16).padStart(2, '0'))
        .join('')
        .toUpperCase()
    );
  });
}

/** The families document.fonts has loaded, without quotes. */
function loadedFonts(page: Page) {
  return page.evaluate(() =>
    [...document.fonts]
      .filter((face) => face.status === 'loaded')
      .map((face) => face.family.replace(/"/g, '')),
  );
}

async function setColor(page: Page, pair: string, part: string, value: string) {
  await ready(page);
  await group(page, pair).getByLabel(`${part}, hexwaarde`).fill(value);
}

async function chooseFont(page: Page, role: string, family: string, weight: string) {
  await ready(page);
  await group(page, role).getByLabel('Lettertype').selectOption({ label: family });
  await group(page, role).getByLabel('Gewicht').selectOption(weight);
}

test('een beheerder publiceert revisie 2 na de vergelijkstap; de editor toont haar na herladen', async ({
  page,
  context,
}) => {
  await signIn(page, 'e', atelier);
  const nav = page.getByRole('navigation', { name: 'Onderdelen van het project' });
  await expect(nav.getByRole('link', { name: 'Beeld maken' })).toHaveAttribute(
    'aria-current',
    'page',
  );
  expect(await corner(page)).toBe('#123547');

  // A second editor stays open on revision 1 while the brand changes.
  const editor = await context.newPage();
  await editor.goto(atelier);
  expect(await corner(editor)).toBe('#123547');

  await nav.getByRole('link', { name: 'Huisstijl' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Huisstijl van Proefatelier');
  await expect(nav.getByRole('link', { name: 'Huisstijl' })).toHaveAttribute(
    'aria-current',
    'page',
  );
  const rows = page.locator('.rows .row');
  await expect(rows.first()).toContainText('Proefatelier');
  await expect(rows.first()).toContainText(/Gepubliceerd: revisie 1 op \d+ \w+/);
  await rows.first().click();

  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Proefatelier');
  await setColor(page, 'Hoofdkleuren', 'Achtergrond', '#0e2a38');
  await expect(page.locator('#primary-contrast')).toHaveText(/^Contrast 14,\d:1, goed leesbaar$/);
  await page.getByRole('button', { name: 'Publiceren…' }).click();

  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Revisie 2 publiceren');
  await expect(page.locator('figcaption')).toHaveText([
    'Nu gepubliceerd (revisie 1)',
    'Na publiceren (revisie 2)',
  ]);
  await expect(page.locator('.changes li')).toHaveText([
    'Hoofdkleuren, achtergrond: #123547 → #0E2A38',
  ]);
  await page.getByRole('button', { name: 'Publiceer revisie 2' }).click();
  await expect(page).toHaveURL(brand + '?gepubliceerd=2');
  await expect(notice(page)).toHaveText(
    'Revisie 2 is gepubliceerd. Redacteuren zien haar bij hun volgende beeld.',
  );
  await expect(rows.first()).toContainText('Gepubliceerd: revisie 2');

  // The open editor keeps the revision it loaded; a reload brings the new one.
  expect(await corner(editor)).toBe('#123547');
  await editor.reload();
  expect(await corner(editor)).toBe('#0E2A38');
});

test('de publiceerknop wacht op de paginascripts, ook bij een klik op de serverweergave', async ({
  page,
}, info) => {
  await signIn(page, 'e', brand + '/pilot-atelier');
  await ready(page);
  await page.getByLabel('Naam').fill('Proefatelier zomer');
  await page.getByRole('button', { name: 'Concept opslaan' }).click();
  await expect(notice(page)).toHaveText('Het concept is opgeslagen.');

  const path = brand + '/pilot-atelier/publiceren';
  const scripts = Promise.withResolvers<void>();
  let held = 0;
  let posts = 0;
  await page.route('**/_app/immutable/**/*.js', async (route) => {
    held++;
    await scripts.promise;
    await route.continue();
  });
  page.on('request', (request) => {
    if (request.method() === 'POST' && request.url() === app + path) posts++;
  });
  const button = page.getByRole('button', { name: 'Publiceer revisie 2' });
  try {
    await page.goto(path, { waitUntil: 'commit' });
    await expect.poll(() => held).toBeGreaterThan(0);
    await expect(button).toBeVisible();
    await expect(button).toBeDisabled();
    await expect(page.locator('main.admin[data-ready]')).toHaveCount(0);
    await page.setViewportSize({ width: 320, height: 900 });
    for (const size of ['', '200%']) {
      await page.evaluate((value) => (document.documentElement.style.fontSize = value), size);
      await fits(page, page.locator('.actions').last().locator('a, button'), !size);
      await button.hover();
      await expect(button).toHaveCSS('background-color', 'rgb(100, 100, 117)');
      // Send a real pointer click, even though Playwright normally waits for enabled controls.
      await button.click({ force: true });
      await expect(button).toBeDisabled();
      expect(posts).toBe(0);
      await expect(page).toHaveURL(path);
      await page.screenshot({
        path: info.outputPath(`publiceerstap-laden-320${size ? '-tekst-200' : ''}.png`),
        fullPage: true,
      });
    }
  } finally {
    scripts.resolve();
  }
  await expect(button).toBeEnabled();
  await ready(page);
  expect(posts).toBe(0);
  await button.click();
  await expect(notice(page)).toHaveText(/^Revisie 2 is gepubliceerd/);
  expect(posts).toBe(1);
});

test.describe('zonder JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('een beheerder kan via het gewone formulier publiceren', async ({ page }) => {
    await signIn(page, 'e', brand + '/pilot-atelier');
    await page.getByLabel('Naam').fill('Proefatelier zomer');
    await page.getByRole('button', { name: 'Publiceren…' }).click();
    await expect(page.locator('main.admin[data-ready]')).toHaveCount(0);
    const button = page.getByRole('button', { name: 'Publiceer revisie 2' });
    await expect(button).toHaveCount(1);
    await expect(button).toBeEnabled();
    await page.setViewportSize({ width: 320, height: 900 });
    for (const size of ['', '200%']) {
      await page.evaluate((value) => (document.documentElement.style.fontSize = value), size);
      await fits(page, page.locator('.actions').last().locator('a:visible, button:visible'), !size);
    }
    await button.click();
    await expect(notice(page)).toHaveText(/^Revisie 2 is gepubliceerd/);
  });
});

test('een nieuw profiel met te weinig contrast wacht op een betere kleur en krijgt het gekozen font', async ({
  page,
}) => {
  await signIn(page, 'e', brand);
  await expect(page).toHaveURL(brand);
  await page.getByRole('link', { name: 'Nieuw profiel' }).click();
  await page.getByRole('button', { name: 'Maak profiel' }).click();
  await expect(page.locator('#naam-problem')).toHaveText('Vul een naam in.');
  await ready(page);
  await page.getByLabel('Naam').fill('Zomeractie');
  await page.getByRole('button', { name: 'Maak profiel' }).click();
  await expect(page).toHaveURL(brand + '/pilot-atelier-zomeractie');
  // It starts from the first profile.
  await expect(group(page, 'Hoofdkleuren').getByLabel('Achtergrond, hexwaarde')).toHaveValue(
    '#123547',
  );

  await setColor(page, 'Hoofdkleuren', 'Achtergrond', '#777777');
  await expect(page.locator('#primary-contrast')).toHaveText(
    'Contrast 4,4:1, te laag: minimaal 4,5:1',
  );
  await page.getByRole('button', { name: 'Publiceren…' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Revisie 1 publiceren');
  await expect(page.getByText('Dit wordt de eerste revisie van dit profiel.')).toBeVisible();
  const reason = page.getByRole('link', {
    name: 'Hoofdkleuren, achtergrond: Contrast 4,4:1, te laag: minimaal 4,5:1',
  });
  await expect(reason).toBeVisible();
  await expect(page.getByRole('button', { name: /Publiceer/ })).toHaveCount(0);
  await reason.click();
  await expect(page).toHaveURL(brand + '/pilot-atelier-zomeractie#primary-background');

  // A broken value stays at its field, with a summary that links to it.
  await setColor(page, 'Hoofdkleuren', 'Achtergrond', 'blauw');
  await page.getByRole('button', { name: 'Concept opslaan' }).click();
  const summary = page.locator('.summary');
  await expect(summary).toContainText('Controleer deze velden');
  await expect(summary.getByRole('link')).toHaveText([
    'Hoofdkleuren, achtergrond: Gebruik een hexwaarde zoals #123547.',
  ]);
  await expect(page.locator('#primary-background')).toHaveAttribute('aria-invalid', 'true');

  await setColor(page, 'Hoofdkleuren', 'Achtergrond', '#0E2A38');
  await chooseFont(page, 'Titel', 'Bricolage Grotesque', '800');
  await chooseFont(page, 'Tekst', 'Funnel Sans', '400');
  await page.getByRole('button', { name: 'Concept opslaan' }).click();
  await expect(notice(page)).toHaveText('Het concept is opgeslagen.');
  await page.getByRole('button', { name: 'Publiceren…' }).click();
  await page.getByRole('button', { name: 'Publiceer revisie 1' }).click();
  await expect(notice(page)).toHaveText(/^Revisie 1 is gepubliceerd/);

  await page.getByRole('link', { name: 'Beeld maken' }).click();
  await expect(page.getByRole('button', { name: 'Download PNG' })).toBeEnabled();
  await page.getByLabel('Zomeractie').check();
  expect(await corner(page)).toBe('#0E2A38');
  expect(await loadedFonts(page)).toEqual(
    expect.arrayContaining([
      expect.stringMatching(/^dk-catalog-inter-[0-9a-f]{64}$/),
      expect.stringMatching(/^dk-catalog-bricolage-grotesque-[0-9a-f]{64}$/),
      expect.stringMatching(/^dk-catalog-funnel-sans-[0-9a-f]{64}$/),
    ]),
  );
});

test('een eigen lettertype met licentie komt in een profiel en in de editor', async ({ page }) => {
  await signIn(page, 'e', brand);
  await page.getByRole('link', { name: /Eigen lettertypen/ }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Eigen lettertypen');
  const add = page.getByRole('button', { name: 'Lettertype toevoegen' });

  // The browser finds a file that is no font before it is sent; the server does too.
  await ready(page);
  await page.getByLabel('Bestand').setInputFiles({
    name: 'logo.png',
    mimeType: 'image/png',
    buffer: Buffer.from('geen lettertype'),
  });
  await expect(page.locator('#bestand-problem')).toHaveText(
    'De browser kan dit bestand niet als lettertype lezen.',
  );
  const posted = await page.request.post(brand + '/lettertypen', {
    headers: { origin: app },
    multipart: {
      file: { name: 'x.woff2', mimeType: 'font/woff2', buffer: Buffer.from('<svg></svg>') },
      family: 'Merk Sans',
      weight: '700',
      license: 'Eigen',
      confirm: 'on',
    },
  });
  expect(posted.status()).toBe(400);
  expect(await posted.text()).toContain('Dit is geen lettertypebestand.');

  await page.getByLabel('Bestand').setInputFiles(ownFont);
  await expect(page.locator('#bestand-problem')).toHaveCount(0);
  await add.click();
  await expect(page.locator('.summary li')).toHaveText([
    'Vul de naam van het lettertype in, hooguit 100 tekens.',
    'Beschrijf de licentie, hooguit 500 tekens.',
    'Bevestig dat de licentie dit gebruik toestaat.',
  ]);
  await ready(page);
  await page.getByLabel('Bestand').setInputFiles(ownFont);
  await page.getByLabel('Naam van het lettertype').fill('Merk Sans');
  await page.getByLabel('Gewicht').selectOption('700');
  await page
    .getByLabel('Licentie', { exact: true })
    .fill('Gekocht door de organisatie, voor web en sociale media');
  await page.getByLabel(/De licentie staat toe/).check();
  await add.click();
  await expect(notice(page)).toHaveText(
    'Merk Sans 700 is toegevoegd. Je kunt het nu kiezen bij een profiel.',
  );
  await expect(page.locator('.fonts li')).toHaveCount(1);
  await expect(page.locator('.fonts li')).toContainText('Merk Sans, 700, vet');
  await expect(page.locator('.fonts li')).toContainText('WOFF2, geüpload op');
  await expect(page.locator('.fonts li')).toContainText('door Account e');
  await expect(page.locator('.fonts li')).toContainText(
    'Licentie: Gekocht door de organisatie, voor web en sociale media',
  );

  // The same family and weight again is refused.
  await ready(page);
  await page.getByLabel('Bestand').setInputFiles(ownFont);
  await page.getByLabel('Naam van het lettertype').fill('merk sans');
  await page.getByLabel('Gewicht').selectOption('700');
  await page.getByLabel('Licentie', { exact: true }).fill('Nog eens');
  await page.getByLabel(/De licentie staat toe/).check();
  await add.click();
  await expect(page.locator('#familie-problem')).toHaveText(
    'Dit project heeft al een bestand voor merk sans 700. Kies een ander gewicht of een andere naam.',
  );

  await page.goto(brand + '/pilot-atelier');
  await chooseFont(page, 'Titel', 'Merk Sans', '700');
  // A press before the browser has read the file waits for it, then publishes.
  await slowFonts(page);
  await page.getByRole('button', { name: 'Publiceren…' }).click();
  await expect(page.locator('.changes li')).toHaveText([
    'Lettertype titel: Inter 700 → Merk Sans 700 (eigen bestand)',
  ]);
  await page.getByRole('button', { name: 'Publiceer revisie 2' }).click();
  await expect(notice(page)).toHaveText(
    'Revisie 2 is gepubliceerd. Redacteuren zien haar bij hun volgende beeld.',
  );
  await page.unrouteAll();

  const file = page.waitForResponse(/\/projects\/pilot-atelier\/fonts\/font-[0-9a-f]{16}$/);
  await page.getByRole('link', { name: 'Beeld maken' }).click();
  const response = await file;
  expect(response.headers()['content-type']).toBe('font/woff2');
  expect(await response.body()).toEqual(await readFile(ownFont));
  const id = response.url().split('/').pop()!;
  await corner(page);
  expect(await loadedFonts(page)).toEqual(
    expect.arrayContaining([
      expect.stringMatching(new RegExp('^dk-font-' + id + '-[0-9a-f]{64}$')),
    ]),
  );

  // An editor of the project may load it; an editor of another project may not.
  await page.context().clearCookies();
  await signIn(page, 'a', atelier);
  expect((await page.request.get(`${atelier}/fonts/${id}`)).status()).toBe(200);
  await page.context().clearCookies();
  await signIn(page, 'b', collection);
  expect((await page.request.get(`${atelier}/fonts/${id}`)).status()).toBe(403);
  expect((await page.request.get(`${collection}/fonts/${id}`)).status()).toBe(404);
});

test('een lettertype met alleen de juiste eerste bytes krijgt geen publiceerknop en legt alleen zijn eigen profiel stil', async ({
  page,
}, info) => {
  await signIn(page, 'e', brand);
  // The server checks the first bytes only; a script that skips the browser gets it in.
  const added = await page.request.post(brand + '/lettertypen', {
    headers: { origin: app, accept: 'text/html' },
    multipart: {
      file: { name: 'kapot.woff2', mimeType: 'font/woff2', buffer: brokenFont },
      family: 'Kapot Sans',
      weight: '700',
      license: 'Proef',
      confirm: 'on',
    },
  });
  expect(added.url()).toContain('?toegevoegd=font-');

  // The edit page says it under the preview, the publish step has no button.
  await page.goto(brand + '/pilot-atelier');
  await chooseFont(page, 'Titel', 'Kapot Sans', '700');
  await expect(page.locator('figure + .problem')).toHaveText(
    'De browser kan Kapot Sans 700 niet lezen. Kies een ander lettertype.',
  );
  // A press before the browser has read the file waits, and then sends nothing.
  await slowFonts(page);
  await page.getByRole('button', { name: 'Publiceren…' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Revisie 2 publiceren');
  await page.getByRole('button', { name: 'Publiceer revisie 2' }).click();
  const summary = page.locator('.summary');
  await expect(summary).toContainText('Dit kan nog niet worden gepubliceerd');
  await expect(summary.getByRole('link')).toHaveText([
    'Lettertype titel: De browser kan dit lettertype niet lezen. Kies een ander lettertype.',
  ]);
  await expect(summary.getByRole('link')).toHaveAttribute(
    'href',
    brand + '/pilot-atelier#heading-font',
  );
  await expect(page.getByRole('button', { name: /Publiceer revisie/ })).toHaveCount(0);
  await expect(page).toHaveURL(brand + '/pilot-atelier/publiceren');
  await page.unrouteAll();
  await expect(page.locator('.actions').last().locator('a, button')).toHaveText([
    'Terug naar bewerken',
  ]);
  await page.setViewportSize({ width: 320, height: 900 });
  for (const size of ['', '200%']) {
    await page.evaluate((value) => (document.documentElement.style.fontSize = value), size);
    await fits(page, page.locator('.actions').last().locator('a'), !size);
    await page.screenshot({
      path: info.outputPath(`publiceerstap-kapot-320${size ? '-tekst-200' : ''}.png`),
      fullPage: true,
    });
  }
  await page.evaluate(() => (document.documentElement.style.fontSize = ''));
  await page.setViewportSize({ width: 1280, height: 900 });

  // Published without the browser, the editor drops only that profile.
  const forced = await page.request.post(brand + '/pilot-atelier/publiceren', {
    headers: { origin: app, accept: 'text/html' },
    form: { version: '2' },
  });
  expect(forced.url()).toContain('?gepubliceerd=2');
  await page.context().clearCookies();
  await signIn(page, 'a', atelier);
  const broken = page.getByRole('radio', { name: 'Proefatelier', exact: true });
  await expect(broken).toBeDisabled();
  await expect(page.getByRole('radio', { name: 'Proefatelier campagne' })).toBeChecked();
  const note =
    'Proefatelier is niet te gebruiken: de browser kan een lettertype ervan niet lezen. Vraag de beheerder van de huisstijl om het te vervangen.';
  await expect(page.locator('.unusable')).toHaveText(note);
  await expect(broken).toHaveAccessibleDescription(note);
  expect(await corner(page)).toBe('#7A1F3D');
  await expect(page.getByRole('status')).toHaveText('');
  await page.setViewportSize({ width: 320, height: 900 });
  for (const size of ['', '200%']) {
    await page.evaluate((value) => (document.documentElement.style.fontSize = value), size);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    await page.getByRole('group', { name: 'Huisstijl' }).screenshot({
      path: info.outputPath(`editor-kapot-320${size ? '-tekst-200' : ''}.png`),
    });
  }
});

test('een verminkt formulier geeft 400, ook een NUL-teken in een naam', async ({ page }) => {
  await signIn(page, 'e', brand);
  const post = (path: string, values: Record<string, string>) =>
    page.request.post(path, { headers: { origin: app, accept: 'text/html' }, form: values });
  // Hidden values that no page sends: a page of their own.
  for (const [path, values] of [
    [brand + '/pilot-atelier?/save', { ...form, version: 'abc' }],
    [brand + '/pilot-atelier?/review', { ...form, version: '99999999999' }],
    [brand + '/pilot-atelier?/revision', { revision: 'abc', version: '1' }],
    [brand + '/pilot-atelier?/revision', { revision: '1', version: '1.5' }],
    [brand + '/pilot-atelier/publiceren', { version: 'abc' }],
    [brand + '/pilot-atelier/publiceren', { version: '2147483648' }],
    [brand + '?/restore', { profileId: 'pilot-atelier\0' }],
  ] as const) {
    const response = await post(path, values);
    expect(response.status(), path).toBe(400);
    expect(await response.text(), path).toContain('Het formulier kwam niet goed aan');
  }
  // A name or licence with a NUL: a message at the field.
  const control = 'Deze tekst bevat een onzichtbaar teken. Typ hem opnieuw.';
  for (const [path, values] of [
    [brand + '/pilot-atelier?/save', { ...form, name: 'Atelier\0' }],
    [brand + '/nieuw', { name: 'Nieuw\0profiel' }],
  ] as const) {
    const response = await post(path, values);
    expect(response.status(), path).toBe(400);
    expect(await response.text(), path).toContain(control);
  }
  for (const [field, value] of [
    ['family', 'Merk\0Sans'],
    ['license', 'Gekocht\0'],
  ] as const) {
    const response = await page.request.post(brand + '/lettertypen', {
      headers: { origin: app },
      multipart: {
        file: { name: 'merk.woff2', mimeType: 'font/woff2', buffer: await readFile(ownFont) },
        family: 'Merk Sans',
        weight: '700',
        license: 'Eigen',
        confirm: 'on',
        [field]: value,
      },
    });
    expect(response.status(), field).toBe(400);
    expect(await response.text(), field).toContain(control);
  }
  // An address with a NUL is an address that does not exist.
  for (const path of [
    brand + '/%00',
    brand + '/pilot-atelier%00/publiceren',
    atelier + '/fonts/%00',
  ])
    expect((await page.goto(path))?.status(), path).toBe(404);
  // Nothing changed.
  await page.goto(brand);
  // Two profiles, as published, and the row of the own fonts.
  await expect(page.locator('.rows .row')).toHaveCount(4);
  await expect(page.locator('.rows .row').first()).toContainText('Gepubliceerd: revisie 1');
  await page.goto(brand + '/lettertypen');
  await expect(page.locator('.fonts li')).toHaveCount(0);
});

const addresses = [
  brand,
  brand + '/nieuw',
  brand + '/lettertypen',
  brand + '/logos',
  brand + '/pilot-atelier',
  brand + '/pilot-atelier/publiceren',
  brand + '/pilot-atelier/archiveren',
];
const actions = [
  brand + '?/restore',
  brand + '/nieuw',
  brand + '/lettertypen',
  brand + '/logos',
  brand + '/pilot-atelier?/save',
  brand + '/pilot-atelier?/review',
  brand + '/pilot-atelier?/revision',
  brand + '/pilot-atelier/publiceren',
  brand + '/pilot-atelier-campagne/archiveren',
];
const form = {
  name: 'Overgenomen',
  version: '1',
  revision: '1',
  profileId: 'pilot-atelier-campagne',
  'primary.background': '#000000',
  'primary.foreground': '#FFFFFF',
  'heading.font': 'catalog:inter',
  'heading.weight': '700',
  'body.font': 'catalog:inter',
  'body.weight': '400',
};

test('een redacteur ziet geen navigatierij en krijgt 403 op elk beheeradres, ook met POST', async ({
  page,
}) => {
  await signIn(page, 'a', atelier);
  await expect(page.locator('.project')).toHaveText('Proefatelier');
  await expect(page.getByRole('navigation')).toHaveCount(0);
  for (const path of addresses) {
    const response = await page.goto(path);
    expect(response?.status(), path).toBe(403);
    await expect(page.getByRole('heading')).toHaveText(forbidden);
    const data = await page.request.get(path + '/__data.json');
    expect(await data.text(), path).toContain('"status":403');
    expect(await data.text(), path).not.toContain('#7A1F3D');
  }
  await page.getByRole('link', { name: 'Naar Beeld maken' }).click();
  await expect(page).toHaveURL(atelier);
  for (const path of actions) {
    // As a browser posts a form without script, and as the enhanced form does.
    const response = await page.request.post(path, {
      headers: { origin: app, accept: 'text/html' },
      form,
    });
    expect(response.status(), path).toBe(403);
    expect(await response.text(), path).toContain(forbidden);
    const enhanced = await page.request.post(path, {
      headers: { origin: app, accept: 'application/json', 'x-sveltekit-action': 'true' },
      form,
    });
    expect(await enhanced.json(), path).toMatchObject({
      type: 'error',
      error: { status: 403, reason: 'brand' },
    });
  }
  // Nothing changed: both profiles, as published.
  await page.reload();
  await expect(
    page
      .locator('fieldset')
      .filter({ has: page.getByText('Huisstijl', { exact: true }) })
      .locator('.choice'),
  ).toHaveText(['Proefatelier', 'Proefatelier campagne']);
  // Without the project there is no brand either.
  for (const path of [collection + '/huisstijl', collection + '/huisstijl/pilot-collectie']) {
    expect((await page.goto(path))?.status(), path).toBe(403);
    await expect(page.getByRole('heading')).toHaveText(denied);
  }
});

test('een ingetrokken beheerrol geeft bij de volgende aanvraag 403; de editor werkt nog', async ({
  page,
}) => {
  await signIn(page, 'e', brand);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Huisstijl van Proefatelier');
  await scenario(page, 'revoke-brand');
  expect((await page.reload())?.status()).toBe(403);
  await expect(page.getByRole('heading')).toHaveText(forbidden);
  const post = await page.request.post(brand + '/pilot-atelier?/save', {
    headers: { origin: app },
    form,
  });
  expect(post.status()).toBe(403);
  await page.goto(atelier);
  await expect(page.getByRole('navigation')).toHaveCount(0);
  expect(await corner(page)).toBe('#123547');
  await scenario(page, 'restore-brand');
  await page.goto(brand);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Huisstijl van Proefatelier');
});

test('een profiel van een ander project is onbereikbaar, ook voor een beheerder', async ({
  page,
}) => {
  await signIn(page, 'e', brand);
  for (const path of [
    brand + '/pilot-collectie',
    brand + '/pilot-collectie/publiceren',
    brand + '/pilot-collectie/archiveren',
    brand + '/bestaat-niet',
  ])
    expect((await page.goto(path))?.status(), path).toBe(404);
  for (const path of [
    brand + '/pilot-collectie?/save',
    brand + '/pilot-collectie/publiceren',
    brand + '/pilot-collectie/archiveren',
  ]) {
    const response = await page.request.post(path, { headers: { origin: app }, form });
    expect(response.status(), path).toBe(404);
  }
  const restore = await page.request.post(brand + '?/restore', {
    headers: { origin: app },
    form: { profileId: 'pilot-collectie' },
  });
  expect(restore.status()).toBe(404);
  expect((await page.goto(collection + '/huisstijl'))?.status()).toBe(403);
});

test('archiveren vraagt een bevestiging en laat het laatste gepubliceerde profiel staan', async ({
  page,
}) => {
  await signIn(page, 'e', brand + '/pilot-atelier-campagne');
  await page.getByRole('link', { name: 'Profiel archiveren' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Proefatelier campagne archiveren',
  );
  await expect(
    page.getByText(
      'Redacteuren kunnen dit profiel niet meer kiezen. Bestaande beelden veranderen niet.',
    ),
  ).toBeVisible();
  await page.getByRole('link', { name: 'Annuleren' }).click();
  await expect(page).toHaveURL(brand + '/pilot-atelier-campagne');
  await page.getByRole('link', { name: 'Profiel archiveren' }).click();
  await page.getByRole('button', { name: 'Archiveer profiel' }).click();
  await expect(notice(page)).toHaveText('Proefatelier campagne is gearchiveerd.');
  await expect(page.locator('summary')).toHaveText('Gearchiveerd (1)');

  await page.goto(atelier);
  await expect(
    page
      .locator('fieldset')
      .filter({ has: page.getByText('Huisstijl', { exact: true }) })
      .locator('.choice'),
  ).toHaveCount(0);
  await page.goto(brand + '/pilot-atelier/archiveren');
  await expect(page.getByText(/Dit is het laatste gepubliceerde profiel/)).toBeVisible();
  await expect(page.getByRole('button', { name: 'Archiveer profiel' })).toHaveCount(0);
  const forced = await page.request.post(brand + '/pilot-atelier/archiveren', {
    headers: { origin: app },
    form: {},
  });
  expect(forced.status()).toBe(409);

  await page.goto(brand);
  await page.locator('summary').click();
  await page.getByRole('button', { name: 'Terugzetten' }).click();
  await expect(notice(page)).toHaveText('Proefatelier campagne staat weer bij de profielen.');
  await page.goto(atelier);
  await expect(
    page
      .locator('fieldset')
      .filter({ has: page.getByText('Huisstijl', { exact: true }) })
      .locator('.choice'),
  ).toHaveText(['Proefatelier', 'Proefatelier campagne']);
});

test('een gelijktijdige wijziging overschrijft niets', async ({ page, context }) => {
  await signIn(page, 'e', brand + '/pilot-atelier');
  const other = await context.newPage();
  await other.goto(brand + '/pilot-atelier');
  await ready(page);
  await page.getByLabel('Naam').fill('Eerste');
  await page.getByRole('button', { name: 'Concept opslaan' }).click();
  await expect(notice(page)).toHaveText('Het concept is opgeslagen.');
  await ready(other);
  await other.getByLabel('Naam').fill('Tweede');
  await other.getByRole('button', { name: 'Concept opslaan' }).click();
  await expect(other.getByRole('alert')).toContainText(
    'Iemand anders heeft dit concept net gewijzigd. Herlaad de pagina; je eigen wijzigingen gaan dan verloren.',
  );
  await other.getByRole('button', { name: 'Herlaad' }).click();
  await expect(other.getByLabel('Naam')).toHaveValue('Eerste');
  // Publishing checks the version it showed as well.
  await other.goto(brand + '/pilot-atelier/publiceren');
  await ready(page);
  await page.getByLabel('Naam').fill('Derde');
  await page.getByRole('button', { name: 'Concept opslaan' }).click();
  await other.getByRole('button', { name: 'Publiceer revisie 2' }).click();
  await expect(other.getByRole('alert')).toContainText('Iemand anders heeft dit concept');
});

test('een eerdere revisie komt terug als concept', async ({ page }) => {
  await signIn(page, 'e', brand + '/pilot-atelier');
  await ready(page);
  await page.getByLabel('Naam').fill('Atelier nieuw');
  await page.getByRole('button', { name: 'Publiceren…' }).click();
  await page.getByRole('button', { name: 'Publiceer revisie 2' }).click();
  await page.goto(brand + '/pilot-atelier');
  const revisions = page.locator('summary', { hasText: 'Eerdere revisies (2)' });
  const marker = () => revisions.evaluate((el) => getComputedStyle(el, '::before'));
  expect((await marker()).content).toBe('"▸"');
  await revisions.click();
  await expect.poll(async () => (await marker()).transform).not.toBe('none');
  await expect(page.locator('.listing li > span').nth(1)).toHaveText(/^Revisie 1, \d+ \w+ \d{4}$/);
  await expect(page.locator('.listing li > span').nth(0)).toHaveText(
    /^Revisie 2, \d+ \w+ \d{4}, Account e$/,
  );
  await page.getByRole('button', { name: 'Gebruik als concept' }).nth(1).click();
  await expect(notice(page)).toHaveText(
    'Revisie 1 staat in het concept. Publiceer om haar weer te gebruiken.',
  );
  await expect(page.getByLabel('Naam')).toHaveValue('Proefatelier');
  await page.goto(brand);
  await expect(page.locator('.rows .row').first()).toContainText('Concept met wijzigingen');
});

test('zonder gepubliceerd profiel zegt de editor wie moet publiceren', async ({ page }) => {
  await scenario(page, 'no-profiles');
  await signIn(page, 'a', atelier);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Er is nog geen huisstijl voor dit project.',
  );
  await expect(
    page.getByText(
      'De beheerder van de huisstijl van je organisatie moet eerst een profiel publiceren.',
    ),
  ).toBeVisible();
  await page.context().clearCookies();
  await signIn(page, 'e', atelier);
  await page.locator('main').getByRole('link', { name: 'Huisstijl' }).click();
  await expect(page).toHaveURL(brand);
});

// ── UI-gate ──────────────────────────────────────────────────────────────────

/**
 * Labels whole, tap areas of 44 × 44, no clipping, no break inside a word, no
 * sideways scroll. With normal text each label is one line; with twice the text
 * a label may wrap between words inside its own control.
 */
async function fits(page: Page, controls: Locator, oneLine: boolean) {
  for (const control of await controls.all())
    expect(
      await control.evaluate((el) => {
        const { wordBreak, overflowWrap, textOverflow } = getComputedStyle(el);
        const range = document.createRange();
        range.selectNodeContents(el);
        const lines = new Set([...range.getClientRects()].map(({ top }) => Math.round(top)));
        return {
          size: el.clientWidth >= 44 && el.clientHeight >= 44,
          whole: el.scrollWidth <= el.clientWidth && el.scrollHeight <= el.clientHeight,
          words: [wordBreak, overflowWrap].every((value) => value === 'normal'),
          clip: textOverflow === 'clip',
          lines: lines.size,
        };
      }),
      (await control.textContent()) ?? undefined,
    ).toMatchObject({
      size: true,
      whole: true,
      words: true,
      clip: true,
      ...(oneLine ? { lines: 1 } : {}),
    });
  const width = page.viewportSize()!.width;
  // Elements and text that reach past the viewport, to name the culprit.
  const wide = await page.evaluate((width) => {
    const found: string[] = [];
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const range = document.createRange();
      range.selectNodeContents(node);
      const right = Math.max(0, ...[...range.getClientRects()].map((rect) => rect.right));
      if (right > width + 0.5)
        found.push(
          `text in ${node.parentElement?.tagName}: ${node.textContent?.trim()} (${right})`,
        );
    }
    for (const el of document.querySelectorAll('body *')) {
      const right = el.getBoundingClientRect().right;
      const inner = [...el.children].some((child) => child.getBoundingClientRect().right > width);
      if (right > width + 0.5 && !inner) found.push(`${el.tagName}.${el.className} (${right})`);
    }
    return found;
  }, width);
  expect(wide, 'elements wider than the viewport').toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
}

/** Each action can be reached with Tab and shows its focus. */
async function focusable(page: Page, controls: Locator) {
  for (const control of await controls.all()) {
    await control.focus();
    await expect(control).toHaveCSS('outline-style', 'solid');
  }
}

const groups: { name: string; path: string; labels: string[] }[] = [
  {
    name: 'opslaan-en-publiceren',
    path: brand + '/pilot-atelier',
    labels: ['Concept opslaan', 'Publiceren…'],
  },
  {
    name: 'publiceerstap',
    path: brand + '/pilot-atelier/publiceren',
    labels: ['Publiceer revisie 2', 'Terug naar bewerken'],
  },
  {
    name: 'archiveren',
    path: brand + '/pilot-atelier-campagne/archiveren',
    labels: ['Archiveer profiel', 'Annuleren'],
  },
  {
    name: 'nieuw-profiel',
    path: brand + '/nieuw',
    labels: ['Maak profiel', 'Terug naar de huisstijl'],
  },
  {
    name: 'lettertype',
    path: brand + '/lettertypen',
    labels: ['Lettertype toevoegen', 'Terug naar de huisstijl'],
  },
];

for (const { name, path, labels } of groups)
  test(`UI-gate: ${name} op 320 CSS px (640 bij 200% zoom) en met dubbele tekst`, async ({
    page,
  }, info) => {
    await signIn(page, 'e', brand + '/pilot-atelier');
    if (name === 'publiceerstap') {
      // Something to publish, so the button is there.
      await ready(page);
      await page
        .getByLabel('Naam')
        .fill('Proefatelierzomercampagnetweeduizendzevenentwintig, met een lange naam');
      await page.getByRole('button', { name: 'Concept opslaan' }).click();
      await expect(notice(page)).toHaveText('Het concept is opgeslagen.');
    }
    await page.goto(path);
    const actions = page.locator('.actions').last().locator('a, button');
    await expect(actions).toHaveText(labels);
    if (name === 'publiceerstap') await expect(actions.first()).toBeEnabled();
    await focusable(page, actions);
    for (const width of [320, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      for (const size of ['', '200%']) {
        await page.evaluate((value) => (document.documentElement.style.fontSize = value), size);
        await fits(page, actions, !size);
        const suffix = `${width}${size ? '-tekst-200' : ''}`;
        await page.screenshot({ path: info.outputPath(`${name}-${suffix}.png`), fullPage: true });
      }
    }
  });

test('UI-gate: navigatierij en bloklinks met Tab en Enter, op 320 CSS px', async ({
  page,
}, info) => {
  await signIn(page, 'e', atelier);
  await page.setViewportSize({ width: 320, height: 900 });
  const nav = page.getByRole('navigation').getByRole('link');
  await expect(nav).toHaveText(['Beeld maken', 'Huisstijl']);
  for (const size of ['', '200%']) {
    await page.evaluate((value) => (document.documentElement.style.fontSize = value), size);
    await fits(page, nav, true);
  }
  await page.evaluate(() => (document.documentElement.style.fontSize = ''));
  // Afmelden, then the two items of the navigation row.
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  await expect(nav.first()).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(nav.last()).toBeFocused();
  await expect(nav.last()).toHaveCSS('outline-style', 'solid');
  await expect(nav.last()).toHaveCSS('text-decoration-line', 'none');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(brand);
  await expect(nav.last()).toHaveAttribute('aria-current', 'page');
  await expect(nav.last()).toHaveCSS('border-bottom-style', 'solid');

  const rows = page.locator('.rows .row');
  await expect(rows).toHaveCount(4);
  for (const row of await rows.all()) {
    await expect(row).toHaveCSS('text-decoration-line', 'none');
    await expect(row.locator('.chevron')).toBeVisible();
  }
  for (const size of ['', '200%']) {
    await page.evaluate((value) => (document.documentElement.style.fontSize = value), size);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    for (const row of await rows.all())
      expect(
        await row.evaluate((el) => el.clientHeight >= 44 && el.scrollWidth <= el.clientWidth),
      ).toBe(true);
    await page.screenshot({
      path: info.outputPath(`overzicht-320${size ? '-tekst-200' : ''}.png`),
      fullPage: true,
    });
  }
  await page.evaluate(() => (document.documentElement.style.fontSize = ''));
  await rows.nth(1).focus();
  await expect(rows.nth(1)).toHaveCSS('outline-style', 'solid');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(brand + '/pilot-atelier-campagne');
  // The edit page in one column, also with twice the text.
  for (const size of ['', '200%']) {
    await page.evaluate((value) => (document.documentElement.style.fontSize = value), size);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    await page.screenshot({
      path: info.outputPath(`profiel-320${size ? '-tekst-200' : ''}.png`),
      fullPage: true,
    });
  }
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.evaluate(() => (document.documentElement.style.fontSize = ''));
  await page.screenshot({ path: info.outputPath('profiel-1280.png'), fullPage: true });
});

test('na een nieuwe aanmelding komt een beheerder terug op het beheeradres', async ({ page }) => {
  await signIn(page, 'e', brand + '/pilot-atelier/publiceren');
  await expect(page).toHaveURL(brand + '/pilot-atelier/publiceren');
});
