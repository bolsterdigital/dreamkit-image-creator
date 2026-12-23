// Both Compose definitions behind the Traefik version of the host, on this
// machine: the database roles, the probes and the brake on guessing. Needs
// Docker and takes about two minutes after the first build, of which one
// is the silence that ends the brake. Not in CI: the labels are covered there.
//   node e2e/proxy/run.ts
import { execFile, execFileSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';
import { brake, burst, guesser, hosts, type Target } from '../../scripts/brake.ts';
import { probe as probeProduction } from '../../scripts/production.ts';
import { probe as probeStaging } from '../../scripts/staging.ts';

const sha = 'a'.repeat(40);
const targets = Object.keys(hosts) as Target[];

// Inside a container of its own, so with an address of its own.
if (process.argv[2] === 'client') {
  const [target, ip, check] = process.argv.slice(3) as [Target, string, string];
  const access = () => process.env.PROXY_ACCESS!;
  const probe = () =>
    target === 'production'
      ? probeProduction([ip], sha, 'protected', access)
      : probeStaging([ip], sha, access);
  if (check === 'probe') for (let turn = 0; turn < 3; turn++) await probe();
  if (check === 'brake') {
    const { guess, close } = guesser(ip, target);
    const checked = await brake(guess, burst(target)).finally(close);
    // The right password does not help this address now, and does after a minute.
    const refused = await probe().then(
      () => false,
      (error: Error) => error.message.includes('HTTP 429'),
    );
    if (!refused) throw new Error('de rem geldt niet voor dit adres');
    await new Promise((resolve) => setTimeout(resolve, 62_000));
    await probe();
    console.log(`RESULT ${checked} guesses checked`);
  }
  process.exit();
}

const root = join(import.meta.dirname, '../..');
const id = 'beeldmaker-proxy-' + randomBytes(3).toString('hex');
const directory = mkdtempSync(join(tmpdir(), 'beeldmaker-proxy-'));
const secret = () => randomBytes(16).toString('hex');
const password = secret();
const projects = { production: id + '-production', staging: id + '-staging' };
const networks = {
  production: projects.production,
  // Fixed in the definition; creating it fails if something here already uses it.
  staging: /^ {4}name: (\S+)$/m.exec(
    readFileSync(join(root, 'deploy/staging/compose.yaml'), 'utf8'),
  )![1]!,
};
const run = promisify(execFile);
const undo: string[][] = [];

async function docker(args: string[], env: NodeJS.ProcessEnv = {}, input?: string) {
  const child = run('docker', args, {
    cwd: root,
    env: { ...process.env, ...env },
    maxBuffer: 64 * 1024 * 1024,
  });
  child.child.stdin?.end(input);
  try {
    return (await child).stdout.trim();
  } catch (error) {
    const { stdout, stderr } = error as { stdout: string; stderr: string };
    throw new Error(`docker ${args.slice(0, 3).join(' ')}: ${(stdout + stderr).slice(-1500)}`);
  }
}

async function network(name: string, ...options: string[]) {
  await docker(['network', 'create', ...options, name]);
  undo.unshift(['network', 'rm', name]);
}

function stack(target: Target) {
  const project = projects[target];
  const env = {
    SOURCE_COMMIT: sha,
    IMAGE_CREATOR_PRODUCTION_UUID: networks.production,
    IMAGE_CREATOR_OIDC_CLIENT_SECRET: secret(),
    IMAGE_CREATOR_DB_BOOTSTRAP_PASSWORD: secret(),
    IMAGE_CREATOR_DB_OWNER_PASSWORD: secret(),
    IMAGE_CREATOR_DB_RUNTIME_PASSWORD: secret(),
  };
  const file = `deploy/${target}/compose.yaml`;
  const compose = (...args: string[]) =>
    docker(['compose', '--project-directory', '.', '-p', project, '-f', file, ...args], env);
  return { project, env, compose };
}

/** An empty app as the runbook starts it: roles, migration, then the app itself. */
async function start(target: Target) {
  const { project, env, compose } = stack(target);
  await compose('up', '-d', '--wait', 'db');
  const db = await compose('ps', '-q', 'db');
  const bootstrap = readFileSync(join(root, 'deploy/database/bootstrap.sql'), 'utf8');
  const passwords = ['IMAGE_CREATOR_DB_OWNER_PASSWORD', 'IMAGE_CREATOR_DB_RUNTIME_PASSWORD'];
  await docker(
    [
      ...['exec', '-i', ...passwords.flatMap((name) => ['-e', name]), db],
      ...['psql', '-X', '-U', 'image_creator_bootstrap', '-d', 'image_creator'],
    ],
    env,
    bootstrap,
  );
  await docker(
    [
      ...['run', '--rm', '--network', project + '_db', '--read-only', '--cap-drop', 'ALL'],
      ...['-e', 'DATABASE_URL', '-e', 'PGPASSWORD', project + '-app', 'node', 'scripts/migrate.ts'],
    ],
    {
      DATABASE_URL: 'postgres://image_creator_owner@db:5432/image_creator',
      PGPASSWORD: env.IMAGE_CREATOR_DB_OWNER_PASSWORD,
    },
  );
  await compose('up', '-d', '--wait', 'app');
  // The rights queries exactly as the database contract gives them.
  const contract = readFileSync(join(root, 'docs/reference/production-database.md'), 'utf8');
  const queries = /```sql\n([\s\S]*?)```/.exec(contract)![1]!;
  const rights = await docker(
    ['exec', '-i', db, 'psql', '-X', '-At', '-U', 'image_creator_runtime', '-d', 'image_creator'],
    {},
    queries,
  );
  const expected = [
    'image_creator_runtime|f|f|f|f|f',
    'image_creator|t',
    'postgres|f',
    'template0|f',
    'template1|f',
    'f|f|f|f|f',
    ...['profiles', 'profile_drafts', 'profile_revisions', 'fonts', 'logos'].map(
      (table) => `brand_${table}|t|t|f|f|f`,
    ),
    ...['content', 'updated_at', 'updated_by', 'version'].map(
      (column) => 'brand_profile_drafts|' + column,
    ),
    'brand_profiles|archived_at',
  ];
  if (rights !== expected.join('\n')) throw new Error(`${target}: andere rechten\n${rights}`);
  console.log(`✓ ${target}: app gezond met de beperkte rol en de rechten uit het contract`);
}

function prepareProxy() {
  const names = targets.map((target) => 'DNS:' + hosts[target]).join();
  execFileSync(
    'openssl',
    [
      ...['req', '-x509', '-newkey', 'rsa:2048', '-nodes', '-days', '2', '-subj', '/CN=proxy'],
      ...['-addext', 'subjectAltName=' + names],
      ...['-keyout', join(directory, 'key.pem'), '-out', join(directory, 'cert.pem')],
    ],
    { stdio: 'ignore' },
  );
  const hash = execFileSync('openssl', ['passwd', '-apr1', '-stdin'], {
    input: password,
    encoding: 'utf8',
  });
  for (const target of targets)
    writeFileSync(join(directory, `image-creator-${target}.htpasswd`), 'beheer:' + hash);
  writeFileSync(
    join(directory, 'dynamic.yml'),
    'tls: {certificates: [{certFile: /traefik/cert.pem, keyFile: /traefik/key.pem}]}\n',
  );
}

async function startProxy() {
  const name = id + '-traefik';
  undo.unshift(['rm', '-f', name]);
  await docker([
    ...['create', '--name', name, '--network', id],
    ...['-v', '/var/run/docker.sock:/var/run/docker.sock:ro', '-v', directory + ':/traefik:ro'],
    'traefik:v3.6.17',
    ...['--entrypoints.http.address=:80', '--entrypoints.https.address=:443'],
    ...['--providers.file.filename=/traefik/dynamic.yml', '--providers.docker=true'],
    '--providers.docker.exposedbydefault=false',
    // Leave every other container on this machine alone.
    `--providers.docker.constraints=LabelRegex(\`com.docker.compose.project\`, \`^${id}-\`)`,
    // The router names this resolver; without a reachable CA it asks nobody.
    '--certificatesresolvers.letsencrypt.acme.caserver=https://127.0.0.1:1/directory',
    '--certificatesresolvers.letsencrypt.acme.httpchallenge.entrypoint=http',
    '--certificatesresolvers.letsencrypt.acme.storage=/tmp/acme.json',
  ]);
  for (const target of targets) await docker(['network', 'connect', networks[target], name]);
  await docker(['start', name]);
  await new Promise((resolve) => setTimeout(resolve, 3000));
  return docker(['inspect', '-f', `{{(index .NetworkSettings.Networks "${id}").IPAddress}}`, name]);
}

async function check(target: Target, ip: string, what: string) {
  const output = await docker(
    [
      ...['run', '--rm', '--network', id, '-e', 'PROXY_ACCESS', '-v', root + ':/app:ro'],
      ...['-v', join(directory, 'cert.pem') + ':/cert.pem:ro', '-w', '/app'],
      ...['-e', 'NODE_EXTRA_CA_CERTS=/cert.pem', 'node:22-alpine'],
      ...['node', 'e2e/proxy/run.ts', 'client', target, ip, what],
    ],
    { PROXY_ACCESS: 'beheer:' + password },
  );
  console.log(
    what === 'probe'
      ? `✓ ${target}: de probe slaagt drie keer achter elkaar, tijdens het raden vanaf een ander adres`
      : `✓ ${target}: rem na ${/RESULT (\d+)/.exec(output)![1]} foute pogingen, ook na een pauze; na een minuut stilte slaagt de probe weer`,
  );
}

async function stop() {
  for (const target of targets)
    await stack(target)
      .compose('down', '-v', '--rmi', 'local')
      .catch((error: Error) => console.error(error.message));
  for (const args of undo) await docker(args).catch(() => {});
  rmSync(directory, { recursive: true, force: true });
}

/** Waits for everything, also after a failure, so nothing still runs while stopping. */
async function all(work: Promise<void>[]) {
  const failed = (await Promise.allSettled(work)).filter(({ status }) => status === 'rejected');
  if (failed.length)
    throw new Error(failed.map((x) => String((x as PromiseRejectedResult).reason)).join('\n'));
}

process.once('SIGINT', () => {}); // the running command stops and the cleanup follows
try {
  prepareProxy();
  await network(id);
  await network(networks.production);
  await network(networks.staging);
  // The second build only takes the layers of the first.
  for (const target of targets) await stack(target).compose('build', 'app');
  await all(targets.map(start));
  const ip = await startProxy();
  await all(targets.flatMap((target) => [check(target, ip, 'probe'), check(target, ip, 'brake')]));
} catch (error) {
  console.error('✗ ' + (error as Error).message);
  process.exitCode = 1;
} finally {
  await stop();
}
