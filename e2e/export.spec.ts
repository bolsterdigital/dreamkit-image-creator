// The numbers follow "Proeven bij stap A" in docs/plans/done/dki-4-beeld-naar-cms.md.
import { expect, test, type BrowserContext, type Page } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { app, atelier, collection, issuer, scenario, signIn, uploadLogo } from './support.ts';

const cms = 'http://localhost:4291';
const schema = 'dreamkit.image-export/draft-1';
const alt = 'Geef de buurt meer groen. Plant mee op zaterdag 12 juni';
const storedAt = (name: string) => `Het beeld staat in Media van ${name}.`;
const gone =
  'De pagina in je CMS is niet meer open. Download het beeld of open de beeldmaker opnieuw vanuit Media.';
const unknown =
  'We weten niet of het beeld is opgeslagen. Kijk eerst in Media voordat je het opnieuw probeert.';
const declined = 'Het CMS heeft het beeld geweigerd. Download het beeld.';

type Site = 'site-1' | 'site-2';
interface Item {
  exportKey: string;
  title: string;
  alt: string;
  name: string;
  type: string;
  png: string;
}

const media = (site: Site) => `${cms}/sites/${site}/media`;
const items = async (page: Page, site: Site) =>
  (await (await page.request.get(media(site))).json()) as Item[];
const send = (editor: Page) => editor.getByRole('button', { name: 'Zet in Media' });
const download = (editor: Page) => editor.getByRole('button', { name: 'Download PNG' });
const back = (editor: Page) => editor.getByRole('button', { name: 'Sluit en ga terug' });
const status = (editor: Page) => editor.getByRole('status');

/** Opens the editor from the CMS page, through Dreamkit ID when there is no session. */
async function openEditor(page: Page, site: Site, account?: 'a' | 'b' | 'd') {
  await page.goto(media(site) + '/create');
  const opened = page.context().waitForEvent('page');
  await page.getByRole('button', { name: 'Maak een beeld' }).click();
  const editor = await opened;
  if (account) {
    await expect(editor).toHaveTitle('Dreamkit ID');
    await editor.getByRole('link', { name: 'Account ' + account }).click();
  }
  await expect(download(editor)).toBeEnabled();
  return editor;
}

/** Counts the messages a window got, so a test can tell "ignored" from "not there yet". */
async function countMessages(context: BrowserContext) {
  await context.addInitScript(() => {
    const counter = window as unknown as { received: number };
    counter.received = 0;
    window.addEventListener('message', () => counter.received++);
  });
  return (page: Page) => page.evaluate(() => (window as unknown as { received: number }).received);
}

test.beforeEach(({ page }) => scenario(page, 'reset').then(() => {}));

for (const [number, policy] of [
  [1, undefined],
  [2, 'cms-allow-popups'],
] as const)
  test(`proef ${number}: aanmelden vanuit het CMS en exporteren (${policy ?? 'geen header'})`, async ({
    page,
  }) => {
    if (policy) await scenario(page, policy);
    const editor = await openEditor(page, 'site-1', 'a');
    await expect(editor.getByLabel('Alt-tekst')).toHaveValue(alt);
    await expect(editor.getByText(/openbaar/)).toHaveText(
      'Het beeld wordt openbaar in Media van Proefsite Atelier.',
    );
    await send(editor).click();
    await expect(status(editor)).toHaveText(storedAt('Proefsite Atelier'));

    const [item, ...others] = await items(page, 'site-1');
    expect(others).toEqual([]);
    expect(item).toMatchObject({
      title: 'Geef de buurt meer groen',
      alt,
      name: 'geef-de-buurt-meer-groen.png',
      type: 'image/png',
    });
    expect(item!.exportKey).toMatch(/^[0-9a-f-]{36}\.1\.vierkant$/);
    const png = Buffer.from(item!.png, 'base64');
    expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1080, 1080]);
    const preview = await editor
      .locator('canvas')
      .evaluate((canvas) => (canvas as HTMLCanvasElement).toDataURL());
    expect(preview === 'data:image/png;base64,' + item!.png).toBe(true);

    const closed = editor.waitForEvent('close');
    // The window is gone before the click can report back.
    await back(editor)
      .click()
      .catch(() => {});
    await closed;
    const link = page.getByRole('link', { name: 'Bekijk “Geef de buurt meer groen” in Media' });
    await expect(link).toHaveAttribute('href', '/sites/site-1/media/1');
  });

