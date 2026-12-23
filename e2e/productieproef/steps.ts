// The rows of § 5 in docs/reference/production-app.md that a browser can prove.
// Nothing here changes the catalogue: every form post is either refused for the
// account or invalid, so a publication is proven elsewhere.
import { expect, type Page } from '@playwright/test';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';
// Types only: run.ts waits for this module, so a real import would never end.
import type { Run } from './run.ts';

export const production = 'https://beeldmaker.dreamkit.eu';
export const staging = 'https://beeldmaker-staging.dreamkit.eu';

const project = '/projects/dreamkit';
const brand = project + '/huisstijl';
const refused = 'Je hebt geen toegang tot dit project';
const elsewhere = ['/projects/pilot-atelier', '/projects/pilot-collectie', '/projects/onbekend'];
const text = { title: 'Samen maken we het verschil', caption: 'Kijk op dreamkit.eu' };

type Key = 'a' | 'b' | 'c';
const button = (page: Page, name: string) => page.getByRole('button', { name });
const sha256 = (bytes: Buffer) => createHash('sha256').update(bytes).digest('hex');

/** A request from the page itself, so with the session and the origin of the app. */
function send(page: Page, path: string, form?: Record<string, string>) {
  return page.evaluate(
    async ({ path, form }) => {
      const response = await fetch(path, {
        method: form ? 'POST' : 'GET',
        // As a form in a page asks it: with JSON first, a refusal comes back as 200.
        headers: { Accept: form ? 'text/html' : 'application/json' },
        body: form && new URLSearchParams(form),
        redirect: 'manual',
      });
      return { status: response.status, body: await response.text() };
    },
    { path, form },
  );
}

/**
 * Waits until Plausible answered. A page that moves on takes the answer with it,
 * and an event without one would fail the run for no reason.
 */
async function received(run: Run, name: string, count: number) {
  if (!run.counting) return;
  const answered = () => run.events.filter((x) => x.name === name && x.status).length;
  await expect.poll(answered, { timeout: 15_000 }).toBeGreaterThanOrEqual(count);
}
const views = ({ events }: Run) => events.filter(({ name }) => name === 'pageview').length;

async function download(run: Run, page: Page, name: string) {
  await page.getByLabel('Titel').fill(text.title);
  await page.getByLabel('Bijtekst (optioneel)').fill(text.caption);
  await expect(button(page, 'Download PNG')).toBeEnabled();
  const pending = page.waitForEvent('download');
  await button(page, 'Download PNG').click();
  const file = join(run.out, name + '.png');
  await (await pending).saveAs(file);
  if (new URL(page.url()).origin === production)
    await received(run, 'PNG Download', ++run.downloads);
  const png = readFileSync(file);
  expect(png.subarray(0, 8).toString('hex')).toBe('89504e470d0a1a0a');
  const size = [png.readUInt32BE(16), png.readUInt32BE(20)];
  expect(size).toEqual([1080, 1080]);
  return { file: name + '.png', size, sha256: sha256(png) };
}

/** Signs in on the project address, as the link in Portal opens it. */
async function editor(run: Run, key: Key, name?: string, origin = production) {
  const page = await (await run.browser(key, name, origin)).newPage();
  const before = views(run);
  const signIn = await run.open(page, key, origin + project);
  await expect(page.locator('.project')).toHaveText('Dreamkit');
  await expect(button(page, 'Download PNG')).toBeEnabled();
  if (origin === production) await received(run, 'pageview', before + 1);
  return { page, signIn };
}

/** Every way in, for an account without the role. Returns how many were tried. */
async function closed(run: Run, page: Page) {
  const paths = [project, brand, brand + '/logos', brand + '/lettertypen', brand + '/nieuw'];
  const own = run.seen.profiles.map((id) => `${brand}/${id}`);
  for (const path of [...paths, ...own, ...elsewhere]) {
    expect((await page.goto(production + path))!.status(), path).toBe(403);
    await expect(page.getByRole('heading', { name: refused })).toBeVisible();
    await expect(page.locator('.project')).toHaveCount(0);
  }
  await page.goto(production + project);
  const nothing = (body: string, path: string) => {
    for (const id of run.seen.profiles) expect(body.includes(id), path).toBe(false);
    expect(body, path).not.toMatch(/"(?:profiles|content|document)"/);
  };
  nothing(await page.content(), project);
  for (const path of [project, brand]) {
    const data = await send(page, path + '/__data.json');
    // Data requests carry the refusal in their body.
    expect(data.body, path).toContain('"status":403');
    nothing(data.body, path);
  }
  const assets = [project + '/logos/probe', project + '/fonts/probe', ...run.seen.assets];
  for (const path of assets) expect((await send(page, path)).status, path).toBe(403);
  for (const path of posts(run)) expect((await send(page, path, {})).status, path).toBe(403);
  return paths.length + own.length + elsewhere.length + 2 + assets.length + posts(run).length;
}

