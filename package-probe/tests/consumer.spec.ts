import { test, expect, type Page } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import sharp from 'sharp';
import { app, atelier, scenario, signIn, uploadLogo } from '../../e2e/support.ts';

const origin = 'http://localhost:4295';
const download = (page: Page) => page.getByRole('button', { name: 'Download PNG' });
const status = (page: Page) => page.locator('main .editor > section > [role=status]').last();
const canvas = (page: Page) => page.locator('canvas');
const picture = async () =>
  sharp({ create: { width: 1600, height: 1400, channels: 3, background: '#faab12' } })
    .png()
    .toBuffer();
const png = async (page: Page) => {
  const image = await canvas(page).evaluate((element: HTMLCanvasElement) => element.toDataURL());
  return Buffer.from(image.split(',')[1]!, 'base64');
};

async function installBrand(page: Page) {
  await scenario(page, 'reset');
  const brand = atelier + '/huisstijl';
  await signIn(page, 'e', brand + '/lettertypen');
  await expect(page.locator('main.admin[data-ready]')).toBeAttached();
  await page
    .getByLabel('Bestand')
    .setInputFiles('node_modules/@fontsource/poppins/files/poppins-latin-900-normal.woff2');
  await page.getByLabel('Naam van het lettertype').fill('Merk Sans');
  await page.getByLabel('Gewicht').selectOption('700');
  await page.getByLabel('Licentie', { exact: true }).fill('Synthetische fixture');
  await page.getByLabel(/De licentie staat toe/).check();
  await page.getByRole('button', { name: 'Lettertype toevoegen' }).click();
  await expect(page.locator('.fonts li')).toHaveCount(1);
  const logo = await uploadLogo(
    page,
    await sharp({ create: { width: 200, height: 100, channels: 4, background: '#ff00ffff' } })
      .png()
      .toBuffer(),
  );
  await page.goto(brand + '/pilot-atelier');
  await expect(page.locator('main.admin[data-ready]')).toBeAttached();
  await page
    .getByRole('group', { name: 'Titel', exact: true })
    .getByLabel('Lettertype')
    .selectOption({ label: 'Merk Sans' });
  await page
    .getByRole('group', { name: 'Titel', exact: true })
    .getByLabel('Gewicht')
    .selectOption('700');
  await page.getByLabel('Logo', { exact: true }).selectOption(logo.split('/').at(-1)!);
  await page.getByRole('button', { name: 'Publiceren…' }).click();
  await page.getByRole('button', { name: 'Publiceer revisie 2' }).click();
  await expect(page.locator('.notice')).toContainText('Revisie 2 is gepubliceerd');
  await page.goto(atelier);
  await expect(download(page)).toBeEnabled();
}

async function equalPixels(first: Page, second: Page, width: number, height: number) {
  const [a, b] = await Promise.all([png(first), png(second)]);
  for (const image of [a, b]) {
    const metadata = await sharp(image).metadata();
    expect([metadata.width, metadata.height]).toEqual([width, height]);
  }
  const raw = (bytes: Buffer) => sharp(bytes).ensureAlpha().raw().toBuffer();
  expect((await raw(a)).equals(await raw(b))).toBe(true);
}

