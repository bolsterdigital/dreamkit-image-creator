import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import sharp from 'sharp';
import { app, atelier, collection, scenario, signIn, uploadLogo } from './support.ts';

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

test('logoverhoudingen in beide PNG-formaten, wijzigen en verwijderen', async ({
  page,
  context,
}) => {
  const edit = atelier + '/huisstijl/pilot-atelier';
  await signIn(page, 'e', edit);
  const editor = await context.newPage();
  const background = [18, 53, 71, 255];
  const photo = await picture();
  let revision = 2;
  for (const [width, height] of [
    [300, 100],
    [100, 100],
    [100, 300],
  ] as const) {
    const bytes = await sharp({ create: { width, height, channels: 4, background: '#ff00ffff' } })
      .png()
      .toBuffer();
    const src = await uploadLogo(page, bytes);
    await page.goto(edit);
    await expect(page.locator('main.admin[data-ready]')).toBeAttached();
    await page.getByLabel('Logo', { exact: true }).selectOption(src.split('/').at(-1)!);
    await page.getByRole('button', { name: 'Publiceren…' }).click();
    await expect(
      page.getByText(revision === 2 ? 'Logo toegevoegd' : 'Logo gewijzigd'),
    ).toBeVisible();
    await page.getByRole('button', { name: `Publiceer revisie ${revision}` }).click();
    await expect(
      page.getByText(`Revisie ${revision} is gepubliceerd.`, { exact: false }),
    ).toBeVisible();
    revision++;

    await editor.goto(atelier);
    const download = editor.getByRole('button', { name: 'Download PNG' });
    await expect(download).toBeEnabled();
    await editor.getByRole('radio', { name: 'Foto met tekst' }).check();
    await editor.getByLabel('Foto kiezen').setInputFiles({
      name: 'foto.png',
      mimeType: 'image/png',
      buffer: photo,
    });
    for (const [format, canvasHeight] of [
      ['Vierkant (1:1)', 1080],
      ['Staand (4:5)', 1350],
    ] as const) {
      await editor.getByRole('radio', { name: format }).check();
      await expect(download).toBeEnabled();
      const pending = editor.waitForEvent('download');
      await download.click();
      const png = await readFile(await (await pending).path());
      const { data, info } = await sharp(png)
        .ensureAlpha()
        .raw()
        .toBuffer({ resolveWithObject: true });
      expect([info.width, info.height]).toEqual([1080, canvasHeight]);
      const pixel = (x: number, y: number) => [
        ...data.subarray((y * info.width + x) * 4, (y * info.width + x) * 4 + 4),
      ];
      const scale = Math.min(200 / width, 100 / height);
      const left = 1024 - width * scale;
      const top = canvasHeight - 56 - height * scale;
      expect(pixel(Math.ceil(left) + 2, Math.ceil(top) + 2)).toEqual([255, 0, 255, 255]);
      expect(pixel(Math.floor(left) - 2, Math.ceil(top) + 2)).toEqual(background);
      expect(pixel(1020, Math.floor(top) - 2)).toEqual(background);
      expect(pixel(1020, canvasHeight - 60)).toEqual([255, 0, 255, 255]);
      expect(pixel(10, 10)).toEqual([250, 171, 18, 255]);
      expect(pixel(10, canvasHeight - 10)).toEqual(background);
      // The title starts in its reserved area and is drawn in the foreground color.
      expect(
        data
          .subarray(Math.floor(canvasHeight * 0.58) * 1080 * 4)
          .includes(Buffer.from([255, 255, 255, 255])),
      ).toBe(true);
      expect(
        await editor.locator('canvas').evaluate((el: HTMLCanvasElement) => el.toDataURL()),
      ).toBe('data:image/png;base64,' + png.toString('base64'));
    }
  }
  await page.goto(edit);
  await expect(page.locator('main.admin[data-ready]')).toBeAttached();
  await page.getByLabel('Logo', { exact: true }).selectOption('');
  await page.getByRole('button', { name: 'Publiceren…' }).click();
  await expect(page.getByText('Logo verwijderd')).toBeVisible();
  await page.getByRole('button', { name: 'Publiceer revisie 5' }).click();
  await expect(page.getByText('Revisie 5 is gepubliceerd.', { exact: false })).toBeVisible();
  // The open editor retains its snapshot until reload.
  const corner = () =>
    editor
      .locator('canvas')
      .evaluate((el: HTMLCanvasElement) => [
        ...el.getContext('2d')!.getImageData(1020, el.height - 60, 1, 1).data,
      ]);
  expect(await corner()).toEqual([255, 0, 255, 255]);
  await editor.reload();
  await editor.getByRole('radio', { name: 'Foto met tekst' }).check();
  await editor
    .getByLabel('Foto kiezen')
    .setInputFiles({ name: 'foto.png', mimeType: 'image/png', buffer: photo });
  await expect(editor.getByRole('button', { name: 'Download PNG' })).toBeEnabled();
  expect(await corner()).toEqual(background);
});

