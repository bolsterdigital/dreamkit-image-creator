import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { probe, type Answer } from '../scripts/staging.ts';

const sha = 'a'.repeat(40);
const denied = { status: 401, challenge: 'Basic realm="staging"' };
const ips = ['192.0.2.1', '2001:db8::1'];
const signIn = (changes = {}, address = 'https://auth.dreamkit.eu/oauth/v2/authorize') => ({
  status: 303,
  location: `${address}?${new URLSearchParams({
    client_id: '404122828779028483',
    redirect_uri: 'https://beeldmaker-staging.dreamkit.eu/auth/callback',
    ...changes,
  })}`,
});
const app: Record<string, Answer> = {
  '/health': { status: 200, body: JSON.stringify({ ok: true, version: sha }) },
  '/': { status: 200 },
  '/auth/callback': { status: 400 },
  '/projects/pilot-atelier': signIn(),
  '/projects/pilot-collectie': signIn(),
  '/projects/dreamkit': signIn(),
  '/projects/dreamkit/huisstijl': signIn(),
};

test('alle adressen en routes zijn afgeschermd voor de deelnemersproef', async () => {
  const calls: string[] = [];
  const all = ips.flatMap((ip) => Object.keys(app).map((path) => ip + path));
  await probe(
    ips,
    sha,
    () => {
      assert.deepEqual(calls, all);
      return 'test:test';
    },
    async (ip, path, auth) => {
      calls.push(ip + path);
      return auth ? app[path]! : denied;
    },
  );
  assert.deepEqual(calls.slice(all.length), all);
});

test('lege DNS, TLS-fout, redirect of verkeerde challenge stoppen voor toegang', async () => {
  for (const result of [
    null,
    { status: 302 },
    { status: 401 },
    { status: 200 },
    { status: 401, challenge: 'Bearer' },
  ]) {
    await assert.rejects(
      probe(
        ips,
        sha,
        () => assert.fail(),
        async (ip, path) => {
          if (ip !== ips[1] || !path.endsWith('collectie')) return denied;
          if (!result) throw new Error('TLS');
          return result;
        },
      ),
      /TLS|Basic-weigering/,
    );
  }
  await assert.rejects(
    probe([], sha, () => assert.fail()),
    /DNS/,
  );
});

test('een andere versie, client of generieke pagina bewijst de app niet', async () => {
  for (const [path, answer] of [
    ['/health', { status: 200, body: JSON.stringify({ ok: true, version: 'b'.repeat(40) }) }],
    ['/health', { status: 200, body: 'OK' }],
    ['/', { status: 503 }],
    ['/auth/callback', { status: 503 }],
    ['/projects/pilot-atelier', { status: 503 }],
    ['/projects/pilot-atelier', { status: 303, location: '/' }],
    ['/projects/dreamkit', { status: 200 }],
    ['/projects/dreamkit/huisstijl', signIn({ client_id: '1' })],
    ['/projects/pilot-collectie', signIn({ client_id: '1' })],
    ['/projects/pilot-collectie', signIn({ redirect_uri: 'https://elders.example/' })],
    ['/projects/pilot-collectie', signIn({}, 'https://elders.example/oauth/v2/authorize')],
  ] as const) {
    await assert.rejects(
      probe(
        ips,
        sha,
        () => 'test:test',
        async (_, route, auth) => (!auth ? denied : route === path ? answer : app[route]!),
      ),
      /App niet bevestigd/,
      JSON.stringify(answer),
    );
  }
});

test('Compose-labels staan als lijst zodat Coolify er eigen labels aan kan toevoegen', () => {
  const compose = readFileSync(new URL('../deploy/staging/compose.yaml', import.meta.url), 'utf8');
  const block = compose.match(/^ {4}labels:\n((?: {6}.*\n)+)/m)?.[1] ?? '';
  const labels = block
    .trimEnd()
    .split('\n')
    .filter((line) => !/^ {6}# /.test(line));
  assert.equal(labels.length, 17);
  for (const label of labels) assert.match(label, /^ {6}- '[^=']+=[^']+'$/);
  assert.match(compose, /^ {6}IMAGE_CREATOR_OIDC_CLIENT_SECRET:$/m);
});
