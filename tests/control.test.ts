// The control socket of e2e/staging/control.ts against a stand-in for the
// account command of Auth, on a real socket pair as PROEF_CONTROL_FD.
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import type { Duplex } from 'node:stream';

const control = new URL('../e2e/staging/control.ts', import.meta.url).pathname;

/** Runs the calls in a child with fd 3 as the socket; answers each request in turn. */
async function run(calls: string, answers: object[]) {
  const child = spawn(
    process.execPath,
    [
      '--input-type=module',
      '-e',
      `const c = await import(${JSON.stringify(control)});
       const out = [];
       ${calls}
       c.closeControl();
       console.log(JSON.stringify(out));`,
    ],
    {
      stdio: ['ignore', 'pipe', 'inherit', 'pipe'],
      env: { ...process.env, PROEF_CONTROL_FD: '3' },
    },
  );
  const socket = child.stdio[3] as Duplex;
  const requests: string[] = [];
  socket.setEncoding('utf8');
  socket.on('data', (chunk: string) => {
    for (const line of chunk.split('\n').filter(Boolean)) {
      requests.push(line);
      const answer = answers.shift() ?? { ok: false, error: 'geen antwoord meer' };
      socket.write(JSON.stringify(answer) + '\n');
    }
  });
  let output = '';
  child.stdout!.on('data', (chunk) => (output += chunk));
  await new Promise((resolve) => child.on('close', resolve));
  return { requests, out: JSON.parse(output) as unknown[] };
}

const attempt = `try { out.push(await c.revokeA()); } catch (e) { out.push('fout: ' + e.message); }`;

test('een geweigerde intrekking wordt bij de volgende stap opnieuw gevraagd', async () => {
  const { requests, out } = await run(
    `${attempt} out.push(await c.revokedA() ?? null); ${attempt} ${attempt} out.push(await c.revokedA());`,
    [
      { ok: false, error: 'toekenning niet gevonden' },
      { ok: true, revoked: 'a', utc: '2026-12-17T10:00:00.000Z' },
    ],
  );
  assert.deepEqual(requests, ['revoke a', 'revoke a']);
  assert.deepEqual(out, [
    'fout: intrekken geweigerd: toekenning niet gevonden',
    null,
    '2026-12-17T10:00:00.000Z',
    '2026-12-17T10:00:00.000Z',
    '2026-12-17T10:00:00.000Z',
  ]);
});

test('een geslaagde intrekking wordt niet nog eens gevraagd', async () => {
  const { requests, out } = await run(`${attempt} ${attempt}`, [
    { ok: true, revoked: 'a', utc: '2026-12-17T10:00:00.000Z' },
  ]);
  assert.deepEqual(requests, ['revoke a']);
  assert.deepEqual(out, ['2026-12-17T10:00:00.000Z', '2026-12-17T10:00:00.000Z']);
});

test('een antwoord zonder tijd is een fout, en de volgende poging vraagt opnieuw', async () => {
  const { requests, out } = await run(`${attempt} ${attempt}`, [
    { ok: true },
    { ok: true, revoked: 'a', utc: '2026-12-17T10:00:01.000Z' },
  ]);
  assert.equal(requests.length, 2);
  assert.deepEqual(out, ['fout: intrekken geweigerd: zonder reden', '2026-12-17T10:00:01.000Z']);
});

test('de productieproef leest de grants terug en trekt beide rollen apart in', async () => {
  const { requests, out } = await run(
    `out.push((await c.ask('readbacks')).readbacks);
     out.push((await c.ask('revoke-brand a')).utc);
     ${attempt}
     await c.ask('revoke-brand a').catch((e) => out.push(e.message));`,
    [
      { ok: true, readbacks: { 'c-none': { result: [] } } },
      { ok: true, revoked: 'a', utc: '2026-12-17T10:00:00.000Z' },
      { ok: true, revoked: 'a', utc: '2026-12-17T10:00:01.000Z' },
      { ok: false, error: 'verkeerde volgorde' },
    ],
  );
  assert.deepEqual(requests, ['readbacks', 'revoke-brand a', 'revoke a', 'revoke-brand a']);
  assert.deepEqual(out, [
    { 'c-none': { result: [] } },
    '2026-12-17T10:00:00.000Z',
    '2026-12-17T10:00:01.000Z',
    'intrekken geweigerd: verkeerde volgorde',
  ]);
});
