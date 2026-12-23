// The rows of "Stagingproef" in docs/plans/done/dki-4-beeld-naar-cms.md. Each
// step may run again: it opens its own windows and counts from what is there.
import { expect, type Locator, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import type { Desk, Project, Run } from './run.ts';

const signedOut = /^Je bent afgemeld in je CMS\./;
const unknown = /^We weten niet of het beeld is opgeslagen\./;
const refused = 'Je hebt geen toegang tot dit project';
const slow = { timeout: 60_000 };

const button = (editor: Page, name: string) => editor.getByRole('button', { name });
const status = (editor: Page) => editor.getByRole('status');
type Arrived = (editor: Page) => Locator;
const downloadButton: Arrived = (editor) => button(editor, 'Download PNG');
const refusal: Arrived = (editor) => editor.getByRole('heading', { name: refused });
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

/** Export and the way back, with the windows of every site open at once. */
async function exportAll(run: Run) {
  const { desks } = run;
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
    expect(item.alt).toBe(alt);
    expect(item.title).toContain(title);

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

/** Opens a project on its own address, as from Portal, and signs in when asked. */
async function openAlone(run: Run, { key, account, context }: Project, arrived: Arrived) {
  const editor = await context.newPage();
  await editor.goto(`${run.editor}/projects/${key}`);
  await run.signIn(editor, account, () => arrived(editor));
  await expect(arrived(editor)).toBeVisible();
  return editor;
}

async function otherProject(run: Run) {
  const seen = [];
  for (const project of run.projects) {
    const editor = await openAlone(run, project, downloadButton);
    const other = run.projects.find(({ key }) => key !== project.key)!.key;
    const answer = await editor.goto(`${run.editor}/projects/${other}`);
    expect(answer!.status()).toBe(403);
    await expect(refusal(editor)).toBeVisible();
    await editor.close();
    seen.push({ project: project.key, other, status: 403 });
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
    // The repeat keeps its export key, so the CMS does not store a second one.
    await button(editor, 'Zet in Media').click();
    await stored(desk, editor);
    expect(await count(desk)).toBe(before + 1);
    await editor.close();
    seen.push({ site: cms.site, before, after: before + 1 });
  }
  return seen;
}

/** Without a CMS window, as from Portal: its link opens the same address. */
async function downloadOnly(run: Run) {
  const seen = [];
  for (const project of run.projects) {
    const editor = await openAlone(run, project, downloadButton);
    await expect(downloadButton(editor)).toBeEnabled();
    await editor.waitForTimeout(4000); // longer than the editor waits for a CMS page
    await expect(button(editor, 'Zet in Media')).toHaveCount(0);
    const download = editor.waitForEvent('download');
    await button(editor, 'Download PNG').click();
    const png = readFileSync(await (await download).path());
    const size = [png.readUInt32BE(16), png.readUInt32BE(20)];
    expect(size).toEqual([1080, 1080]);
    await editor.close();
    seen.push({ project: project.key, size });
  }
  return seen;
}

/**
 * A destination belongs to one project. The opener is a page on the real origin
 * of the CMS that answers for any project, as a wrong or hostile page would.
 * Only the project that has this origin registered may offer to send there.
 */
async function otherDestination(run: Run) {
  const { cms } = run.desks[0]!;
  const seen = [];
  for (const { key, account, context } of run.projects) {
    const page = await context.newPage();
    await page.goto(cms.origin);
    const opened = context.waitForEvent('page');
    await page.evaluate(
      ({ address, project }) => {
        const editor = window.open(address)!;
        const answer = { schema: 'dreamkit.image-export/draft-1', kind: 'connected', project };
        // Also unasked: a project without destinations never sends a ready.
        setInterval(() => editor.postMessage(answer, new URL(address).origin), 250);
      },
      { address: `${run.editor}/projects/${key}`, project: key },
    );
    const editor = await opened;
    await run.signIn(editor, account, () => downloadButton(editor));
    await expect(downloadButton(editor)).toBeEnabled();
    const own = key === cms.project;
    if (own) await expect(button(editor, 'Zet in Media')).toBeVisible();
    else {
      // The window that opened the editor is still there, so only the registry refuses.
      expect(await editor.evaluate(() => !!window.opener)).toBe(true);
      await editor.waitForTimeout(4000); // longer than the editor waits for a CMS page
      await expect(button(editor, 'Zet in Media')).toHaveCount(0);
    }
    await editor.close();
    await page.close();
    seen.push({ project: key, opener: cms.origin, offered: own });
  }
  return seen;
}

/**
 * Last: the role does not come back. Once the role is gone, a repair checks the
 * same without asking Auth again.
 */
async function roleGone(run: Run) {
  const project = run.projects[0]!;
  const earlier = await run.revoked(project.account);
  const editor = await openAlone(run, project, earlier ? refusal : downloadButton);
  const at = earlier ?? (await run.revoke(project.account));
  const answer = await editor.reload();
  expect(answer!.status()).toBe(403);
  await expect(refusal(editor)).toBeVisible();
  await editor.close();
  return { project: project.key, revoked: at, editor: 403 };
}

export const steps: Record<string, (run: Run) => Promise<unknown>> = {
  'export-wordpress': exportAll,
  'ander-project': otherProject,
  'sessie-weg': expired,
  'antwoord-kwijt': answerLost,
  'alleen-download': downloadOnly,
  'andere-bestemming': otherDestination,
  'rol-weg': roleGone,
};