test('clean host SSR and production CSP, two languages, same pixels and PNG bytes', async ({
  page,
  context,
}, info) => {
  test.setTimeout(60_000);
  await installBrand(page);
  const consumer = await context.newPage();
  const external: string[] = [];
  const errors: string[] = [];
  consumer.on('request', (request) => {
    if (!request.url().startsWith(origin + '/')) external.push(request.url());
  });
  consumer.on('pageerror', (error) => errors.push(error.message));
  consumer.on('console', (message) => {
    if (message.type() === 'error' || /content security policy|trusted types/i.test(message.text()))
      errors.push(message.text());
  });
  await consumer.addInitScript(() => {
    const windowWithViolations = window as unknown as Window & { violations: string[] };
    windowWithViolations.violations = [];
    window.addEventListener('securitypolicyviolation', (event) => {
      windowWithViolations.violations.push(
        JSON.stringify({
          directive: event.violatedDirective,
          source: event.sourceFile,
          blocked: event.blockedURI,
          line: event.lineNumber,
          sample: event.sample,
        }),
      );
    });
  });
  const response = await consumer.goto(origin + '/?lang=nl');
  expect(response?.headers()['content-security-policy']).toContain(
    "require-trusted-types-for 'script'",
  );
  expect(await response?.text()).toContain('Maak een socialkaart');
  await expect(consumer.locator('main')).toHaveCount(1);
  await expect(download(consumer)).toBeEnabled();
  await equalPixels(page, consumer, 1080, 1080);
  for (const site of [page, consumer])
    await site.getByRole('radio', { name: 'Proefatelier campagne' }).check();
  await equalPixels(page, consumer, 1080, 1080);
  for (const site of [page, consumer]) {
    await site.getByRole('radio', { name: 'Proefatelier', exact: true }).check();
    await site.getByLabel('Titel', { exact: true }).fill('Échte ruimte voor jonge ideeën');
    await site.getByLabel('Bijtekst (optioneel)').fill('Samen in de buurt.');
    await expect(download(site)).toBeEnabled();
  }
  await equalPixels(page, consumer, 1080, 1080);
  for (const site of [page, consumer]) {
    await site.getByRole('radio', { name: 'Foto met tekst' }).check();
  }
  await page
    .getByLabel('Foto kiezen')
    .setInputFiles({ name: 'photo.png', mimeType: 'image/png', buffer: await picture() });
  await consumer.getByRole('button', { name: 'Kies uit Media' }).click();
  await expect(download(page)).toBeEnabled();
  await expect(download(consumer)).toBeEnabled();
  // One name each: the editor's own with its file field, the host's with a host picker.
  for (const site of [page, consumer])
    await expect(site.getByText('photo.png', { exact: true })).toHaveCount(1);
  await equalPixels(page, consumer, 1080, 1080);
  for (const site of [page, consumer])
    await site.getByRole('radio', { name: 'Staand (4:5)' }).check();
  await equalPixels(page, consumer, 1080, 1350);
  const preview = await png(consumer);
  const pending = consumer.waitForEvent('download');
  await download(consumer).click();
  expect((await readFile(await (await pending).path())).equals(preview)).toBe(true);
  await consumer.getByRole('button', { name: 'Zet in Media' }).click();
  await expect(consumer.getByTestId('saved-hash')).toHaveText(
    createHash('sha256').update(preview).digest('hex'),
  );
  await expect(status(consumer)).toHaveText('Lokaal opgeslagen');
  await consumer.getByLabel('Titel', { exact: true }).fill('W'.repeat(100));
  await expect(download(consumer)).toBeDisabled();
  await expect(status(consumer)).toContainText('Kort de titel');
  await consumer.getByLabel('Titel', { exact: true }).fill('Een titel');
  await expect(download(consumer)).toBeEnabled();
  for (const lang of ['nl', 'en']) {
    const english = lang === 'en';
    await consumer.goto(origin + '/?lang=' + lang);
    await expect(download(consumer)).toBeEnabled();
    await consumer
      .getByRole('radio', { name: english ? 'Photo with text' : 'Foto met tekst' })
      .check();
    await consumer
      .getByRole('button', { name: english ? 'Choose from media' : 'Kies uit Media' })
      .click();
    await expect(download(consumer)).toBeEnabled();
    for (const size of ['', '200%']) {
      await consumer.setViewportSize({ width: 320, height: 900 });
      await consumer.evaluate((value) => (document.documentElement.style.fontSize = value), size);
      expect(await consumer.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      for (const action of await consumer.locator('main button, main .choice').all()) {
        expect(
          await action.evaluate(
            (el) =>
              el.clientWidth >= 44 &&
              el.clientHeight >= 44 &&
              el.scrollWidth <= el.clientWidth &&
              el.scrollHeight <= el.clientHeight,
          ),
        ).toBe(true);
      }
      // WebKit's Playwright screenshot implementation inserts an inline style.
      // Keep the CSP probe free of that instrumentation; Chromium supplies the gate images.
      if (info.project.name === 'chromium')
        await consumer.screenshot({
          path: info.outputPath(`${lang}-320${size ? '-200' : ''}.png`),
          fullPage: true,
          caret: 'initial',
        });
    }
    await consumer.evaluate(() => (document.documentElement.style.fontSize = ''));
    await consumer.getByLabel(english ? 'Title' : 'Titel', { exact: true }).fill('W'.repeat(100));
    await expect(status(consumer)).toContainText(english ? 'Shorten the title' : 'Kort de titel');
    await consumer.getByRole('button', { name: english ? 'Change site' : 'Andere site' }).click();
    await expect(download(consumer)).toBeEnabled();
    expect(await canvas(consumer).getAttribute('height')).toBe('1080');
    expect(
      await consumer.evaluate(
        () => (window as unknown as Window & { violations: string[] }).violations,
      ),
    ).toEqual([]);
  }
  // An old decode is still pending when the host changes site. The new
  // editor must never display its result, and must remain usable.
  await consumer.evaluate(() => {
    const decode = window.createImageBitmap.bind(window);
    window.createImageBitmap = (async (input: ImageBitmapSource, options?: ImageBitmapOptions) => {
      if (input instanceof File) await new Promise((resolve) => setTimeout(resolve, 750));
      return decode(input, options);
    }) as typeof createImageBitmap;
  });
  await consumer.getByRole('radio', { name: 'Photo with text' }).check();
  await consumer.getByRole('button', { name: 'Choose from media' }).click();
  await expect(consumer.getByText('Loading photo…', { exact: true }).first()).toBeVisible();
  await consumer.getByRole('button', { name: 'Change site' }).click();
  await consumer.getByRole('radio', { name: 'Photo with text' }).check();
  await consumer.waitForTimeout(1000);
  await expect(status(consumer)).toHaveText('Choose a photo.');
  await expect(download(consumer)).toBeDisabled();
  await consumer.getByRole('button', { name: 'Choose from media' }).click();
  await expect(download(consumer)).toBeEnabled();
  expect(
    await consumer.evaluate(
      () => (window as unknown as Window & { violations: string[] }).violations,
    ),
  ).toEqual([]);
  expect(errors).toEqual([]);
  expect(external).toEqual([]);
});
