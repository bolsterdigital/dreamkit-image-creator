import { expect, type Page } from '@playwright/test';

export const app = `${process.env.E2E_HTTPS ? 'https' : 'http'}://localhost:4289`;
export const issuer = 'https://localhost:4290';
export const atelier = '/projects/pilot-atelier';
export const collection = '/projects/pilot-collectie';

export async function scenario(page: Page, name: string) {
  const response = await page.request.get(`${issuer}/test/${name}`);
  expect(response.ok()).toBe(true);
  return (await response.json()) as { lookups: number };
}

export async function signIn(page: Page, account: 'a' | 'b' | 'c' | 'd' | 'e', path: string) {
  await page.goto(path);
  await expect(page).toHaveTitle('Dreamkit ID');
  await page.getByRole('link', { name: 'Account ' + account }).click();
}