/** The forms of the brand section. Sent empty, so none can change anything. */
const posts = (run: Run) => [
  brand + '/nieuw',
  brand + '/logos',
  brand + '/lettertypen',
  brand + '?/restore',
  ...run.seen.profiles.flatMap((id) => [
    `${brand}/${id}?/save`,
    `${brand}/${id}?/revision`,
    `${brand}/${id}/publiceren`,
  ]),
];

async function editorOfA(run: Run) {
  const { page, signIn } = await editor(run, 'a');
  const png = await download(run, page, 'productie-a');
  for (const path of elsewhere)
    expect((await page.goto(production + path))!.status(), path).toBe(403);
  return { signIn, png, elsewhere: 403 };
}

async function managementOfA(run: Run) {
  const { page } = await editor(run, 'a');
  const shown: string[] = [];
  for (const path of [brand, brand + '/logos', brand + '/lettertypen', brand + '/nieuw']) {
    expect((await page.goto(production + path))!.status(), path).toBe(200);
    shown.push(await page.content());
  }
  const links = shown[0]!.matchAll(/\/huisstijl\/([\w-]+)"/g);
  run.seen.profiles = [...new Set([...links].map(([, id]) => id!))].filter(
    (id) => !['nieuw', 'logos', 'lettertypen'].includes(id),
  );
  expect(run.seen.profiles.length).toBeGreaterThan(0);
  for (const id of run.seen.profiles)
    for (const path of [`${brand}/${id}`, `${brand}/${id}/publiceren`]) {
      expect((await page.goto(production + path))!.status(), path).toBe(200);
      shown.push(await page.content());
    }
  const assets = shown.join().match(/\/projects\/dreamkit\/(?:logos|fonts)\/[\w-]+/g);
  run.seen.assets = [...new Set(assets ?? [])];
  for (const path of run.seen.assets) expect((await send(page, path)).status, path).toBe(200);
  expect((await send(page, project + '/logos/probe')).status).toBe(404);

  // Accepted as a manager, refused as input. Without the role these give 403.
  const before = await send(page, brand + '/__data.json');
  const invalid: Record<string, string>[] = [{}, { name: ' ' }, { name: 'x'.repeat(121) }];
  for (const form of [...invalid, { name: 'a\u0007b' }])
    expect((await send(page, brand + '/nieuw', form)).status).toBe(400);
  for (const path of [brand + '/logos', brand + '/lettertypen'])
    expect((await send(page, path, {})).status, path).toBe(400);
  const after = await send(page, brand + '/__data.json');
  expect(after.body).toBe(before.body);
  return {
    profiles: run.seen.profiles.length,
    assets: run.seen.assets.length,
    invalid: 400,
    catalogue: 'overzicht gelijk voor en na',
  };
}

/** The same card on staging, from the account that may only go there. */
async function stagingOfB(run: Run) {
  if (run.rehearse) return 'alleen met echte accounts';
  const { page, signIn } = await editor(run, 'b', 'staging', staging);
  const png = await download(run, page, 'staging-b');
  const mine = join(run.out, 'productie-a.png');
  if (!existsSync(mine)) throw new Error('eerst editor-a');
  const pixels = (file: string) => sharp(file).ensureAlpha().raw().toBuffer();
  const [left, right] = await Promise.all([mine, join(run.out, png.file)].map(pixels));
  let different = 0;
  for (let at = 0; at < left!.length; at += 4)
    if (!left!.subarray(at, at + 4).equals(right!.subarray(at, at + 4))) different++;
  expect(different, 'afwijkende pixels tussen productie en staging').toBe(0);
  return { signIn, png, different, bytesEqual: sha256(readFileSync(mine)) === png.sha256 };
}

async function refusedAccount(run: Run, key: 'b' | 'c') {
  expect(run.seen.profiles.length, 'eerst beheer-a').toBeGreaterThan(0);
  const page = await (await run.browser(key)).newPage();
  const signIn = await run.open(page, key, production + project);
  return { signIn, refused: await closed(run, page) };
}

/** In a browser of its own, so the first session of A stays for the revocations. */
async function signedOut(run: Run) {
  const context = await run.browser('a', 'afmelden');
  const { page } = await editor(run, 'a', 'afmelden');
  const session = (await context.cookies(production)).find(({ name }) => name.endsWith('-session'));
  expect(session).toMatchObject({ httpOnly: true, secure: true, sameSite: 'Lax', path: '/' });
  await button(page, 'Afmelden').click();
  await expect(page).toHaveURL(production + '/');
  await expect(page.getByRole('heading')).toHaveText('Open de beeldmaker vanuit Portal');
  const paths = [project, brand, ...run.seen.assets];
  for (const path of paths) expect((await send(page, path)).status, path).toBe(401);
  // The old cookie is worth nothing once the server forgot the session.
  await context.addCookies([session!]);
  for (const path of paths) expect((await send(page, path)).status, path).toBe(401);
  for (const path of posts(run)) expect((await send(page, path, {})).status, path).toBe(401);
  await context.clearCookies({ name: session!.name });
  return { root: true, afterwards: 401, oldCookie: 401 };
}

async function brandGone(run: Run) {
  const { page } = await editor(run, 'a');
  const at = await run.revoke('revoke-brand a');
  const paths = [brand, brand + '/logos', brand + '/lettertypen', brand + '/nieuw'];
  for (const path of [...paths, ...run.seen.profiles.map((id) => `${brand}/${id}`)])
    expect((await page.goto(production + path))!.status(), path).toBe(403);
  for (const path of posts(run)) expect((await send(page, path, {})).status, path).toBe(403);
  const before = views(run);
  expect((await page.goto(production + project))!.status()).toBe(200);
  await received(run, 'pageview', before + 1);
  await expect(page.locator('.project')).toHaveText('Dreamkit');
  await expect(page.getByRole('link', { name: 'Huisstijl' })).toHaveCount(0);
  const png = await download(run, page, 'productie-a-redacteur');
  return { revoked: at, management: 403, editor: 200, png };
}

async function editorGone(run: Run) {
  // A repair finds the role gone already, so it starts at the refusal.
  const page = await (await run.browser('a')).newPage();
  const before = views(run);
  await run.open(page, 'a', production + project);
  if (await page.locator('.project').count()) await received(run, 'pageview', before + 1);
  const at = await run.revoke('revoke a');
  expect((await page.reload())!.status()).toBe(403);
  const tried = await closed(run, page);
  const again = await (await run.browser('a', 'na intrekking')).newPage();
  const signIn = await run.open(again, 'a', production + project);
  await expect(again.getByRole('heading', { name: refused })).toBeVisible();
  return { revoked: at, refused: tried, newSignIn: signIn };
}

/** For the candidate proof of Portal; compare with the file Auth writes at the end. */
async function readbacks(run: Run) {
  if (run.rehearse) return 'alleen met echte accounts';
  const phases = (await run.readbacks()) ?? {};
  const names = Object.keys(phases).sort();
  expect(names).toEqual(['a-both', 'a-editor', 'a-revoked', 'b-staging', 'c-none']);
  const file = join(run.out, 'readbacks.json');
  writeFileSync(file, JSON.stringify(phases, null, 2) + '\n', { mode: 0o600 });
  return { file, names };
}

async function counted(run: Run) {
  const { events, downloads } = run;
  if (!run.counting) expect(events).toEqual([]);
  else {
    for (const { utc, status, name, ...rest } of events) {
      expect(status, utc).toBe(202);
      expect(['pageview', 'PNG Download']).toContain(name);
      expect(rest).toEqual({ domain: 'beeldmaker.dreamkit.eu', url: production + '/editor' });
    }
    const count = (wanted: string) => events.filter(({ name }) => name === wanted).length;
    expect(count('PNG Download')).toBe(downloads);
    expect(count('pageview')).toBeGreaterThan(0);
  }
  return { downloads, events };
}

export const steps: Record<string, (run: Run) => Promise<unknown>> = {
  'editor-a': editorOfA,
  'beheer-a': managementOfA,
  'staging-b': stagingOfB,
  'geweigerd-b': (run) => refusedAccount(run, 'b'),
  'geweigerd-c': (run) => refusedAccount(run, 'c'),
  'afmelden-a': signedOut,
  'beheer-weg': brandGone,
  'redacteur-weg': editorGone,
  readbacks,
  meting: counted,
};

/** These wait until everything before them passed: a role does not come back. */
export const once = ['beheer-weg', 'redacteur-weg'];
