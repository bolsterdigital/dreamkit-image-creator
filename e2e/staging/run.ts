// The staging proof of DKI-4: real CMS pages, real accounts, one run.
//
//   node e2e/staging/run.ts --rehearse   the WordPress site against a local editor
//   image-creator-proefaccounts.py run -- node e2e/staging/run.ts
//                                         accounts from dreamkit-auth (DKA-107)
//
// Accounts work once in Mycel, so a failed step does not end the run. Fix
// steps.ts and write a step name to .scratch/dki-4/next, or "klaar" to stop.
import { chromium, type BrowserContext, type Locator, type Page } from '@playwright/test';
import { createHmac } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { createInterface } from 'node:readline';
import { mycel, wordpress, type Cms } from './cms.ts';
import { closeControl, revokeA } from './control.ts';
import { startEditor } from './editor.ts';

export interface Account {
  id: string;
  /** "a" or "b": which of the two proof accounts this is. */
  key: string;
  email: string;
  password: string;
  totpSecret: string;
  /** The last thirty seconds a code was used in. Dreamkit ID takes each code once. */
  used?: number;
}
export interface Desk {
  cms: Cms;
  account: Account;
  context: BrowserContext;
  page: Page;
  signedIn?: boolean;
}
export interface Project {
  key: string;
  account: Account;
  /** A browser without CMS windows, as when Portal opens the editor. */
  context: BrowserContext;
}
export interface Run {
  editor: string;
  tag: string;
  desks: Desk[];
  /** Both proof projects, also the one without a WordPress site. */
  projects: Project[];
  signIn(page: Page, account: Account, arrived: () => Locator): Promise<string[]>;
  /** Takes the image creator role of an account away and returns when that was. */
  revoke(account: Account): Promise<string>;
}

const editorOrigin = 'https://beeldmaker-staging.dreamkit.eu';
const rehearse = process.argv.includes('--rehearse');
const state = join(homedir(), '.local/state');
const scratch = join(import.meta.dirname, '../../.scratch/dki-4');
mkdirSync(scratch, { recursive: true });
const next = join(scratch, 'next');
rmSync(next, { force: true });
for (const name of ['DEBUG', 'PWDEBUG']) delete process.env[name];
process.stdout.on('error', () => {}); // nobody reads along after Ctrl-C

const accounts: Account[] = rehearse
  ? ['a', 'b'].map((id) => ({ id, key: id, email: id, password: '', totpSecret: '' }))
  : JSON.parse(
      await new Promise<string>((resolve) =>
        createInterface({ input: process.stdin }).once('line', resolve),
      ),
    );
const [a, b] = ['a', 'b'].map((key) => {
  const account = accounts.find((x) => x.key === key);
  if (!account) throw new Error(`account ${key} ontbreekt op stdin`);
  return account;
}) as [Account, Account];
const lines = (file: string) => readFileSync(join(state, file), 'utf8').trim().split(/\r?\n/);
const secrets = accounts.flatMap((x) => [x.email, x.password, x.totpSecret]);

