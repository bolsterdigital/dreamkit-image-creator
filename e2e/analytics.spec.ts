import { expect, test, type BrowserContext, type Page } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import sharp from 'sharp';
import { app, atelier, scenario, signIn } from './support.ts';

const enabled = process.env.E2E_ANALYTICS === '1';
const collector = 'https://analytics.dreamkit.eu';
const site = 'https://beeldmaker.dreamkit.eu';
const cms = 'http://localhost:4291/sites/site-1/media';
const control = 'https://localhost:4293/test';
const button = (page: Page) => page.getByRole('button', { name: 'Download PNG' });

test.use({
  launchOptions: {
    args: [
      '--host-resolver-rules=MAP beeldmaker.dreamkit.eu localhost:4289,MAP analytics.dreamkit.eu localhost:4293,MAP * ~NOTFOUND,EXCLUDE localhost',
      '--no-proxy-server',
      '--ignore-certificate-errors',
    ],
  },
});
test.skip(({ browserName }) => browserName !== 'chromium', 'Uses Chromium local DNS mapping.');

async function receiver(context: BrowserContext, blocked = false) {
  type Request = {
    url: string;
    method: string;
    body: string | null;
    headers: Record<string, string>;
  };
  expect((await context.request.get(control + (blocked ? '/block' : '/reset'))).ok()).toBe(true);
  const read = async () =>
    (await (await context.request.get(control + '/events')).json()) as Request[];
  return async (...names: ('pageview' | 'PNG Download')[]) => {
    await expect.poll(async () => (await read()).length).toBe(names.length);
    const requests = await read();
    expect(
      requests.map(({ body, url, method }) => ({ body: JSON.parse(body!), url, method })),
    ).toEqual(
      names.map((name) => ({
        url: collector + '/api/event',
        method: 'POST',
        body: { name, domain: 'beeldmaker.dreamkit.eu', url: site + '/editor' },
      })),
    );
    for (const { headers } of requests) {
      expect(headers['content-type']).toBe('text/plain');
      expect(headers.origin).toBe(site);
      expect(headers.referer).toBeUndefined();
      expect(headers.cookie).toBeUndefined();
      expect(headers.authorization).toBeUndefined();
    }
    await test.info().attach('analytics-requests', {
      body: JSON.stringify(requests, null, 2),
      contentType: 'application/json',
    });
  };
}

async function download(page: Page) {
  await expect(button(page)).toBeEnabled();
  const pending = page.waitForEvent('download');
  await button(page).click();
  const png = await readFile(await (await pending).path());
  expect(png.subarray(0, 8).toString('hex')).toBe('89504e470d0a1a0a');
}

test.beforeEach(({ page }) => scenario(page, 'reset').then(() => {}));

test('staging: rendering, downloading, reloading and signing out send nothing', async ({
  page,
  context,
}) => {
  test.skip(enabled, 'The separate production-origin run enables analytics.');
  const events = await receiver(context);
  await signIn(page, 'a', atelier);
  const csp = (await page.reload())!.headers()['content-security-policy'];
  expect(csp).not.toContain(collector);
  await download(page);
  await page.reload();
  await download(page);
  await page.getByRole('button', { name: 'Afmelden' }).click();
  await page.waitForLoadState('networkidle');
  await events();
});

test('production: only a first valid render and real PNG downloads, including after reload', async ({
  page,
  context,
}) => {
  test.skip(!enabled, 'Run with E2E_ANALYTICS=1.');
  const events = await receiver(context);
  await context.addCookies([{ name: 'synthetic', value: 'collector-cookie', url: collector }]);
  for (const path of ['/', '/auth/callback?code=synthetic-code&state=synthetic-state']) {
    expect((await page.goto(path))!.headers()['content-security-policy']).not.toContain(collector);
  }
  await signIn(page, 'e', atelier + '/huisstijl');
  const admin = await page.goto(atelier + '/huisstijl?member=synthetic-account');
  expect(admin!.headers()['content-security-policy']).toContain(
    `connect-src 'self' ${collector}/api/event`,
  );
  await page.waitForLoadState('networkidle');
  await events();

  // The actual URL and same-origin referrer carry synthetic personal/project data.
  await page.evaluate(
    (path) => location.assign(path),
    atelier + '?utm_source=synthetic-project#private',
  );
  await expect(button(page)).toBeEnabled();
  expect(await page.evaluate(() => document.referrer)).toContain('member=synthetic-account');
  await events('pageview');
  const title = page.getByLabel('Titel', { exact: true });
  await title.fill('W'.repeat(100));
  await expect(button(page)).toBeDisabled();
  await title.fill('Synthetische geheime titel');
  await expect(button(page)).toBeEnabled();
  // Simulate an encoder failure after the preview is ready; no download event.
  const canvas = page.locator('canvas');
  await canvas.evaluate((el: HTMLCanvasElement) => (el.toDataURL = () => 'data:,'));
  await button(page).click();
  await canvas.evaluate((el) => Reflect.deleteProperty(el, 'toDataURL'));
  await page.waitForLoadState('networkidle');
  await events('pageview');
  await download(page);
  await page.getByRole('radio', { name: 'Foto met tekst' }).check();
  await expect(button(page)).toBeDisabled();
  await page.getByLabel('Foto kiezen').setInputFiles({
    name: 'synthetic-private-photo.png',
    mimeType: 'image/png',
    buffer: await sharp({
      create: { width: 1600, height: 1400, channels: 3, background: '#faab12' },
    })
      .png()
      .toBuffer(),
  });
  await page.getByLabel('Alt-tekst', { exact: false }).fill('Synthetische geheime alt-tekst');
  await download(page);
  await events('pageview', 'PNG Download', 'PNG Download');
  await page.reload();
  await expect(button(page)).toBeEnabled();
  await events('pageview', 'PNG Download', 'PNG Download', 'pageview');
  await page.getByRole('button', { name: 'Afmelden' }).click();
  await page.waitForLoadState('networkidle');
  await signIn(page, 'c', atelier);
  await expect(button(page)).toHaveCount(0);
  await page.waitForLoadState('networkidle');
  await events('pageview', 'PNG Download', 'PNG Download', 'pageview');
});