test('proef 2: met same-origin blijft alleen de download over', async ({ page }) => {
  await scenario(page, 'cms-same-origin');
  const editor = await openEditor(page, 'site-1', 'a');
  expect(await editor.evaluate(() => window.opener)).toBeNull();
  await expect(send(editor)).toHaveCount(0);
  await expect(editor.getByLabel('Alt-tekst')).toHaveCount(0);
  const file = editor.waitForEvent('download');
  await download(editor).click();
  expect((await file).suggestedFilename()).toBe('pilot-atelier.png');
});

test('proef 3: twee sites op één origin krijgen elk alleen hun eigen beeld', async ({
  page,
  context,
}) => {
  const second = await context.newPage();
  const one = await openEditor(page, 'site-1', 'd');
  const two = await openEditor(second, 'site-2');
  await one.getByLabel('Titel', { exact: true }).fill('Voor het atelier');
  await two.getByLabel('Titel', { exact: true }).fill('Voor de collectie');
  await Promise.all([send(one).click(), send(two).click()]);
  await expect(status(one)).toHaveText(storedAt('Proefsite Atelier'));
  await expect(status(two)).toHaveText(storedAt('Proefsite Collectie'));
  expect((await items(page, 'site-1')).map(({ title }) => title)).toEqual(['Voor het atelier']);
  expect((await items(page, 'site-2')).map(({ title }) => title)).toEqual(['Voor de collectie']);
});

test('proef 3: een site met de projectsleutel van een ander krijgt geen verbinding', async ({
  page,
  context,
}) => {
  const received = await countMessages(context);
  await scenario(page, 'cms-wrong-project');
  const editor = await openEditor(page, 'site-2', 'd');
  await expect(editor.locator('.project')).toHaveText('Proefatelier');
  await expect.poll(() => received(editor)).toBe(1);
  await expect(send(editor)).toHaveCount(0);
});

test('proef 4: een ander project in hetzelfde venster bereikt het eerste CMS niet', async ({
  page,
  context,
}) => {
  const received = await countMessages(context);
  const editor = await openEditor(page, 'site-1', 'd');
  await expect(send(editor)).toBeEnabled();
  const before = await received(page);
  await editor.goto(collection);
  await expect(editor.locator('.project')).toHaveText('Proefcollectie');
  // The page hears that another project opened, and does not answer.
  await expect.poll(() => received(page)).toBe(before + 1);
  await expect(download(editor)).toBeEnabled();
  expect(await received(editor)).toBe(0);
  await expect(send(editor)).toHaveCount(0);
  expect(await items(page, 'site-1')).toEqual([]);

  // Back in its own project the same two windows find each other again.
  await editor.goto(atelier);
  await expect(send(editor)).toBeEnabled();
});

