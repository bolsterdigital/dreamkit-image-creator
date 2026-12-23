// The joint proof of item 5 on the protected production app, with the three
// temporary accounts of Dreamkit ID (DKA-112). Portal stays on staging; its
// candidate proof (DKP-59) reads the grant snapshots this run leaves behind.
//
//   node e2e/productieproef/run.ts --rehearse [--meting]
//        the built app on this machine with a synthetic issuer (npm run build first)
//   image-creator-productieproef.py run --evidence <new file> -- \
//        node e2e/productieproef/run.ts [--meting]
//
// --meting expects IMAGE_CREATOR_ANALYTICS=1 on the app. Without it, one single
// request to Plausible fails the run.
//
// The accounts work once, so a failed step does not end the run. Fix the steps
// and write a step name to .scratch/item-5-productieproef/next, or "klaar" to
// stop. Roles go only after every earlier step passed.
//
// Exit: 0 when every step passed, a repaired one included; 3 when a step did
// not pass in the end; 4 when the script itself stopped. Never 1: the account
// command of Auth uses 1 for a cleanup it could not confirm.
import { chromium, type BrowserContext, type Page } from '@playwright/test';
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { keepAssets } from '../assets.ts';
import { redact as hide, signIn, type Account } from '../identity.ts';
import { ask, closeControl, type Answer } from '../staging/control.ts';
import { once, production, staging, steps } from './steps.ts';

const collector = 'https://analytics.dreamkit.eu';
/** The rehearsal takes this port and the four after it, so two can run side by side. */
const port = Number(process.env.PROEF_PORT ?? 4289);

export interface Event {
  utc: string;
  name?: string;
  domain?: string;
  url?: string;
  status?: number;
}
export interface Run {
  rehearse: boolean;
  /** Whether the app should report to Plausible in this run. */
  counting: boolean;
  /** Where the images and the outcome go. */
  out: string;
  /** What this browser sent to Plausible, over all contexts. */
  events: Event[];
  /** Downloads on production, to compare with the events. */
  downloads: number;
  /** Profile and asset addresses A saw: nobody else may get them. */
  seen: { profiles: string[]; assets: string[] };
  /** A browser of its own for the account. The same name gives the same one again. */
  browser(key: 'a' | 'b' | 'c', name?: string, origin?: string): Promise<BrowserContext>;
  /** Opens a project address and answers Dreamkit ID until the app shows a page. */
  open(page: Page, key: 'a' | 'b' | 'c', address: string): Promise<string[]>;
  revoke(what: 'revoke-brand a' | 'revoke a'): Promise<string>;
  readbacks(): Promise<Record<string, unknown> | undefined>;
}

const rehearse = process.argv.includes('--rehearse');
const counting = process.argv.includes('--meting');
const root = join(import.meta.dirname, '../..');
const scratch = join(root, '.scratch/item-5-productieproef');
const out = join(scratch, new Date().toISOString().slice(0, 19).replace(/\D/g, ''));
const next = join(scratch, 'next');
const secrets: string[] = [];
const redact = (text: string) => hide(text, secrets);
const contexts = new Map<string, BrowserContext>();
const stops: (() => unknown)[] = [closeControl];
let stopping: Promise<void> | undefined;

/** Ends the sessions in the app first, while the browsers still hold them. */
function stop() {
  stopping ??= (async () => {
    await Promise.allSettled([...contexts.values()].map(signOut));
    await Promise.allSettled(stops.map((end) => end()));
  })();
  return stopping;
}
async function fail(reason: string) {
  console.error('✗ het script stopte: ' + reason);
  await stop();
  process.exit(4);
}
process.on('uncaughtException', (error) => {
  // Before the accounts are read, nothing can be redacted, so nothing is shown.
  const known = secrets.length || rehearse;
  void fail(known ? redact(String(error.message)).slice(0, 900) : 'reden niet getoond');
});
for (const signal of ['SIGTERM', 'SIGINT', 'SIGHUP'] as const)
  process.once(signal, () => void fail(signal));
