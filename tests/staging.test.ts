import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { probe } from '../scripts/staging.ts';

const denied = { status: 401, challenge: 'Basic realm="staging"' };
const ips = ['192.0.2.1', '2001:db8::1'];
test('alle adressen en routes zijn afgeschermd voor de deelnemersproef', async () => {
  const calls: string[] = [];
  await probe(
    ips,
    () => {
      assert.deepEqual(
        calls,
        ips.flatMap((ip) =>
          ['/', '/auth/callback', '/projects/pilot-atelier', '/projects/pilot-collectie'].map(
            (path) => ip + path,
          ),
        ),
      );
      return 'test:test';
    },
    async (ip, path, auth) => {
      calls.push(ip + path);
      return auth ? { status: path === '/' ? 200 : 400, marker: 'preflight-v1' } : denied;
    },
  );
  assert.deepEqual(
    calls.slice(8),
    ips.flatMap((ip) => [ip + '/', ip + '/auth/callback']),
  );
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
    probe([], () => assert.fail()),
    /DNS/,
  );
});

test('generieke foutpagina of redirect bewijst geen listener', async () => {
  for (const response of [{ status: 400 }, { status: 302, marker: 'preflight-v1' }]) {
    await assert.rejects(
      probe(
        ips,
        () => 'test:test',
        async (_, path, auth) =>
          !auth ? denied : path === '/' ? { status: 200, marker: 'preflight-v1' } : response,
      ),
      /Listener/,
    );
  }
});

test('Compose-labels staan als lijst zodat Coolify er eigen labels aan kan toevoegen', () => {
  const compose = readFileSync(new URL('../deploy/staging/compose.yaml', import.meta.url), 'utf8');
  const block = compose.match(/^ {4}labels:\n((?: {6}.*\n)+)/m)?.[1] ?? '';
  const labels = block.trimEnd().split('\n');
  assert.equal(labels.length, 14);
  for (const label of labels) assert.match(label, /^ {6}- '[^=']+=[^']+'$/);
});