test('proef 5: een vreemd of verkeerd bericht verandert niets', async ({ page, context }) => {
  const received = await countMessages(context);
  const connected = { schema, kind: 'connected', project: 'pilot-atelier', site: 'site-1' };
  const { site: _, ...withoutSite } = connected;
  type Opener = Window & { editor: Window; exports: { exportKey: string }[] };

  /** Opens the editor with a page that only says what this test tells it to say. */
  async function open(from: string) {
    await page.goto(from);
    const opened = context.waitForEvent('page');
    await page.evaluate((address) => {
      const own = window as unknown as Opener;
      own.exports = [];
      own.editor = window.open(address)!;
      window.addEventListener('message', ({ data }) => {
        if (data.kind === 'export') own.exports.push(data);
      });
    }, app + atelier);
    const editor = await opened;
    await expect(download(editor)).toBeEnabled();
    return editor;
  }
  const post = (message: unknown) =>
    page.evaluate((data) => (window as unknown as Opener).editor.postMessage(data, '*'), message);
  /** The same origin and the right words, but from another window. */
  const postFromFrame = (message: unknown) =>
    page.evaluate(async (data) => {
      const frame = document.createElement('iframe');
      document.body.append(frame);
      (frame.contentWindow as unknown as { eval(code: string): void }).eval(
        `parent.editor.postMessage(${JSON.stringify(data)}, '*')`,
      );
    }, message);

  await signIn(page, 'a', atelier);
  await expect(page.locator('.project')).toBeVisible();

  const elsewhere = await open(issuer + '/elders');
  await post(connected);
  await expect.poll(() => received(elsewhere)).toBe(1);
  await expect(send(elsewhere)).toHaveCount(0);
  await elsewhere.close();

  const editor = await open(cms + '/elders');
  const wrong = [
    { ...connected, project: 'pilot-collectie' },
    { ...connected, site: 'site-2' },
    withoutSite,
    { ...connected, schema: 'dreamkit.image-export/draft-2' },
    { ...connected, kind: 'ready' },
    { ...connected, origin: cms },
    [connected],
    'connected',
    null,
  ];
  for (const message of wrong) await post(message);
  await postFromFrame(connected);
  await expect.poll(() => received(editor)).toBe(wrong.length + 1);
  await expect(send(editor)).toHaveCount(0);

  await post(connected);
  await expect(send(editor)).toBeEnabled();
  const heard = await received(page);
  await send(editor).click();
  // Answer the new `ready`, first as another site.
  await expect.poll(() => received(page)).toBe(heard + 1);
  await post({ ...connected, site: 'site-2' });
  await post(connected);
  await expect
    .poll(() => page.evaluate(() => (window as unknown as Opener).exports.length))
    .toBe(1);
  const { exportKey } = await page.evaluate(() => (window as unknown as Opener).exports[0]!);
  const stored = { schema, kind: 'stored', project: 'pilot-atelier', exportKey };
  const before = await received(editor);
  const wrongAnswers = [
    { ...stored, exportKey: exportKey + '0' },
    { ...stored, project: 'pilot-collectie' },
    { ...stored, kind: 'refused', reason: 'anders' },
    { ...stored, kind: 'refused', reason: 'rejected', message: 'x'.repeat(301) },
    connected,
  ];
  for (const message of wrongAnswers) await post(message);
  await postFromFrame(stored);
  await expect.poll(() => received(editor)).toBe(before + wrongAnswers.length + 1);
  await expect(status(editor)).toHaveText('Bezig met opslaan…');
  await post(stored);
  await expect(status(editor)).toHaveText(storedAt('Proefsite Atelier'));
});

