import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import sharp from 'sharp';
import { atelier, collection, scenario, signIn } from './support.ts';

const picture = async () =>
  sharp({ create: { width: 1600, height: 1400, channels: 3, background: '#faab12' } })
    .png()
    .toBuffer();

test.beforeEach(({ page }) => scenario(page, 'reset').then(() => {}));

test('fotolayout, formaat, crop, fout, lokale download en smalle actiegroepen', async ({
  page,
}, info) => {
  await signIn(page, 'a', atelier);
  const download = page.getByRole('button', { name: 'Download PNG' });
  await expect(download).toBeEnabled();
  await page.getByRole('radio', { name: 'Foto met tekst' }).check();
  await expect(download).toBeDisabled();
  const file = page.getByLabel('Foto kiezen');
  const bytes = await picture();
  await file.setInputFiles({
    name: 'synthetische-foto-met-een-lange-naam.png',
    mimeType: 'image/png',
    buffer: bytes,
  });
  await expect(download).toBeEnabled();
  let pending = page.waitForEvent('download');
  await download.click();
  let png = await readFile(await (await pending).path());
  expect((await sharp(png).metadata()).height).toBe(1080);
  await page.getByRole('radio', { name: 'Staand (4:5)' }).check();
  await expect(download).toBeEnabled();
  pending = page.waitForEvent('download');
  await download.click();
  png = await readFile(await (await pending).path());
  expect((await sharp(png).metadata()).height).toBe(1350);
  expect(
    await page.locator('canvas').evaluate((canvas: HTMLCanvasElement) => canvas.toDataURL()),
  ).toBe('data:image/png;base64,' + png.toString('base64'));
  await page.getByLabel('Zoom').focus();
  await page.keyboard.press('End');
  await expect(
    page.getByText('Deze uitsnede bevat te weinig pixels', { exact: false }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Uitsnede herstellen' }).click();
  await expect(
    page.getByText('Deze uitsnede bevat te weinig pixels', { exact: false }),
  ).toHaveCount(0);
  await file.setInputFiles({
    name: 'onjuist.txt',
    mimeType: 'text/plain',
    buffer: Buffer.from('not a photo'),
  });
  await expect(page.getByRole('alert')).toBeVisible();
  await expect(download).toBeEnabled();
  await page.setViewportSize({ width: 320, height: 900 });
  await page.screenshot({ path: info.outputPath('foto-320.png'), fullPage: true });
  await page.evaluate(() => (document.documentElement.style.fontSize = '200%'));
  await page.screenshot({ path: info.outputPath('foto-320-200.png'), fullPage: true });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  for (const action of await page.locator('main button, main .choice').all()) {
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
  await page.getByRole('button', { name: 'Foto verwijderen' }).click();
  await expect(download).toBeDisabled();
  await page.getByRole('radio', { name: 'Tekst op kleurvlak' }).check();
  await expect(download).toBeEnabled();
});

test('beheerder uploadt logo, publiceert en redacteur kan het eigen logo laden', async ({
  page,
}, info) => {
  await signIn(page, 'e', atelier + '/huisstijl/logos');
  await expect(page.locator('main.admin[data-ready]')).toBeAttached();
  const logo = await sharp({
    create: { width: 200, height: 100, channels: 4, background: '#ffff0080' },
  })
    .png()
    .toBuffer();
  await page
    .getByLabel('Bestand')
    .setInputFiles({ name: 'logo.png', mimeType: 'image/png', buffer: logo });
  await expect
    .poll(() =>
      page.getByLabel('Logovoorbeeld').evaluate((canvas: HTMLCanvasElement) => {
        const [r, g, b, a] = canvas.getContext('2d')!.getImageData(10, 10, 1, 1).data;
        return a === 255 && r! > 130 && r! < 145 && g! > 145 && g! < 165 && b! > 30 && b! < 45;
      }),
    )
    .toBe(true);
  await page.getByLabel('Gebruiksrechten').fill('Synthetische fixture');
  await page.getByRole('checkbox').check();
  await page.setViewportSize({ width: 320, height: 900 });
  for (const size of ['', '200%']) {
    await page.evaluate((value) => (document.documentElement.style.fontSize = value), size);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    await page.screenshot({
      path: info.outputPath(`logo-beheer-320${size ? '-200' : ''}.png`),
      fullPage: true,
    });
  }
  await page.evaluate(() => (document.documentElement.style.fontSize = ''));
  await page.getByRole('button', { name: 'Logo toevoegen' }).click();
  await expect(page.locator('figure')).toHaveCount(1);
  const src = await page.locator('figure img').getAttribute('src');
  await page.goto(atelier + '/huisstijl/pilot-atelier');
  await expect(page.locator('main.admin[data-ready]')).toBeAttached();
  await page.getByLabel('Logo', { exact: true }).selectOption(src!.split('/').at(-1)!);
  await page.getByRole('button', { name: 'Publiceren…' }).click();
  await expect(page.getByText('Logo toegevoegd')).toBeVisible();
  for (const size of ['', '200%']) {
    await page.evaluate((value) => (document.documentElement.style.fontSize = value), size);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    await page.screenshot({
      path: info.outputPath(`logo-publiceren-320${size ? '-200' : ''}.png`),
      fullPage: true,
    });
  }
  await page.evaluate(() => (document.documentElement.style.fontSize = ''));
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.getByRole('button', { name: 'Publiceer revisie 2' }).click();
  await expect(page.getByText('Revisie 2 is gepubliceerd.', { exact: false })).toBeVisible();
  await page.goto(atelier);
  await expect(page.getByRole('button', { name: 'Download PNG' })).toBeEnabled();
  await page.getByRole('radio', { name: 'Foto met tekst' }).check();
  await page
    .getByLabel('Foto kiezen')
    .setInputFiles({ name: 'foto.png', mimeType: 'image/png', buffer: await picture() });
  await expect(page.getByRole('button', { name: 'Download PNG' })).toBeEnabled();
  const pixel = await page
    .locator('canvas')
    .evaluate((canvas: HTMLCanvasElement) => [
      ...canvas.getContext('2d')!.getImageData(950, 970, 1, 1).data,
    ]);
  expect(pixel[0]).toBeGreaterThan(100);
  expect(pixel[1]).toBeGreaterThan(100);
  await page.screenshot({ path: info.outputPath('logo-editor.png'), fullPage: true });
  const result = await page.request.get(src!);
  expect(result.ok()).toBe(true);
  expect(result.headers()['cache-control']).toBe('private, no-store');
  await page.context().clearCookies();
  await signIn(page, 'a', atelier);
  expect((await page.request.get(src!)).ok()).toBe(true);
  await scenario(page, 'revoke');
  expect((await page.request.get(src!)).status()).toBe(403);
  await page.context().clearCookies();
  await signIn(page, 'b', collection);
  expect((await page.request.get(src!)).status()).toBe(403);
  expect((await page.request.get(src!.replace(atelier, collection))).status()).toBe(404);
});

test('bestandsdrag buiten het veld, annuleren en behoud van de tekst', async ({ page }) => {
  await signIn(page, 'a', atelier);
  await expect(page.getByRole('button', { name: 'Download PNG' })).toBeEnabled();
  await page.getByRole('radio', { name: 'Foto met tekst' }).check();
  await page.getByLabel('Titel', { exact: true }).fill('Mijn eigen titel');
  const data = await page.evaluateHandle(
    (bytes) => {
      const transfer = new DataTransfer();
      transfer.items.add(new File([Uint8Array.from(bytes)], 'drop.png', { type: 'image/png' }));
      return transfer;
    },
    [...(await picture())],
  );
  const heading = page.getByRole('heading', { name: 'Maak een socialkaart' });
  await heading.dispatchEvent('dragenter', { dataTransfer: data });
  await expect(page.getByText('Laat de foto hier los')).toBeVisible();
  await heading.dispatchEvent('dragleave', { dataTransfer: data });
  await expect(page.getByText('Laat de foto hier los')).toHaveCount(0);
  await heading.dispatchEvent('dragenter', { dataTransfer: data });
  await heading.dispatchEvent('drop', { dataTransfer: data });
  await expect(page.getByText('drop.png', { exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Download PNG' })).toBeEnabled();
  await expect(page.getByLabel('Titel', { exact: true })).toHaveValue('Mijn eigen titel');
  await expect(page.getByText('Laat de foto hier los')).toHaveCount(0);
  await data.dispose();
});

test('uitsnede en PNG tonen dezelfde gekozen hoek, per formaat bewaard', async ({ page }) => {
  await signIn(page, 'a', atelier);
  const download = page.getByRole('button', { name: 'Download PNG' });
  await expect(download).toBeEnabled();
  await page.getByRole('radio', { name: 'Foto met tekst' }).check();
  const left = await sharp({
    create: { width: 1080, height: 1080, channels: 3, background: '#ff0000' },
  })
    .png()
    .toBuffer();
  const right = await sharp({
    create: { width: 1080, height: 1080, channels: 3, background: '#0000ff' },
  })
    .png()
    .toBuffer();
  const bytes = await sharp({
    create: { width: 2160, height: 1080, channels: 3, background: '#000000' },
  })
    .composite([
      { input: left, left: 0, top: 0 },
      { input: right, left: 1080, top: 0 },
    ])
    .png()
    .toBuffer();
  await page
    .getByLabel('Foto kiezen')
    .setInputFiles({ name: 'hoeken.png', mimeType: 'image/png', buffer: bytes });
  await expect(download).toBeEnabled();
  const x = page.getByLabel('Horizontale positie');
  await x.focus();
  await page.keyboard.press('Home');
  const pixel = () =>
    page
      .locator('canvas')
      .evaluate((canvas: HTMLCanvasElement) => [
        ...canvas.getContext('2d')!.getImageData(10, 10, 1, 1).data,
      ]);
  expect(await pixel()).toEqual([255, 0, 0, 255]);
  await page.keyboard.press('End');
  expect(await pixel()).toEqual([0, 0, 255, 255]);
  await page.getByRole('radio', { name: 'Staand (4:5)' }).check();
  await expect(x).toHaveValue('0.5');
  await page.getByRole('radio', { name: 'Vierkant (1:1)' }).check();
  await expect(x).toHaveValue('1');
  expect(await pixel()).toEqual([0, 0, 255, 255]);
  const pending = page.waitForEvent('download');
  await download.click();
  const png = await readFile(await (await pending).path());
  const actual = await sharp(png)
    .extract({ left: 10, top: 10, width: 1, height: 1 })
    .ensureAlpha()
    .raw()
    .toBuffer();
  expect([...actual]).toEqual(await pixel());
});

test('laatste fotokeuze wint en verwijderen tijdens decode blijft verwijderd', async ({ page }) => {
  await signIn(page, 'a', atelier);
  await expect(page.getByRole('button', { name: 'Download PNG' })).toBeEnabled();
  await page.getByRole('radio', { name: 'Foto met tekst' }).check();
  await page.evaluate(() => {
    const decode = window.createImageBitmap.bind(window);
    window.createImageBitmap = (async (input: ImageBitmapSource, options?: ImageBitmapOptions) => {
      if (input instanceof File && input.name.startsWith('traag'))
        await new Promise((resolve) => setTimeout(resolve, 750));
      return decode(input, options);
    }) as typeof createImageBitmap;
  });
  const file = page.getByLabel('Foto kiezen');
  const bytes = await picture();
  await file.setInputFiles({ name: 'traag.png', mimeType: 'image/png', buffer: bytes });
  await expect(page.getByText('Foto laden…', { exact: true }).first()).toBeVisible();
  await file.setInputFiles({ name: 'nieuw.png', mimeType: 'image/png', buffer: bytes });
  await expect(page.getByText('nieuw.png', { exact: true })).toBeVisible();
  await file.setInputFiles({ name: 'traag-2.png', mimeType: 'image/png', buffer: bytes });
  await page.getByRole('button', { name: 'Foto verwijderen' }).click();
  await expect(page.getByRole('button', { name: 'Download PNG' })).toBeDisabled();
  await page.waitForTimeout(1000);
  await expect(page.getByText('Geen foto gekozen')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Download PNG' })).toBeDisabled();
});

test('JPEG met EXIF-oriëntatie gebruikt eenmaal de georiënteerde maten', async ({ page }) => {
  await signIn(page, 'a', atelier);
  await expect(page.getByRole('button', { name: 'Download PNG' })).toBeEnabled();
  await page.getByRole('radio', { name: 'Foto met tekst' }).check();
  const bytes = await sharp({
    create: { width: 1400, height: 1080, channels: 3, background: '#ff00ff' },
  })
    .jpeg()
    .withMetadata({ orientation: 6 })
    .toBuffer();
  const requests: string[] = [];
  page.on('request', (request) => requests.push(request.url()));
  await page
    .getByLabel('Foto kiezen')
    .setInputFiles({ name: 'gedraaid.jpg', mimeType: 'image/jpeg', buffer: bytes });
  await expect(page.getByRole('button', { name: 'Download PNG' })).toBeEnabled();
  // Rotated source is portrait: vertical movement is possible, horizontal is not.
  await expect(page.getByLabel('Horizontale positie')).toBeDisabled();
  await expect(page.getByLabel('Verticale positie')).toBeEnabled();
  expect(requests).toEqual([]);
});
