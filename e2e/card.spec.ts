import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { atelier, scenario, signIn } from './support.ts';

test.beforeEach(async ({ page }) => {
  await scenario(page, 'reset');
  await signIn(page, 'a', atelier);
});

test('Kaart via toetsenbord en PNG per profiel', async ({ page }) => {
  const button = page.getByRole('button', { name: 'Download PNG' });
  const title = page.getByLabel('Titel', { exact: true });
  const press = (key: string) => page.keyboard.press(key);
  await expect(button).toBeEnabled();
  await press('Tab');
  await expect(page.getByRole('button', { name: 'Afmelden' })).toBeFocused();
  await press('Tab');
  await expect(title).toBeFocused();
  await press('ControlOrMeta+a');
  await page.keyboard.type('Meer ruimte voor fietsers');
  await press('Tab');
  await press('ControlOrMeta+a');
  await press('Backspace');
  await press('Tab');
  const choices = page
    .locator('fieldset')
    .filter({ has: page.getByText('Huisstijl', { exact: true }) })
    .locator('.choice');
  await press('Tab');
  const previews = [];
  for (const [i, key] of [
    [1, 'ArrowRight'],
    [0, 'ArrowLeft'],
  ] as const) {
    await press(key);
    await expect(choices.nth(i).locator('input')).toBeChecked();
    await expect(choices.nth(i)).toHaveCSS('outline-style', 'solid');
    await expect(choices.nth(1 - i)).toHaveCSS('outline-style', 'none');
    await press('Tab');
    await expect(button).toBeFocused();
    const download = page.waitForEvent('download');
    await press('Enter');
    const png = await readFile(await (await download).path());
    expect(png.subarray(0, 8).toString('hex')).toBe('89504e470d0a1a0a');
    expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1080, 1080]);
    const preview = await page
      .locator('canvas')
      .evaluate((c) => (c as HTMLCanvasElement).toDataURL());
    expect(preview).toBe('data:image/png;base64,' + png.toString('base64'));
    previews.push(preview);
    await press('Shift+Tab');
  }
  expect(previews[0] === previews[1]).toBe(false);
  await title.fill('W'.repeat(100));
  await expect(button).toBeDisabled();
  await expect(page.getByRole('status')).toContainText('Kort de titel');
  await title.fill('Samen maken we onze straten groener en veiliger voor iedereen');
  await expect(button).toBeEnabled();
});

test('Huisstijlkeuze op 320 CSS px (640 bij 200% zoom)', async ({ page }, info) => {
  const choices = page
    .locator('fieldset')
    .filter({ has: page.getByText('Huisstijl', { exact: true }) })
    .locator('.choice');
  await expect(page.getByRole('button', { name: 'Download PNG' })).toBeEnabled();
  const stacked = () =>
    choices.evaluateAll(
      ([first, second]) =>
        first!.getBoundingClientRect().bottom <= second!.getBoundingClientRect().top,
    );
  expect(await stacked()).toBe(false);
  await page.setViewportSize({ width: 320, height: 900 });
  expect(await stacked()).toBe(true);
  await expect(choices).toHaveText(['Proefatelier', 'Proefatelier campagne']);
  for (const control of await page.locator('.choice,button').all()) {
    expect(
      await control.evaluate(
        (el) =>
          el.clientWidth >= 44 &&
          el.clientHeight >= 44 &&
          el.scrollWidth <= el.clientWidth &&
          el.scrollHeight <= el.clientHeight &&
          getComputedStyle(el).textOverflow !== 'ellipsis' &&
          getComputedStyle(el).wordBreak === 'normal',
      ),
    ).toBe(true);
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  await page.screenshot({ path: info.outputPath('kaart-320.png'), fullPage: true });
});

test('Download reageert alleen bij geldige tekst', async ({ page }) => {
  const button = page.getByRole('button', { name: 'Download PNG' });
  await expect(button).toBeEnabled();
  for (const enabled of [true, false]) {
    await page.mouse.move(0, 0);
    if (!enabled) {
      await page.getByLabel('Bijtekst (optioneel)').fill('W'.repeat(90));
      await expect(button).toBeDisabled();
      await expect(page.getByRole('status')).toContainText('Kort de bijtekst');
    }
    const color = () => button.evaluate((el) => getComputedStyle(el).backgroundColor);
    const normal = await color();
    await button.hover();
    expect((await color()) !== normal).toBe(enabled);
    await page.mouse.down();
    expect(await button.evaluate((el) => getComputedStyle(el).transform !== 'none')).toBe(enabled);
    await page.mouse.move(0, 0);
    await page.mouse.up();
  }
});