test('proef 6: elke weigering is uitgelegd en het ontwerp blijft staan', async ({ page }) => {
  const editor = await openEditor(page, 'site-1', 'a');
  await editor.getByLabel('Titel', { exact: true }).fill('Een straat vol bomen');
  await editor.getByLabel('Alt-tekst').fill('Oproep voor meer bomen');
  const preview = () =>
    editor.locator('canvas').evaluate((canvas) => (canvas as HTMLCanvasElement).toDataURL());
  const design = await preview();

  let answer!: (status: number, body: string) => Promise<void>;
  let arrived!: () => void;
  await page.route(media('site-1'), (route) => {
    answer = (status, body) =>
      status ? route.fulfill({ status, body }) : route.abort('connectionreset');
    arrived();
  });
  const tooLarge = 'Het bestand is groter dan 2 MB.';
  for (const [code, body, text] of [
    [
      401,
      'niet tonen',
      'Je bent afgemeld in je CMS. Meld je daar in een ander tabblad aan en probeer het opnieuw.',
    ],
    [
      403,
      'niet tonen',
      'Je mag in dit CMS geen beelden toevoegen. Download het beeld of vraag de beheerder om toegang.',
    ],
    [413, tooLarge, tooLarge],
    [413, '', declined],
    [422, 'Dit type <b>kan niet</b>.', 'Dit type <b>kan niet</b>.'],
    [422, '', declined],
    [500, 'niet tonen', unknown],
    [0, '', unknown],
  ] as const) {
    const upload = new Promise<void>((resolve) => (arrived = resolve));
    await send(editor).click();
    await upload;
    await expect(status(editor)).toHaveText('Bezig met opslaan…');
    await expect(send(editor)).toHaveAttribute('aria-disabled', 'true');
    await expect(send(editor)).toBeFocused();
    const fields = editor.locator('textarea, input');
    expect(await fields.count()).toBe(7);
    for (const field of await fields.all()) await expect(field).toBeDisabled();

    await answer(code, body);
    await expect(status(editor)).toHaveText(text);
    for (const field of await fields.all()) await expect(field).toBeEnabled();
    await expect(send(editor)).toBeEnabled();
    await expect(download(editor)).toBeEnabled();
    await expect(editor.getByLabel('Titel', { exact: true })).toHaveValue('Een straat vol bomen');
    await expect(editor.getByLabel('Alt-tekst')).toHaveValue('Oproep voor meer bomen');
    expect((await preview()) === design).toBe(true);
  }
  expect(await items(page, 'site-1')).toEqual([]);

  // Nothing changed, so the export that finally works still has the first key.
  await page.unroute(media('site-1'));
  await send(editor).click();
  await expect(status(editor)).toHaveText(storedAt('Proefsite Atelier'));
  expect((await items(page, 'site-1')).map(({ exportKey }) => exportKey.split('.')[1])).toEqual([
    '1',
  ]);
});

for (const [name, leave] of [
  ['gesloten', (page: Page) => page.close()],
  ['herladen', (page: Page) => page.reload()],
  ['verlaten', (page: Page) => page.goto(app + '/health')],
] as const)
  test(`proef 6: een ${name} CMS-pagina krijgt geen bestand`, async ({ page }) => {
    const editor = await openEditor(page, 'site-1', 'a');
    await editor.getByLabel('Titel', { exact: true }).fill('Een straat vol bomen');
    await expect(send(editor)).toBeEnabled();
    await leave(page);
    await send(editor).click();
    await expect(status(editor)).toHaveText('Bezig met opslaan…');
    await expect(status(editor)).toHaveText(gone);
    await expect(editor.getByLabel('Titel', { exact: true })).toHaveValue('Een straat vol bomen');
    expect(await items(editor, 'site-1')).toEqual([]);
    const file = editor.waitForEvent('download');
    await download(editor).click();
    await file;
  });

test('proef 6: zonder antwoord blijft de uitkomst na 150 seconden onbekend', async ({
  page,
  context,
}) => {
  await context.clock.install();
  const editor = await openEditor(page, 'site-1', 'a');
  // A page that never hears back from its own server, and so never answers.
  await page.evaluate(() => {
    window.fetch = () => {
      document.title = 'Bezig';
      return new Promise(() => {});
    };
  });
  await send(editor).click();
  await expect(page).toHaveTitle('Bezig');
  await editor.clock.runFor(140_000);
  await expect(status(editor)).toHaveText('Bezig met opslaan…');
  await editor.clock.runFor(10_000);
  await expect(status(editor)).toHaveText(unknown);
  await expect(send(editor)).toBeEnabled();
});

