import { expect, test, type Page } from '@playwright/test';
import { readdir, readFile } from 'node:fs/promises';
import { atelier, collection, issuer, scenario, signIn } from './support.ts';

const contents = { a: /Proefatelier|#123547|#7A1F3D/i, b: /Proefcollectie|#E7E1F7/i };
const denied = 'Je hebt geen toegang tot dit project';

test.beforeEach(({ page }) => scenario(page, 'reset').then(() => {}));

/** Every way to ask for a project: page, data request and unusual spellings. */
async function read(page: Page, path: string) {
  const answers = [];
  for (const address of [
    path,
    path + '/__data.json',
    path + '/',
    path + '/__data.json?x-sveltekit-invalidated=01',
  ])
    for (const accept of ['text/html', 'application/json', '*/*']) {
      const response = await page.request.get(address, {
        headers: { accept },
        maxRedirects: 0,
      });
      answers.push({ address, status: response.status(), body: await response.text() });
    }
  return answers;
}

test('zonder aanmelding gaat een project naar Dreamkit ID en komt er niets mee', async ({
  page,
}) => {
  for (const path of [atelier, collection, '/projects/onbekend']) {
    const response = await page.request.get(path, {
      headers: { accept: 'text/html' },
      maxRedirects: 0,
    });
    expect(response.status()).toBe(303);
    expect(response.headers().location).toMatch(`${issuer}/oauth/v2/authorize?`);
    expect(await response.text()).toBe('');
    for (const { address, body } of await read(page, path)) {
      expect(body, address).not.toMatch(contents.a);
      expect(body, address).not.toMatch(contents.b);
    }
  }
  expect((await page.request.get(atelier)).status()).toBe(401);
});

for (const [account, own, other, name] of [
  ['a', atelier, collection, 'Proefatelier'],
  ['b', collection, atelier, 'Proefcollectie'],
] as const)
  test(`redacteur ${account} opent en downloadt alleen het eigen project`, async ({ page }) => {
    await signIn(page, account, own);
    await expect(page).toHaveURL(own);
    await expect(page.locator('.project')).toHaveText(name);
    const download = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Download PNG' }).click();
    const png = await readFile(await (await download).path());
    expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1080, 1080]);

    const foreign = contents[account === 'a' ? 'b' : 'a'];
    expect(await page.content()).not.toMatch(foreign);
    for (const { address, body } of await read(page, own))
      expect(body, address).not.toMatch(foreign);
    for (const path of [other, '/projects/onbekend', '/projects/__proto__'])
      for (const { address, status, body } of await read(page, path)) {
        expect(body, address).not.toMatch(foreign);
        expect(body, address).not.toMatch(contents[account]);
        // Data requests carry the refusal in their body.
        if (status === 200) expect(body, address).toContain('"status":403');
        else expect([403, 308], address).toContain(status);
      }
    const response = await page.goto(other);
    expect(response?.status()).toBe(403);
    await expect(page.getByRole('heading')).toHaveText(denied);
  });

test('Dreamkit begint zonder profielen en de beheerders blijven in hun eigen project', async ({
  page,
}) => {
  const dreamkit = '/projects/dreamkit';
  await signIn(page, 'f', dreamkit);
  await expect(page.locator('main h1')).toHaveText('Er is nog geen huisstijl voor dit project.');
  await page.getByRole('main').getByRole('link', { name: 'Huisstijl' }).click();
  await expect(page).toHaveURL(dreamkit + '/huisstijl');
  await expect(page.locator('main h1')).toHaveText('Huisstijl van Dreamkit');
  await expect(page.getByRole('link', { name: 'Nieuw profiel' })).toBeVisible();
  for (const pilot of [atelier, collection])
    expect((await page.goto(pilot + '/huisstijl'))?.status()).toBe(403);

  await scenario(page, 'reset');
  await page.context().clearCookies();
  await signIn(page, 'e', atelier);
  await expect(page.locator('.project')).toHaveText('Proefatelier');
  for (const path of [dreamkit, dreamkit + '/huisstijl'])
    expect((await page.goto(path))?.status()).toBe(403);
});

test('een account zonder rol krijgt geen project en kan zich afmelden', async ({ page }) => {
  await signIn(page, 'c', atelier);
  await expect(page.getByRole('heading')).toHaveText(denied);
  for (const path of [atelier, collection])
    for (const { address, body } of await read(page, path)) {
      expect(body, address).not.toMatch(contents.a);
      expect(body, address).not.toMatch(contents.b);
    }
  await page.getByRole('button', { name: 'Afmelden' }).click();
  await expect(page).toHaveURL('/');
});

test('een ingetrokken toekenning sluit de open sessie bij de volgende aanvraag', async ({
  page,
}) => {
  await signIn(page, 'a', atelier);
  await expect(page.locator('.project')).toBeVisible();
  const before = (await scenario(page, 'restore')).lookups;
  await page.reload();
  await expect(page.locator('.project')).toBeVisible();
  expect((await scenario(page, 'revoke')).lookups).toBe(before + 1);
  expect((await page.reload())?.status()).toBe(403);
  for (const { address, body } of await read(page, atelier))
    expect(body, address).not.toMatch(contents.a);
  await page.context().clearCookies();
  await signIn(page, 'a', atelier);
  await expect(page.getByRole('heading')).toHaveText(denied);
});

