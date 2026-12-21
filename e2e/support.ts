import { expect, type Page } from '@playwright/test';

export const app = `${process.env.E2E_HTTPS || process.env.E2E_ANALYTICS === '1' || process.env.E2E_PRODUCTION === '1' ? 'https' : 'http'}://localhost:4289`;
export const issuer = 'https://localhost:4290';
export const atelier = '/projects/pilot-atelier';
export const collection = '/projects/pilot-collectie';

export async function scenario(page: Page, name: string) {
  const response = await page.request.get(`${issuer}/test/${name}`);
  expect(response.ok()).toBe(true);
  return (await response.json()) as { lookups: number };
}

export async function signIn(page: Page, account: 'a' | 'b' | 'c' | 'd' | 'e' | 'f', path: string) {
  await page.goto(path);
  await expect(page).toHaveTitle('Dreamkit ID');
  await page.getByRole('link', { name: 'Account ' + account }).click();
}

/** Adds a synthetic logo through the regular management form. */
export async function uploadLogo(page: Page, buffer: Buffer) {
  await page.goto(atelier + '/huisstijl/logos');
  await expect(page.locator('main.admin[data-ready]')).toBeAttached();
  const logos = page.locator('figure img');
  const count = await logos.count();
  await page.getByLabel('Bestand').setInputFiles({
    name: 'logo.png',
    mimeType: 'image/png',
    buffer,
  });
  await page.getByLabel('Gebruiksrechten').fill('Synthetische fixture');
  await page.getByRole('checkbox').check();
  await page.getByRole('button', { name: 'Logo toevoegen' }).click();
  await expect(logos).toHaveCount(count + 1);
  return (await logos.last().getAttribute('src'))!;
}