test('proef 7: alleen een wijziging geeft een nieuwe revisie', async ({ page }) => {
  const editor = await openEditor(page, 'site-1', 'a');
  const title = editor.getByLabel('Titel', { exact: true });
  const ownAlt = editor.getByLabel('Alt-tekst');
  const store = async () => {
    await send(editor).click();
    await expect(status(editor)).toHaveText(storedAt('Proefsite Atelier'));
  };
  await store();
  await title.fill('Een andere titel');
  // The message was about the earlier version.
  await expect(status(editor)).toHaveText('');
  await expect(ownAlt).toHaveValue('Een andere titel. Plant mee op zaterdag 12 juni');
  await store();
  await ownAlt.fill('Eigen tekst');
  await store();
  await editor.getByLabel('Proefatelier campagne').check();
  await store();
  await title.fill('Nog een titel');
  await expect(ownAlt).toHaveValue('Eigen tekst');
  await title.fill('Een andere titel');
  await expect(status(editor)).toHaveText(storedAt('Proefsite Atelier'));

  const keys = (await items(page, 'site-1')).map(({ exportKey }) => exportKey.split('.'));
  expect(new Set(keys.map(([design]) => design)).size).toBe(1);
  expect(keys.map(([, revision]) => revision)).toEqual(['1', '2', '3', '4']);

  await ownAlt.fill('  ');
  await expect(status(editor)).toHaveText('Vul een alt-tekst in.');
  await expect(send(editor)).toBeDisabled();
  await expect(download(editor)).toBeEnabled();
});