test('twee tabbladen melden zich naast elkaar aan en ruimen hun poging op', async ({
  page,
  context,
}) => {
  const attempts = async () =>
    (await context.cookies()).filter(({ name }) => name.includes('-login')).length;
  const second = await context.newPage();
  await Promise.all([page.goto(atelier), second.goto(collection)]);
  expect(await attempts()).toBe(2);
  await page.getByRole('link', { name: 'Account a' }).click();
  await expect(page).toHaveURL(atelier);
  await expect(page.locator('.project')).toHaveText('Proefatelier');
  expect(await attempts()).toBe(1);
  await second.getByRole('link', { name: 'Account b' }).click();
  await expect(second).toHaveURL(collection);
  await expect(second.locator('.project')).toHaveText('Proefcollectie');
  expect(await attempts()).toBe(0);

  await context.clearCookies();
  await page.goto(atelier);
  expect(await attempts()).toBe(1);
  const state = new URL(page.url()).searchParams.get('state')!;
  const refused = '/auth/callback?' + new URLSearchParams({ error: 'access_denied', state });
  expect((await page.goto(refused))?.status()).toBe(403);
  expect(await attempts()).toBe(0);
  expect((await page.goto(refused))?.status()).toBe(400);
});

test('een storing is herkenbaar en herstelt met Probeer opnieuw', async ({ page }) => {
  await signIn(page, 'a', atelier);
  await expect(page.locator('.project')).toBeVisible();
  await scenario(page, 'outage');
  expect((await page.reload())?.status()).toBe(503);
  await expect(page.getByRole('heading')).toHaveText('We kunnen je toegang nu niet controleren');
  expect(await page.content()).not.toMatch(contents.a);
  await scenario(page, 'recover');
  const retry = page.getByRole('link', { name: 'Probeer opnieuw' });
  await expect(retry).toHaveCSS('text-decoration-line', 'underline');
  await retry.focus();
  await expect(retry).toHaveCSS('outline-style', 'solid');
  await page.keyboard.press('Enter');
  await expect(page.locator('.project')).toBeVisible();
});

test('afmelden en een vervallen token sluiten de sessie', async ({ page, context }) => {
  await signIn(page, 'a', atelier);
  const second = await context.newPage();
  await second.goto(atelier);
  await expect(second.locator('.project')).toBeVisible();
  const session = (await context.cookies()).find(({ name }) => name.endsWith('-session'))!;
  expect(session).toMatchObject({ httpOnly: true, secure: true, sameSite: 'Lax', path: '/' });

  await page.getByRole('button', { name: 'Afmelden' }).click();
  await expect(page).toHaveURL('/');
  await expect(page.getByRole('heading')).toHaveText('Open de beeldmaker vanuit Portal');
  await expect(page.getByRole('button', { name: 'Afmelden' })).toHaveCount(0);
  const portal = page.getByRole('link', { name: 'Naar Portal' });
  await expect(portal).toHaveAttribute('href', 'https://portal.dreamkit.eu/');
  await expect(portal).toHaveCSS('text-decoration-line', 'underline');
  await portal.focus();
  await expect(portal).toHaveCSS('outline-style', 'solid');
  await context.addCookies([session]);
  await second.reload();
  await expect(second).toHaveTitle('Dreamkit ID');
  await page.goBack();
  await expect(page.locator('.project')).toHaveCount(0);

  await signIn(page, 'a', atelier);
  await expect(page.locator('.project')).toBeVisible();
  await scenario(page, 'expire');
  await page.reload();
  await expect(page).toHaveTitle('Dreamkit ID');
});

test('een verkeerde callback of een afmelding van elders wordt geweigerd', async ({ page }) => {
  for (const query of ['', '?code=x&state=y', '?error=access_denied&state=y']) {
    const response = await page.goto('/auth/callback' + query);
    expect(response?.status()).toBe(400);
    expect(response?.headers()['referrer-policy']).toBe('no-referrer');
    await expect(page.getByRole('heading')).toHaveText('Aanmelden is niet gelukt');
  }
  await signIn(page, 'a', atelier);
  await expect(page.locator('.project')).toBeVisible();
  for (const origin of ['https://elders.example', 'null']) {
    const response = await page.request.post('/auth/logout', {
      headers: { origin },
      form: {},
      maxRedirects: 0,
    });
    expect(response.status()).toBe(403);
  }
  await page.reload();
  await expect(page.locator('.project')).toBeVisible();
});

test('antwoorden blijven uit caches en publieke bestanden zonder projectgegevens', async ({
  page,
}) => {
  await signIn(page, 'a', atelier);
  for (const path of [
    '/',
    atelier,
    atelier + '/__data.json',
    collection,
    '/bestaat-niet',
    '/health',
  ]) {
    const headers = (await page.request.get(path)).headers();
    expect(headers['cache-control'], path).toBe('private, no-store');
    expect(headers['x-robots-tag'], path).toBe('noindex, nofollow');
    expect(headers['content-security-policy'], path).toContain(`form-action 'self' ${issuer}`);
  }
  const files = await readdir('build/client', { recursive: true, withFileTypes: true });
  const scripts = files.filter((file) => file.isFile() && /\.(js|css|json|html)$/.test(file.name));
  expect(scripts.length).toBeGreaterThan(5);
  for (const file of scripts) {
    const text = await readFile(`${file.parentPath}/${file.name}`, 'utf8');
    expect(text, file.name).not.toMatch(/pilot-|Proefatelier|Proefcollectie|40412282\d+/);
  }
});

test('start, weigering en kop op 320 CSS px (640 bij 200% zoom)', async ({ page }, info) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await signIn(page, 'a', collection);
  await expect(page.getByRole('heading')).toHaveText(denied);
  const button = page.getByRole('button', { name: 'Afmelden' });
  const fits = () =>
    button.evaluate(
      (el) => el.clientHeight >= 44 && el.clientWidth >= 44 && el.scrollWidth <= el.clientWidth,
    );
  expect(await fits()).toBe(true);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  await page.screenshot({ path: info.outputPath('weigering-320.png'), fullPage: true });
  await button.focus();
  await expect(button).toHaveCSS('outline-style', 'solid');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL('/');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});