test('afgewezen logo-uploads geven herstelbare feedback', async ({ page }) => {
  await signIn(page, 'e', atelier + '/huisstijl/logos');
  await expect(page.locator('main.admin[data-ready]')).toBeAttached();
  const file = page.getByLabel('Bestand');
  const add = page.getByRole('button', { name: 'Logo toevoegen' });
  for (const [name, buffer, message] of [
    ['kapot.png', Buffer.from('ongeldig beeld'), 'Dit logo kan niet worden gelezen.'],
    ['te-groot.png', Buffer.alloc(2 * 1024 * 1024 + 1), 'Het bestand mag maximaal 2 MiB zijn.'],
  ] as const) {
    await file.setInputFiles({ name, mimeType: 'image/png', buffer });
    await expect(page.getByRole('alert')).toHaveText(message);
    await expect(add).toBeDisabled();
    await page.getByRole('button', { name: 'Logo verwijderen uit selectie' }).click();
    await expect(page.getByRole('alert')).toHaveCount(0);
  }
  const transparent = await sharp({
    create: { width: 100, height: 100, channels: 4, background: '#00000000' },
  })
    .png()
    .toBuffer();
  await file.setInputFiles({ name: 'leeg.png', mimeType: 'image/png', buffer: transparent });
  await page.getByLabel('Gebruiksrechten').fill('Synthetische fixture');
  await page.getByRole('checkbox').check();
  await add.click();
  await expect(page.getByRole('alert')).toHaveText('Het logo is volledig transparant.');
  await expect(page.locator('figure')).toHaveCount(0);
  await expect(page.getByLabel('Gebruiksrechten')).toHaveValue('Synthetische fixture');
  const jpeg = await sharp({
    create: { width: 100, height: 100, channels: 3, background: '#ffff00' },
  })
    .jpeg()
    .toBuffer();
  await file.setInputFiles({ name: 'onjuist.jpg', mimeType: 'image/jpeg', buffer: jpeg });
  await page.getByRole('checkbox').check();
  await add.click();
  await expect(page.getByRole('alert')).toHaveText('Kies een statische PNG of WebP.');
  await expect(page.locator('figure')).toHaveCount(0);
  const valid = await sharp({
    create: { width: 100, height: 100, channels: 4, background: '#ffff0080' },
  })
    .png()
    .toBuffer();
  await file.setInputFiles({ name: 'herstel.png', mimeType: 'image/png', buffer: valid });
  await page.getByRole('checkbox').check();
  await add.click();
  await expect(page.locator('figure')).toHaveCount(1);
});