process.stdout.on('error', () => {}); // nobody reads along after Ctrl-C
for (const name of ['DEBUG', 'PWDEBUG']) delete process.env[name];
mkdirSync(out, { recursive: true, mode: 0o700 });
rmSync(next, { force: true });

const accounts: Account[] = rehearse
  ? ['a', 'b', 'c'].map((id) => ({ id, key: id, email: id, password: '', totpSecret: '' }))
  : (JSON.parse(readFileSync(0, 'utf8')) as Account[]);
for (const { email, loginName, password, totpSecret } of accounts)
  secrets.push(...[email, loginName ?? '', password, totpSecret].filter((x) => x.length > 1));
const accountOf = (key: string) => {
  const account = accounts.find((x) => x.key === key);
  if (!account) throw new Error(`account ${key} ontbreekt op stdin`);
  return account;
};
for (const key of ['a', 'b', 'c']) accountOf(key);

/** The proxy access per origin; Playwright sends it to that origin only. */
const access = new Map<string, { username: string; password: string; origin: string }>();
if (!rehearse)
  for (const [origin, directory] of [
    [production, 'dki-5-production'],
    [staging, 'dki-3-staging'],
  ] as const) {
    const file = join(homedir(), '.local/state', directory, 'beheer.toegang');
    const line = readFileSync(file, 'utf8').trim();
    const username = line.slice(0, line.indexOf(':'));
    const password = line.slice(username.length + 1);
    if (!username || !password) throw new Error('proxytoegang ontbreekt');
    secrets.push(password);
    access.set(origin, { username, password, origin });
  }

if (rehearse) await startApp();
const chrome = await chromium.launch({
  args: rehearse
    ? [
        // Nothing of a rehearsal can reach the real app or the real Plausible.
        `--host-resolver-rules=MAP beeldmaker.dreamkit.eu localhost:${port},MAP analytics.dreamkit.eu localhost:${port + 4},MAP * ~NOTFOUND,EXCLUDE localhost`,
        '--no-proxy-server',
        '--ignore-certificate-errors',
      ]
    : [],
});
stops.unshift(() => chrome.close());

/** The production build with the real registry, as e2e/production.spec.ts uses it. */
async function startApp() {
  const child = spawn('node', ['e2e/serve.ts', 'node', 'build'], {
    cwd: root,
    stdio: ['ignore', 'ignore', 'inherit'],
    env: {
      ...process.env,
      PORT: String(port),
      E2E_PRODUCTION: '1',
      E2E_COLLECTOR: '1',
      E2E_DB_RUNTIME: '1',
      E2E_ANALYTICS: counting ? '1' : '',
    },
  });
  const gone = new Promise((resolve) => child.once('exit', resolve));
  stops.push(() => (child.kill('SIGTERM'), gone));
  // The app itself listens on plain HTTP behind the local TLS proxy.
  for (let tries = 0; tries < 100; tries++) {
    if (child.exitCode !== null) break;
    if ((await fetch(`http://localhost:${port + 3}/health`).catch(() => undefined))?.ok) return;
    await new Promise((resolve) => setTimeout(resolve, 200));
  }
  throw new Error('de lokale beeldmaker start niet');
}

async function signOut(context: BrowserContext) {
  const page = await context.newPage();
  page.setDefaultTimeout(8000);
  for (const origin of new Set((await context.cookies()).map(({ domain }) => 'https://' + domain)))
    if (origin === production || origin === staging) {
      await page.goto(origin + '/');
      const button = page.getByRole('button', { name: 'Afmelden' });
      if (!(await button.count())) continue;
      await button.click();
      await page.waitForURL(origin + '/');
    }
  await context.close();
}

const events: Event[] = [];
function watch(context: BrowserContext) {
  context.on('request', async (request) => {
    if (!request.url().startsWith(collector) || request.method() === 'OPTIONS') return;
    const event: Event = { utc: new Date().toISOString() };
    events.push(event);
    try {
      Object.assign(event, JSON.parse(request.postData() ?? '{}'));
    } catch {}
    event.status = (await request.response().catch(() => null))?.status();
  });
}

