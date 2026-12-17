// The rows of "Stagingproef" in docs/plans/done/dki-4-beeld-naar-cms.md. Each
// step may run again: it opens its own windows and counts from what is there.
import { expect, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import type { Desk, Run } from './run.ts';

const signedOut = /^Je bent afgemeld in je CMS\./;
const unknown = /^We weten niet of het beeld is opgeslagen\./;
const refused = 'Je hebt geen toegang tot dit project';
const slow = { timeout: 60_000 };

const button = (editor: Page, name: string) => editor.getByRole('button', { name });
const status = (editor: Page) => editor.getByRole('status');
const count = async ({ cms, page }: Desk) => (await cms.items(page)).length;

async function openEditor(run: Run, desk: Desk) {
  const { cms, page, context } = desk;
  if (!desk.signedIn) await cms.signIn(page);
  desk.signedIn = true;
  await page.goto(cms.createPage);
  const opened = context.waitForEvent('page');
  await cms.openButton(page).click();
  const editor = await opened;
  const steps = await run.signIn(editor, desk.account, () => button(editor, 'Download PNG'));
  expect(new URL(editor.url()).pathname).toBe('/projects/' + cms.project);
  await expect(button(editor, 'Zet in Media')).toBeEnabled();
  await expect(editor.getByText(/openbaar/)).toHaveText(
    `Het beeld wordt openbaar in Media van ${cms.name}.`,
  );
  return { editor, steps };
}

async function describe(run: Run, editor: Page, what: string) {
  const title = `Proef ${run.tag} ${what}`;
  const alt = `Proefbeeld ${run.tag}, ${what}, met "aanhalingstekens" & teken`;
  await editor.getByLabel('Titel').fill(title);
  await editor.getByLabel('Alt-tekst').fill(alt);
  return { title, alt };
}

async function stored({ cms }: Desk, editor: Page) {
  await expect(status(editor)).toHaveText(`Het beeld staat in Media van ${cms.name}.`, slow);
}

/** Export and the way back, with the windows of every site of this kind open at once. */
async function exportFrom(run: Run, kind: string) {
  const desks = run.desks.filter(({ cms }) => cms.kind === kind);
  const seen = [];
  const open = [];
  for (const desk of desks) open.push({ desk, ...(await openEditor(run, desk)) });
  for (const { desk, editor, steps } of open) {
    const { cms, page } = desk;
    const before = await Promise.all(desks.map(count));
    const known = new Set((await cms.items(page)).map(({ id }) => id));
    const { title, alt } = await describe(run, editor, cms.site);
    await button(editor, 'Zet in Media').click();
    await stored(desk, editor);
    const after = await Promise.all(desks.map(count));
    expect(after).toEqual(before.map((n, i) => n + (desks[i] === desk ? 1 : 0)));
    const item = (await cms.items(page)).find(({ id }) => !known.has(id))!;
    if (cms.kind === 'wordpress') {
      expect(item.alt).toBe(alt);
      expect(item.title).toContain(title);
    } else await expect(page.getByText(alt, { exact: true })).toBeVisible();

    const closed = editor.waitForEvent('close');
    await button(editor, 'Sluit en ga terug').click();
    await closed;
    const link = cms.links(page).first();
    await expect(link).toHaveText(`Bekijk “${title}” in Media`);
    await link.click();
    await page.waitForURL((url) => url.href.includes(item.id));
    seen.push({ site: cms.site, signIn: steps, before, after, item: item.id });
  }
  return seen;
}

async function otherProject(run: Run) {
  const seen = [];
  for (const desk of run.desks) {
    const { editor } = await openEditor(run, desk);
    const other = run.projects.find(({ key }) => key !== desk.cms.project)!.key;
    const answer = await editor.goto(`${run.editor}/projects/${other}`);
    expect(answer!.status()).toBe(403);
    await expect(editor.getByRole('heading', { name: refused })).toBeVisible();
    await editor.close();
    seen.push({ site: desk.cms.site, project: other, status: 403 });
  }
  return seen;
}

async function expired(run: Run) {
  const seen = [];
  for (const desk of run.desks) {
    const { cms, page, context } = desk;
    const { editor } = await openEditor(run, desk);
    await page.evaluate(() => void ((window as { mark?: number }).mark = 1));
    const before = await count(desk);
    const { title, alt } = await describe(run, editor, 'na afmelden ' + cms.site);
    await cms.endSession(context);
    await button(editor, 'Zet in Media').click();
    await expect(status(editor)).toHaveText(signedOut, slow);
    await expect(editor.getByLabel('Titel')).toHaveValue(title);
    await expect(editor.getByLabel('Alt-tekst')).toHaveValue(alt);
    const tab = await context.newPage();
    await cms.signIn(tab);
    await tab.close();
    expect(await count(desk)).toBe(before);
    await button(editor, 'Zet in Media').click();
    await stored(desk, editor);
    expect(await count(desk)).toBe(before + 1);
    expect(await page.evaluate(() => (window as { mark?: number }).mark)).toBe(1);
    await editor.close();
    seen.push({ site: cms.site, before, after: before + 1 });
  }
  return seen;
}

async function answerLost(run: Run) {
  const seen = [];
  for (const desk of run.desks) {
    const { cms, page } = desk;
    const { editor } = await openEditor(run, desk);
    const before = await count(desk);
    const { title } = await describe(run, editor, 'antwoord kwijt ' + cms.site);
    await cms.loseAnswer(page);
    await button(editor, 'Zet in Media').click();
    await expect(status(editor)).toHaveText(unknown, slow);
    await expect(editor.getByLabel('Titel')).toHaveValue(title);
    expect(await count(desk)).toBe(before + 1);
    // Mycel has no export key on an item, so a repeat there may make a second one.
    if (cms.kind === 'wordpress') {
      await button(editor, 'Zet in Media').click();
      await stored(desk, editor);
      expect(await count(desk)).toBe(before + 1);
    }
    await editor.close();
    seen.push({ site: cms.site, before, after: before + 1, repeated: cms.kind === 'wordpress' });
  }
  return seen;
}

/** Without a CMS window, as from Portal: its link opens the same address. */
async function downloadOnly(run: Run) {
  const seen = [];
  for (const { key, account, context } of run.projects) {
    const editor = await context.newPage();
    await editor.goto(`${run.editor}/projects/${key}`);
    await run.signIn(editor, account, () => button(editor, 'Download PNG'));
    await expect(button(editor, 'Download PNG')).toBeEnabled();
    await editor.waitForTimeout(4000); // longer than the editor waits for a CMS page
    await expect(button(editor, 'Zet in Media')).toHaveCount(0);
    const download = editor.waitForEvent('download');
    await button(editor, 'Download PNG').click();
    const png = readFileSync(await (await download).path());
    const size = [png.readUInt32BE(16), png.readUInt32BE(20)];
    expect(size).toEqual([1080, 1080]);
    await editor.close();
    seen.push({ project: key, size });
  }
  return seen;
}

/** The right to make an image gives no right in the CMS of the other project. */
async function noMediaRight(run: Run) {
  const [a, b] = run.desks.filter(({ cms }) => cms.kind === 'mycel');
  if (!a || !b) return 'alleen met Mycel';
  if (!b.signedIn) await b.cms.signIn(b.page);
  b.signedIn = true;
  const answer = await b.page.goto(a.cms.createPage);
  expect([403, 404]).toContain(answer!.status());
  return { site: a.cms.site, status: answer!.status() };
}

/** Opens the editor from the CMS page once the role is gone: it lands on the refusal. */
async function openRefused(run: Run, desk: Desk) {
  const { cms, page, context } = desk;
  if (!desk.signedIn) await cms.signIn(page);
  desk.signedIn = true;
  await page.goto(cms.createPage);
  const opened = context.waitForEvent('page');
  await cms.openButton(page).click();
  const editor = await opened;
  await run.signIn(editor, desk.account, () => editor.getByRole('heading', { name: refused }));
  return editor;
}

/**
 * Last: the role does not come back. Media stays open, the editor closes. Once
 * the role is gone, a repair checks the same without asking Auth again.
 */
async function roleGone(run: Run) {
  const desk = run.desks[0]!;
  const earlier = await run.revoked(desk.account);
  const editor = earlier ? await openRefused(run, desk) : (await openEditor(run, desk)).editor;
  const at = earlier ?? (await run.revoke(desk.account));
  const answer = await editor.reload();
  expect(answer!.status()).toBe(403);
  await expect(editor.getByRole('heading', { name: refused })).toBeVisible();
  expect((await desk.page.goto(desk.cms.createPage))!.status()).toBe(200);
  await expect(desk.cms.openButton(desk.page)).toBeVisible();
  await editor.close();
  return { site: desk.cms.site, revoked: at, editor: 403, media: 200 };
}

export const steps: Record<string, (run: Run) => Promise<unknown>> = {
  'export-wordpress': (run) => exportFrom(run, 'wordpress'),
  'export-mycel': (run) => exportFrom(run, 'mycel'),
  'ander-project': otherProject,
  'sessie-weg': expired,
  'antwoord-kwijt': answerLost,
  'alleen-download': downloadOnly,
  'geen-mediarecht': noMediaRight,
  'rol-weg': roleGone,
};