/** Playwright quotes what it typed, so nothing leaves this process unread. */
function redact(text: string) {
  for (const secret of secrets) if (secret.length > 1) text = text.replaceAll(secret, '[geheim]');
  return text.replace(/\b\d{6}\b/g, '[code]').replace(/\?[^\s"']+/g, '?…');
}

async function totp(account: Account) {
  const period = () => Math.floor(Date.now() / 30_000);
  while (period() === account.used || Date.now() % 30_000 > 26_000)
    await new Promise((resolve) => setTimeout(resolve, 250));
  account.used = period();
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
  const bits = [...account.totpSecret.replace(/=+$/, '')]
    .map((letter) => alphabet.indexOf(letter).toString(2).padStart(5, '0'))
    .join('');
  const key = Buffer.from(bits.match(/.{8}/g)!.map((byte) => parseInt(byte, 2)));
  const counter = Buffer.alloc(8);
  counter.writeBigUInt64BE(BigInt(account.used));
  const digest = createHmac('sha1', key).update(counter).digest();
  const code = (digest.readUInt32BE(digest[19]! & 15) & 0x7fffffff) % 1_000_000;
  return String(code).padStart(6, '0');
}

/** Answers Dreamkit ID until the page is where it should be. */
async function signIn(page: Page, account: Account, arrived: () => Promise<boolean>) {
  const done: string[] = [];
  const fields: [string, () => string | Promise<string>][] = [
    ['#loginName', () => account.email],
    ['#password', () => account.password],
    ['#code', () => totp(account)],
  ];
  for (const until = Date.now() + 100_000; Date.now() < until; await page.waitForTimeout(200)) {
    if (await arrived()) return done;
    if (rehearse) {
      const link = page.getByRole('link', { name: 'Account ' + account.id });
      if (await link.count()) await link.click();
      continue;
    }
    if (new URL(page.url()).origin !== 'https://auth.dreamkit.eu') continue;
    const chooser = page.locator('button', { hasText: account.email });
    if (!done.includes('chooser') && (await chooser.count()) === 1) {
      done.push('chooser');
      await chooser.click();
      continue;
    }
    for (const [field, value] of fields) {
      const box = page.locator(field);
      if (done.includes(field) || !(await box.isVisible())) continue;
      done.push(field);
      await box.fill(await value());
      await box.press('Enter');
      break;
    }
  }
  throw new Error(`aanmelden liep vast na ${done.join(', ') || 'niets'}`);
}

const local = rehearse ? await startEditor(editorOrigin) : undefined;
const browser = await chromium.launch({ args: local?.args });

/** A browser of its own, with the access of a participant to staging. */
async function newContext(participant: string) {
  let httpCredentials;
  if (!rehearse) {
    const [access = ''] = lines(`dki-3-staging/deelnemer-${participant}.toegang`);
    const username = access.slice(0, access.indexOf(':'));
    const password = access.slice(username.length + 1);
    secrets.push(password);
    httpCredentials = { username, password, origin: editorOrigin };
  }
  const context = await browser.newContext({
    locale: 'nl-NL',
    ignoreHTTPSErrors: rehearse,
    httpCredentials,
  });
  context.setDefaultTimeout(20_000);
  return context;
}

const projects: Project[] = [];
for (const [key, account] of [
  ['pilot-atelier', a],
  ['pilot-collectie', b],
] as const)
  projects.push({ key, account, context: await newContext(account.key) });

// Only pilot-collectie has a WordPress site: beeldproef was temporary (item 16).
const signInToMycel = (page: Page, account: Account, arrived: () => boolean) =>
  signIn(page, account, async () => arrived());
const [user = '', password = ''] = lines('dk801-proef/wortelschot-redacteur.toegang');
secrets.push(password);
const sites: [Cms, Account][] = [
  [wordpress('wortelschot', 'pilot-collectie', 'Wortelschot', { user, password }), b],
];
if (!rehearse)
  sites.unshift(
    [mycel('proefatelier', 'pilot-atelier', 'Proefatelier', signInToMycel, a), a],
    [mycel('proefcollectie', 'pilot-collectie', 'Proefcollectie', signInToMycel, b), b],
  );

const desks: Desk[] = [];
for (const [cms, account] of sites) {
  const context = await newContext(account.key);
  desks.push({ cms, account, context, page: await context.newPage() });
}

const run: Run = {
  editor: editorOrigin,
  tag: new Date().toISOString().slice(5, 16).replace(/\D/g, ''),
  desks,
  projects,
  signIn: (page, account, arrived) =>
    signIn(page, account, () =>
      arrived()
        .isVisible()
        .catch(() => false),
    ),
  revoke: (account) =>
    account.key === 'a' ? revokeA() : Promise.reject(new Error('alleen de rol van A kan weg')),
};

const evidence: object[] = [];
async function attempt(name: string) {
  const utc = new Date().toISOString();
  let outcome = 'geslaagd';
  let seen: unknown;
  try {
    // Read again each time, so a step can be repaired while the accounts live.
    const { steps } = (await import(`./steps.ts?${Date.now()}`)) as typeof import('./steps.ts');
    if (!steps[name]) throw new Error('onbekende stap');
    seen = await steps[name](run);
  } catch (error) {
    outcome = 'mislukt: ' + redact(String((error as Error).message)).slice(0, 900);
    const kept = new Set(desks.map(({ page }) => page));
    for (const { context } of [...desks, ...projects])
      for (const other of context.pages()) if (!kept.has(other)) await other.close();
  }
  evidence.push({ name, utc, outcome, seen });
  writeFileSync(join(scratch, 'uitkomst.json'), redact(JSON.stringify(evidence, null, 2)));
  console.log(`${outcome === 'geslaagd' ? '✓' : '✗'} ${name}: ${outcome}`);
  return outcome === 'geslaagd';
}

let failed = 0;
try {
  const { steps } = await import('./steps.ts');
  const chosen = process.argv.slice(2).filter((name) => !name.startsWith('--'));
  const last = rehearse ? ['rol-weg', 'geen-mediarecht', 'export-mycel'] : [];
  const names = chosen.length ? chosen : Object.keys(steps).filter((x) => !last.includes(x));
  for (const name of names) {
    // After rol-weg, A cannot open the editor again to repair an earlier step.
    if (name === 'rol-weg' && failed && !rehearse) {
      console.log('· rol-weg: wacht tot de eerdere stappen geslaagd zijn');
      failed++;
      continue;
    }
    if (!(await attempt(name))) failed++;
  }
  if (failed && !rehearse) {
    console.log('Wacht op .scratch/dki-4/next, met een stapnaam of "klaar".');
    for (const until = Date.now() + 40 * 60_000; Date.now() < until;) {
      await new Promise((resolve) => setTimeout(resolve, 1000));
      if (!existsSync(next)) continue;
      const name = readFileSync(next, 'utf8').trim();
      rmSync(next);
      if (name === 'klaar') break;
      await attempt(name);
    }
  }
} finally {
  await browser.close();
  local?.stop();
  closeControl();
}
process.exitCode = failed ? 1 : 0;