test('production: an alternate browser origin cannot send even with the runtime flag enabled', async ({
  page,
  context,
}) => {
  test.skip(!enabled, 'Run with E2E_ANALYTICS=1.');
  const events = await receiver(context);
  await signIn(page, 'a', atelier);
  await expect(button(page)).toBeEnabled();
  await events('pageview');
  // Deliberately give the local browser origin the synthetic test session.
  // The production runtime still serves the editor there, but measurement is rejected.
  const session = (await context.cookies(site)).find(
    ({ name }) => name === '__Host-image-creator-session',
  )!;
  await context.addCookies([
    {
      name: session.name,
      value: session.value,
      url: app,
      httpOnly: true,
      secure: true,
      sameSite: 'Lax',
    },
  ]);
  const alternate = await context.newPage();
  await alternate.goto(app + atelier);
  await download(alternate);
  await alternate.waitForLoadState('networkidle');
  await events('pageview');
});

test('production: navigation from brand management to the editor can measure the preview', async ({
  page,
  context,
}) => {
  test.skip(!enabled, 'Run with E2E_ANALYTICS=1.');
  const events = await receiver(context);
  await signIn(page, 'e', atelier + '/huisstijl');
  await expect(page.locator('main.admin[data-ready]')).toBeAttached();
  await page.evaluate(() => {
    document.body.dataset.spa = 'synthetic';
  });
  await events();
  await page.getByRole('link', { name: 'Beeld maken' }).click();
  await expect(button(page)).toBeEnabled();
  await expect(page.locator('body')).toHaveAttribute('data-spa', 'synthetic');
  await events('pageview');
  await page.getByRole('link', { name: 'Huisstijl', exact: true }).click();
  await expect(page.locator('main.admin[data-ready]')).toBeAttached();
  await page.waitForLoadState('networkidle');
  await events('pageview');
});

test('production: no profiles or failed initial render send nothing', async ({ page, context }) => {
  test.skip(!enabled, 'Run with E2E_ANALYTICS=1.');
  const events = await receiver(context);
  await scenario(page, 'no-profiles');
  await signIn(page, 'a', atelier);
  await expect(
    page.getByRole('heading', { name: 'Er is nog geen huisstijl voor dit project.' }),
  ).toBeVisible();
  await expect(button(page)).toHaveCount(0);
  await scenario(page, 'reset');
  await context.clearCookies();
  // The fixture uses bundled fonts; prevent them from loading in the editor.
  await page.route(/\.woff2(?:\?|$)/, (route) => route.abort());
  await signIn(page, 'a', atelier);
  await expect(
    page.getByText('De lettertypen van Proefatelier laden niet. Vernieuw de pagina.'),
  ).toBeVisible();
  await expect(button(page)).toBeDisabled();
  await page.waitForLoadState('networkidle');
  await events();
});

test('production: failed and successful CMS export do not count as PNG downloads', async ({
  page,
  context,
}) => {
  test.skip(!enabled, 'Run with E2E_ANALYTICS=1.');
  const events = await receiver(context);
  await page.goto(cms + '/create');
  const opened = context.waitForEvent('page');
  await page.getByRole('button', { name: 'Maak een beeld' }).click();
  const editor = await opened;
  await editor.getByRole('link', { name: 'Account a' }).click();
  const send = editor.getByRole('button', { name: 'Zet in Media' });
  await expect(send).toBeEnabled();
  await events('pageview');
  await page.route(cms, (route) => route.fulfill({ status: 413, body: 'Synthetische weigering' }));
  await send.click();
  await expect(editor.getByRole('status')).toContainText('Synthetische weigering');
  await page.unroute(cms);
  await send.click();
  await expect(editor.getByRole('status')).toContainText('Het beeld staat in Media');
  await events('pageview');
  await download(editor);
  await events('pageview', 'PNG Download');
});

test('production: blocked analytics does not prevent rendering or downloading', async ({
  page,
  context,
}) => {
  test.skip(!enabled, 'Run with E2E_ANALYTICS=1.');
  const events = await receiver(context, true);
  await signIn(page, 'a', atelier);
  await download(page);
  await events('pageview', 'PNG Download');
  await page.reload();
  await download(page);
  await page.waitForLoadState('networkidle');
  await events('pageview', 'PNG Download', 'pageview', 'PNG Download');
});
