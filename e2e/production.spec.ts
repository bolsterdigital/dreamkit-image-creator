import { expect, test, type Page } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { scenario, signIn } from './support.ts';

const origin = 'https://beeldmaker.dreamkit.eu';
const project = '/projects/dreamkit';
const brand = project + '/huisstijl';
const name = 'Synthetische productieproef';

test.use({
  launchOptions: {
    args: [
      '--host-resolver-rules=MAP beeldmaker.dreamkit.eu localhost:4289,MAP * ~NOTFOUND,EXCLUDE localhost',
      '--no-proxy-server',
      '--ignore-certificate-errors',
    ],
  },
});
test.skip(({ browserName }) => browserName !== 'chromium', 'Uses Chromium local DNS mapping.');
test.beforeEach(({ page }) => scenario(page, 'reset').then(() => {}));

async function data(page: Page, path: string, method = 'GET') {
  return page.evaluate(
    async ({ path, method }) => {
      const response = await fetch(path, {
        method,
        headers:
          method === 'POST'
            ? { 'Content-Type': 'application/x-www-form-urlencoded' }
            : { Accept: 'application/json' },
        redirect: 'manual',
      });
      return { status: response.status, text: await response.text() };
    },
    { path, method },
  );
}

test('productie-origin, exacte client, anonieme pagina, data, assets en POST', async ({ page }) => {
  await page.goto('/');
  expect(page.url()).toBe(origin + '/');
  for (const path of [project, brand, project + '/logos/probe', project + '/fonts/probe'])
    expect(await data(page, path)).toMatchObject({ status: 401 });
  for (const path of [project, brand]) {
    const answer = await data(page, path + '/__data.json');
    expect(answer.status).toBe(200);
    const error = { type: 'error', error: { status: 401, message: 'Signed out' } };
    expect(JSON.parse(answer.text)).toEqual({
      type: 'data',
      nodes: [
        { type: 'data', data: [{ signedIn: 1 }, false], uses: {} },
        error,
        ...(path === brand ? [null] : []),
        error,
      ],
    });
    expect(answer.text).not.toContain(name);
  }
  expect((await data(page, brand + '/nieuw', 'POST')).status).toBe(401);
  for (const path of [project, brand]) {
    await page.goto(path);
    const query = new URL(page.url()).searchParams;
    expect(query.get('client_id')).toBe('404940932958388227');
    expect(query.get('redirect_uri')).toBe(origin + '/auth/callback');
    expect(query.get('code_challenge_method')).toBe('S256');
    expect(query.get('scope')).toBe('openid profile urn:zitadel:iam:org:project:id:zitadel:aud');
    expect(query.get('nonce')).toBeTruthy();
  }
  const callback = await page.goto('/auth/callback');
  expect(callback?.status()).toBe(400);
  expect(callback?.headers()).toMatchObject({
    'cache-control': 'private, no-store',
    'x-robots-tag': 'noindex, nofollow',
    'referrer-policy': 'no-referrer',
  });
  expect(callback?.headers()['cross-origin-opener-policy']).toBeUndefined();
});

test('alleen de actieve productiegrant opent de editor en het beheer', async ({
  page,
  context,
}) => {
  for (const account of ['b', 'c', 'd', 'e'] as const) {
    await signIn(page, account, project);
    expect(await page.content()).not.toContain(name);
    expect((await page.reload())?.status()).toBe(403);
    expect((await page.goto(brand))?.status()).toBe(403);
    for (const path of [project, brand]) {
      const denied = await data(page, path + '/__data.json');
      expect(denied.text).toContain('"status":403');
      expect(denied.text).not.toContain(name);
    }
    for (const path of [project + '/logos/probe', project + '/fonts/probe'])
      expect((await data(page, path)).status).toBe(403);
    expect((await data(page, brand + '/nieuw', 'POST')).status).toBe(403);
    await context.clearCookies();
  }
  await signIn(page, 'a', project);
  await expect(page.locator('.project')).toHaveText('Dreamkit');
  await expect(page.getByRole('button', { name: 'Download PNG' })).toBeEnabled();
  const pending = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download PNG' }).click();
  const png = await readFile(await (await pending).path());
  expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1080, 1080]);
  expect((await page.goto(brand))?.status()).toBe(200);
  for (const path of ['/projects/pilot-atelier', '/projects/pilot-collectie'])
    expect((await page.goto(path))?.status()).toBe(403);
  await scenario(page, 'production-revoke-brand');
  expect((await page.goto(brand))?.status()).toBe(403);
  expect((await data(page, brand + '/nieuw', 'POST')).status).toBe(403);
  expect((await page.goto(project))?.status()).toBe(200);
  await scenario(page, 'revoke');
  expect((await page.reload())?.status()).toBe(403);
  await context.clearCookies();
  await signIn(page, 'f', project);
  expect((await page.goto(brand))?.status()).toBe(403);
  expect((await data(page, brand + '/nieuw', 'POST')).status).toBe(403);
  await page.getByRole('button', { name: 'Afmelden' }).click();
  await expect(page).toHaveURL(origin + '/');
  expect((await data(page, project)).status).toBe(401);
});