test('logo laden en onleesbaar logo houden publicatie tegen en behouden eerdere revisie', async ({
  page,
  context,
}, info) => {
  const edit = atelier + '/huisstijl/pilot-atelier';
  await signIn(page, 'e', edit);
  const bytes = await sharp({
    create: { width: 100, height: 100, channels: 4, background: '#ffff0080' },
  })
    .png()
    .toBuffer();
  const src = await uploadLogo(page, bytes);
  await page.goto(edit);
  await expect(page.locator('main.admin[data-ready]')).toBeAttached();
  await page.getByLabel('Logo', { exact: true }).selectOption(src.split('/').at(-1)!);
  await page.getByRole('button', { name: 'Concept opslaan' }).click();
  await page.waitForURL(edit + '?opgeslagen', { waitUntil: 'load' });
  await expect(page.locator('.notice')).toHaveText('Het concept is opgeslagen.');
  const path = edit + '/publiceren';
  const publish = page.getByRole('button', { name: 'Publiceer revisie 2' });
  const requested = Promise.withResolvers<void>();
  const release = Promise.withResolvers<void>();
  let posts = 0;
  page.on('request', (request) => {
    if (request.method() === 'POST' && request.url() === app + path) posts++;
  });
  await page.route(app + src, async (route) => {
    requested.resolve();
    await release.promise;
    await route.fulfill({ contentType: 'image/png', body: 'onleesbaar logo' });
  });
  await page.goto(path);
  await requested.promise;
  await publish.click();
  expect(posts).toBe(0);
  await expect(page).toHaveURL(path);
  release.resolve();
  await expect(page.locator('.summary')).toContainText('Het logo kan niet worden gelezen.');
  await expect(publish).toHaveCount(0);
  expect(posts).toBe(0);
  await page.unroute(app + src);
  const retryRequested = Promise.withResolvers<void>();
  const retryRelease = Promise.withResolvers<void>();
  await page.route(app + src, async (route) => {
    retryRequested.resolve();
    await retryRelease.promise;
    await route.continue();
  });
  await page.goto(path);
  await expect(page.getByText('Nu gepubliceerd (revisie 1)', { exact: true })).toBeVisible();
  await retryRequested.promise;
  await publish.click();
  expect(posts).toBe(0);
  retryRelease.resolve();
  await expect(page.getByText('Revisie 2 is gepubliceerd.', { exact: false })).toBeVisible();
  expect(posts).toBe(1);
  await page.unroute(app + src);

  const editor = await context.newPage();
  const loaded = Promise.withResolvers<void>();
  await editor.route(app + src, async (route) => {
    await loaded.promise;
    await route.continue();
  });
  try {
    await editor.goto(atelier);
    const download = editor.getByRole('button', { name: 'Download PNG' });
    await expect(download).toBeEnabled();
    await editor.getByRole('radio', { name: 'Foto met tekst' }).check();
    await editor
      .getByLabel('Foto kiezen')
      .setInputFiles({ name: 'foto.png', mimeType: 'image/png', buffer: await picture() });
    await expect(editor.getByText('Logo laden…', { exact: true })).toBeVisible();
    await expect(download).toBeDisabled();
    await editor.setViewportSize({ width: 320, height: 900 });
    for (const size of ['', '200%']) {
      await editor.evaluate((value) => (document.documentElement.style.fontSize = value), size);
      expect(await editor.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      for (const button of await editor.locator('main button').all()) {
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
        path: info.outputPath(`logo-laden-320${size ? '-200' : ''}.png`),
        fullPage: true,
      });
    }
  } finally {
    loaded.resolve();
  }
  await expect(editor.getByRole('button', { name: 'Download PNG' })).toBeEnabled();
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

test('transparante uitsnede wist de vorige pixels in preview en PNG', async ({ page }) => {
  await signIn(page, 'a', atelier);
  const download = page.getByRole('button', { name: 'Download PNG' });
  await expect(download).toBeEnabled();
  await page.getByRole('radio', { name: 'Foto met tekst' }).check();
  const pixels = Buffer.alloc(400 * 200 * 4);
  for (let y = 0; y < 200; y++) {
    for (let x = 0; x < 400; x++) {
      pixels.set(
        x < 200
          ? [255, 0, 0, 255]
          : x < 250
            ? [0, 0, 0, 0]
            : x < 300
              ? [0, 255, 0, 128]
              : [0, 0, 255, 255],
        (y * 400 + x) * 4,
      );
    }
  }
  const bytes = await sharp(pixels, { raw: { width: 400, height: 200, channels: 4 } })
    .png()
    .toBuffer();
  await page.getByLabel('Foto kiezen').setInputFiles({
    name: 'transparante-foto.png',
    mimeType: 'image/png',
    buffer: bytes,
  });
  await expect(download).toBeEnabled();
  const x = page.getByLabel('Horizontale positie');
  await x.focus();
  await page.keyboard.press('Home');
  const canvas = page.locator('canvas');
  const readPixel = (left: number) =>
    canvas.evaluate(
      (el: HTMLCanvasElement, px) => [...el.getContext('2d')!.getImageData(px, 20, 1, 1).data],
      left,
    );
  expect(await readPixel(10)).toEqual([255, 0, 0, 255]);
  await page.keyboard.press('End');
  await expect(x).toHaveValue('1');
  const preview = await canvas.evaluate((el: HTMLCanvasElement) => el.toDataURL());
  const pending = page.waitForEvent('download');
  await download.click();
  const png = await readFile(await (await pending).path());
  const decode = (input: Buffer) => sharp(input).ensureAlpha().raw().toBuffer();
  const decoded = await decode(png);
  expect(decoded.equals(await decode(Buffer.from(preview.split(',')[1]!, 'base64')))).toBe(true);

  // Changing format resets the canvas; the saved square crop is then drawn anew.
  await page.getByRole('radio', { name: 'Staand (4:5)' }).check();
  await page.getByRole('radio', { name: 'Vierkant (1:1)' }).check();
  await expect(x).toHaveValue('1');
  await expect(download).toBeEnabled();
  const fresh = await canvas.evaluate((el: HTMLCanvasElement) => el.toDataURL());
  expect(preview === fresh).toBe(true);
  expect(decoded.equals(await decode(Buffer.from(fresh.split(',')[1]!, 'base64')))).toBe(true);
  expect(await readPixel(10)).toEqual([0, 0, 0, 0]);
  expect(await readPixel(400)).toEqual([0, 255, 0, 128]);
  expect(await readPixel(950)).toEqual([0, 0, 255, 255]);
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