test('proef 8: de hele route met alleen het toetsenbord', async ({ page, context }) => {
  await page.goto(media('site-1') + '/create');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Maak een beeld' })).toBeFocused();
  const opened = context.waitForEvent('page');
  await page.keyboard.press('Enter');
  const editor = await opened;
  await expect(editor).toHaveTitle('Dreamkit ID');
  await editor.keyboard.press('Tab');
  await editor.keyboard.press('Enter');
  await expect(send(editor)).toBeEnabled();

  for (const control of [
    editor.getByRole('button', { name: 'Afmelden' }),
    editor.getByLabel('Titel', { exact: true }),
    editor.getByLabel('Bijtekst (optioneel)'),
    editor.getByLabel('Tekst op kleurvlak'),
    editor.getByLabel('Proefatelier', { exact: true }),
    editor.getByLabel('Alt-tekst'),
  ]) {
    await editor.keyboard.press('Tab');
    await expect(control).toBeFocused();
  }
  await editor.keyboard.press('ControlOrMeta+a');
  await editor.keyboard.type('Met de hand getypt');
  await editor.keyboard.press('Tab');
  await expect(send(editor)).toBeFocused();
  await expect(send(editor)).toHaveCSS('outline-style', 'solid');
  await expect(send(editor)).toHaveAccessibleDescription(/openbaar in Media van Proefsite Atelier/);
  await editor.keyboard.press('Enter');
  await expect(status(editor)).toHaveText(storedAt('Proefsite Atelier'));
  await expect(back(editor)).toBeFocused();
  await expect(back(editor)).toHaveCSS('outline-style', 'solid');
  await editor.keyboard.press('Tab');
  await expect(download(editor)).toBeFocused();
  await editor.keyboard.press('Shift+Tab');
  const closed = editor.waitForEvent('close');
  await editor.keyboard.press('Enter').catch(() => {});
  await closed;

  await page.keyboard.press('Tab');
  await expect(page.getByRole('link')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(media('site-1') + '/1');
  expect((await items(page, 'site-1'))[0]!.alt).toBe('Met de hand getypt');
});

test('UI-gate: exportknoppen op 320 CSS px (640 bij 200% zoom) en met dubbele tekst', async ({
  page,
}, info) => {
  const editor = await openEditor(page, 'site-1', 'a');
  await expect(send(editor)).toBeEnabled();
  const buttons = editor.locator('.actions button');
  const stacked = () =>
    buttons.evaluateAll(
      ([first, second]) =>
        first!.getBoundingClientRect().bottom <= second!.getBoundingClientRect().top,
    );
  expect(await stacked()).toBe(false);

  async function check(labels: string[]) {
    await expect(buttons).toHaveText(labels);
    for (const button of await buttons.all())
      expect(
        await button.evaluate((el) => {
          const { wordBreak, overflowWrap, textOverflow } = getComputedStyle(el);
          return (
            el.clientWidth >= 44 &&
            el.clientHeight >= 44 &&
            el.scrollWidth <= el.clientWidth &&
            el.scrollHeight <= el.clientHeight &&
            [wordBreak, overflowWrap].every((value) => value === 'normal') &&
            textOverflow === 'clip'
          );
        }),
      ).toBe(true);
    expect(await editor.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  }

  await editor.setViewportSize({ width: 320, height: 900 });
  await check(['Zet in Media', 'Download PNG']);
  await send(editor).click();
  await check(['Sluit en ga terug', 'Download PNG']);
  expect(await stacked()).toBe(true);
  for (const [key, button] of [
    ['Tab', download(editor)],
    ['Shift+Tab', back(editor)],
  ] as const) {
    await editor.keyboard.press(key);
    await expect(button).toBeFocused();
    await expect(button).toHaveCSS('outline-style', 'solid');
  }
  await editor.screenshot({ path: info.outputPath('export-320.png'), fullPage: true });
  await editor.evaluate(() => (document.documentElement.style.fontSize = '200%'));
  await check(['Sluit en ga terug', 'Download PNG']);
  await editor.screenshot({ path: info.outputPath('export-320-tekst-200.png'), fullPage: true });
  await editor.evaluate(() => (document.documentElement.style.fontSize = ''));
  await editor.setViewportSize({ width: 1280, height: 900 });
  await editor.screenshot({ path: info.outputPath('export-1280.png'), fullPage: true });
});

test('een bezette of tweede knop reageert zoals hij eruitziet', async ({ page }) => {
  const editor = await openEditor(page, 'site-1', 'a');
  const upload = new Promise<() => Promise<void>>(
    (resolve) => void page.route(media('site-1'), (route) => resolve(() => route.continue())),
  );
  /** Whether the button changes on hover and while pressed. */
  async function reacts(button: ReturnType<typeof send>) {
    const look = () =>
      button.evaluate((el) => {
        const { backgroundColor, boxShadow, transform } = getComputedStyle(el);
        return { hover: backgroundColor + boxShadow, pressed: transform !== 'none' };
      });
    await editor.mouse.move(0, 0);
    const rest = await look();
    await button.hover({ force: true });
    const hover = (await look()).hover !== rest.hover;
    await editor.mouse.down();
    const { pressed } = await look();
    await editor.mouse.move(0, 0);
    await editor.mouse.up();
    return { hover, pressed };
  }
  expect(await reacts(send(editor))).toEqual({ hover: true, pressed: true });
  expect(await reacts(download(editor))).toEqual({ hover: true, pressed: true });
  await send(editor).click();
  const finish = await upload;
  await expect(status(editor)).toHaveText('Bezig met opslaan…');
  expect(await reacts(send(editor))).toEqual({ hover: false, pressed: false });
  await send(editor).click({ force: true });
  await finish();
  await expect(status(editor)).toHaveText(storedAt('Proefsite Atelier'));
  expect(await items(page, 'site-1')).toHaveLength(1);
});

test('een bestemming komt alleen mee met het eigen project', async ({ page }) => {
  const read = async (path: string) => (await page.request.get(path)).text();
  for (const path of [atelier, atelier + '/__data.json'])
    expect(await read(path), path).not.toMatch(/Proefsite|localhost:4291/);
  await signIn(page, 'a', atelier);
  await expect(download(page)).toBeEnabled();
  // Opened by hand there is no CMS page to talk to.
  await expect(send(page)).toHaveCount(0);
  expect(await read(atelier + '/__data.json')).toMatch(/Proefsite Atelier/);
  for (const path of [atelier, atelier + '/__data.json'])
    expect(await read(path), path).not.toMatch(/Proefsite Collectie/);
  for (const path of [collection, collection + '/__data.json'])
    expect(await read(path), path).not.toMatch(/Proefsite|localhost:4291/);
});

test('geen enkel antwoord verbreekt de band met het openende venster', async ({ page }) => {
  const script = /\/_app\/immutable\/[^"']+\.js/.exec(await (await page.request.get('/')).text());
  const request = (path: string, method = 'GET') =>
    page.request.fetch(path, { method, maxRedirects: 0, headers: { accept: 'text/html' } });
  const check = async (status: number, path: string, method?: string) => {
    const response = await request(path, method);
    expect(response.status(), path).toBe(status);
    expect(response.headers()['cross-origin-opener-policy'], path).toBeUndefined();
  };
  await check(200, '/');
  await check(200, '/health');
  await check(200, '/robots.txt');
  await check(200, script![0]);
  await check(404, '/bestaat-niet');
  await check(400, '/auth/callback');
  await check(403, '/auth/logout', 'POST');
  await check(303, atelier);
  await check(308, atelier + '/');
  await signIn(page, 'a', atelier);
  await expect(page.locator('.project')).toBeVisible();
  await check(200, atelier);
  await check(200, atelier + '/__data.json');
  await check(403, collection);
  await scenario(page, 'outage');
  await check(503, atelier);
});

test('een ongeldige bestemming stopt de start', () => {
  const { status, stderr } = spawnSync('node', ['build'], {
    env: { ...process.env, PORT: '4293', IMAGE_CREATOR_DESTINATIONS: '{"onbekend":[]}' },
    encoding: 'utf8',
    timeout: 10_000,
  });
  expect(status).toBe(1);
  expect(stderr).toContain('IMAGE_CREATOR_DESTINATIONS is invalid. onbekend: ');
});

test('fotokaart naar beide CMS-bestemmingen met formaat en gewijzigde uitsnede', async ({
  page,
  context,
}, info) => {
  const sharp = (await import('sharp')).default;
  const bytes = await sharp({
    create: { width: 1600, height: 1400, channels: 3, background: '#c4aa80' },
  })
    .png()
    .toBuffer();
  await signIn(page, 'e', atelier + '/huisstijl/logos');
  const logo = await sharp({
    create: { width: 100, height: 100, channels: 4, background: '#ff00ffff' },
  })
    .png()
    .toBuffer();
  const src = await uploadLogo(page, logo);
  await page.goto(atelier + '/huisstijl/pilot-atelier');
  await expect(page.locator('main.admin[data-ready]')).toBeAttached();
  await page.getByLabel('Logo', { exact: true }).selectOption(src.split('/').at(-1)!);
  await page.getByRole('button', { name: 'Publiceren…' }).click();
  await page.getByRole('button', { name: 'Publiceer revisie 2' }).click();
  await expect(page.getByText('Revisie 2 is gepubliceerd.', { exact: false })).toBeVisible();
  await context.clearCookies();
  const second = await context.newPage();
  const one = await openEditor(page, 'site-1', 'd');
  const two = await openEditor(second, 'site-2');
  for (const [site, editor] of [
    ['site-1', one],
    ['site-2', two],
  ] as const) {
    await editor.getByRole('radio', { name: 'Foto met tekst' }).check();
    await editor
      .getByLabel('Foto kiezen')
      .setInputFiles({ name: 'foto.png', mimeType: 'image/png', buffer: bytes });
    await editor.getByRole('radio', { name: 'Staand (4:5)' }).check();
    // The label is only the name of the field; the hint describes it.
    const altField = editor.getByRole('textbox', { name: 'Alt-tekst', exact: true });
    await expect(altField).toHaveAccessibleDescription(
      'Beschrijf ook de relevante inhoud van de foto.',
    );
    await altField.fill('Een zandkleurige synthetische foto');
    let refusedKey: string | undefined;
    if (site === 'site-1') {
      await editor.setViewportSize({ width: 320, height: 900 });
      for (const size of ['', '200%']) {
        await editor.evaluate((value) => (document.documentElement.style.fontSize = value), size);
        expect(await editor.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
        for (const button of [send(editor), download(editor)]) {
          expect(
            await button.evaluate(
              (el) =>
                el.clientWidth >= 44 &&
                el.clientHeight >= 44 &&
                el.scrollWidth <= el.clientWidth &&
                el.scrollHeight <= el.clientHeight,
            ),
          ).toBe(true);
        }
        await editor.screenshot({
          path: info.outputPath(`foto-export-320${size ? '-200' : ''}.png`),
          fullPage: true,
        });
      }
      await editor.evaluate(() => (document.documentElement.style.fontSize = ''));
      // The CMS refuses the first photo. Retry the identical design and key.
      const before = await editor
        .locator('canvas')
        .evaluate((el: HTMLCanvasElement) => el.toDataURL());
      await page.route(media(site), async (route) => {
        const request = route.request();
        const form = await new Response(new Uint8Array(request.postDataBuffer()!), {
          headers: { 'content-type': request.headers()['content-type']! },
        }).formData();
        refusedKey = String(form.get('exportKey'));
        await route.fulfill({ status: 413, body: 'Het bestand is groter dan 2 MB.' });
      });
      await send(editor).click();
      await expect(
        editor.getByText('Het bestand is groter dan 2 MB.', { exact: true }),
      ).toBeVisible();
      await expect(download(editor)).toBeEnabled();
      expect(await items(page, site)).toEqual([]);
      expect(
        await editor.locator('canvas').evaluate((el: HTMLCanvasElement) => el.toDataURL()),
      ).toBe(before);
      await page.unroute(media(site));
    }
    await send(editor).click();
    await expect(back(editor)).toBeVisible();
    const [item] = await items(page, site);
    expect(item!.exportKey).toMatch(/\.1\.staand$/);
    if (site === 'site-1') expect(item!.exportKey).toBe(refusedKey);
    expect(item!.alt).toBe('Een zandkleurige synthetische foto');
    expect(
      await editor.locator('canvas').evaluate((canvas: HTMLCanvasElement) => canvas.toDataURL()),
    ).toBe('data:image/png;base64,' + item!.png);
    await editor.getByRole('radio', { name: 'Vierkant (1:1)' }).check();
    await send(editor).click();
    await expect(back(editor)).toBeVisible();
    const outputs = await items(page, site);
    expect(outputs.map(({ exportKey }) => exportKey.split('.').slice(1))).toEqual([
      ['1', 'staand'],
      ['2', 'vierkant'],
    ]);
    for (const [output, height] of [
      [outputs[0]!, 1350],
      [outputs[1]!, 1080],
    ] as const) {
      const png = Buffer.from(output.png, 'base64');
      expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1080, height]);
      if (site === 'site-1') {
        const pixel = async (left: number, top: number) => [
          ...(await sharp(png)
            .extract({ left, top, width: 1, height: 1 })
            .ensureAlpha()
            .raw()
            .toBuffer()),
        ];
        expect(await pixel(1020, height - 60)).toEqual([255, 0, 255, 255]);
        expect(await pixel(10, height - 10)).toEqual([18, 53, 71, 255]);
        expect(await pixel(10, 10)).toEqual([196, 170, 128, 255]);
      }
    }
    expect(await editor.locator('canvas').evaluate((el: HTMLCanvasElement) => el.toDataURL())).toBe(
      'data:image/png;base64,' + outputs[1]!.png,
    );
    if (site === 'site-1') {
      await editor.getByLabel('Zoom').focus();
      await editor.keyboard.press('End');
      await send(editor).click();
      await expect(back(editor)).toBeVisible();
      await editor.getByLabel('Foto kiezen').setInputFiles({
        name: 'nieuwe-foto.png',
        mimeType: 'image/png',
        buffer: await sharp({
          create: { width: 1600, height: 1400, channels: 3, background: '#ff8800' },
        })
          .png()
          .toBuffer(),
      });
      await send(editor).click();
      await expect(back(editor)).toBeVisible();
      const keys = (await items(page, site)).map(({ exportKey }) => exportKey.split('.'));
      expect(new Set(keys.map(([design]) => design)).size).toBe(1);
      expect(keys.map(([, revision, format]) => [revision, format])).toEqual([
        ['1', 'staand'],
        ['2', 'vierkant'],
        ['3', 'vierkant'],
        ['4', 'vierkant'],
      ]);
    }
  }
});