const run: Run = {
  rehearse,
  counting,
  out,
  events,
  downloads: 0,
  seen: { profiles: [], assets: [] },
  async browser(key, name = 'eerste', origin = production) {
    const id = [key, name, origin].join(' ');
    const known = contexts.get(id);
    if (known) return known;
    const context = await chrome.newContext({
      locale: 'nl-NL',
      viewport: { width: 1280, height: 800 },
      httpCredentials: access.get(origin),
      ignoreHTTPSErrors: rehearse,
    });
    context.setDefaultTimeout(20_000);
    await keepAssets(context, origin);
    watch(context);
    contexts.set(id, context);
    return context;
  },
  async open(page, key, address) {
    await page.goto(address);
    const { origin, pathname } = new URL(address);
    const arrived = async () => {
      const at = new URL(page.url());
      if (at.origin !== origin || at.pathname !== pathname) return false;
      // Both the project and the refusal have a heading; a page between has not.
      return page
        .getByRole('heading')
        .first()
        .isVisible()
        .catch(() => false);
    };
    return signIn(page, accountOf(key), arrived, rehearse);
  },
  revoke(what) {
    const earlier = revoked.get(what);
    if (earlier) return earlier;
    const answer = revokeRole(what).catch((error: unknown) => {
      revoked.delete(what);
      throw error;
    });
    revoked.set(what, answer);
    return answer;
  },
  async readbacks() {
    if (!rehearse) return (await ask('readbacks')).readbacks;
  },
};

/** Auth refuses a second request for a role that is gone, so a success is kept. */
const revoked = new Map<string, Promise<string>>();
async function revokeRole(what: string) {
  let answer: Answer = { utc: new Date().toISOString() };
  if (rehearse) {
    const page = await chrome.newPage({ ignoreHTTPSErrors: true });
    const name = what === 'revoke a' ? 'revoke' : 'production-revoke-brand';
    const response = await page.request.get(`https://localhost:${port + 1}/test/${name}`);
    await page.close();
    if (!response.ok()) throw new Error('intrekken in de repetitie mislukt');
  } else answer = await ask(what);
  if (!answer.utc) throw new Error('intrekken zonder tijd bevestigd');
  return answer.utc;
}

const evidence: object[] = [];
/** The last outcome per step: a repaired step counts as passed. */
const passed = new Map<string, boolean>();
const failing = () => [...passed.values()].filter((ok) => !ok).length;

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
  }
  for (const context of contexts.values()) for (const page of context.pages()) await page.close();
  passed.set(name, outcome === 'geslaagd');
  evidence.push({ name, utc, outcome, seen });
  writeFileSync(join(out, 'uitkomst.json'), redact(JSON.stringify(evidence, null, 2)), {
    mode: 0o600,
  });
  console.log(`${outcome === 'geslaagd' ? '✓' : '✗'} ${name}: ${outcome}`);
}

try {
  console.log('Uitkomst in ' + out);
  const waiting = Object.keys(steps);
  const advance = async () => {
    while (waiting.length && !(failing() && once.includes(waiting[0]!)))
      await attempt(waiting.shift()!);
  };
  await advance();
  // The Auth command allows an hour in all.
  const until = Date.now() + (rehearse ? 0 : 40 * 60_000);
  if (failing() && !rehearse)
    console.log(`Wacht op ${next}, met een stapnaam of "klaar". Daarna: ${waiting.join(', ')}`);
  while (failing() && Date.now() < until) {
    await new Promise((resolve) => setTimeout(resolve, 1000));
    if (!existsSync(next)) continue;
    const name = readFileSync(next, 'utf8').trim();
    rmSync(next);
    if (name === 'klaar') break;
    // A role goes in its own turn, never early through a repair.
    if (waiting.includes(name)) {
      console.log(`· ${name}: wacht tot de eerdere stappen geslaagd zijn`);
      continue;
    }
    await attempt(name);
    await advance();
  }
  for (const name of waiting) console.log(`· ${name}: niet uitgevoerd`);
  process.exitCode = failing() || waiting.length ? 3 : 0;
} catch (error) {
  console.error('✗ het script stopte: ' + redact(String((error as Error).message)).slice(0, 900));
  process.exitCode = 4;
} finally {
  await stop();
}
