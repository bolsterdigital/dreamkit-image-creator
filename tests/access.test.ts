import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { beforeEach, test, type TestContext } from 'node:test';
import { setFlagsFromString } from 'node:v8';
import { runInNewContext } from 'node:vm';
import { projectAccess, requireBrandAdmin, requireProject } from '../src/lib/server/access.ts';
import { createSessions, readSettings, type Cookies } from '../src/lib/server/session.ts';
import {
  clientId,
  clientSecret,
  createIssuer,
  grant,
  managerGrant,
  projects,
  registry,
  zitadelProjectId,
} from './support/issuer.ts';

const issuer = 'https://issuer.localhost';
const origin = 'https://beeldmaker.localhost';
const settings = { issuer, origin, clientId, clientSecret };
const id = createIssuer(issuer, origin);
// What a route gets: the project, and whether the user may manage its brand.
const atelier = { ...projects.get('pilot-atelier')!, brandAdmin: false };
const collection = { ...projects.get('pilot-collectie')!, brandAdmin: false };
const loginCookie = '__Host-image-creator-login-';

beforeEach((t) => {
  id.reset();
  (t as TestContext).mock.method(globalThis, 'fetch', (input: string | URL, init?: RequestInit) =>
    id.handle(new Request(input, init)),
  );
  (t as TestContext).mock.method(console, 'warn', () => {});
});

setFlagsFromString('--expose-gc');
const collectGarbage = runInNewContext('gc') as () => void;

function heapUsed() {
  collectGarbage();
  return process.memoryUsage().heapUsed;
}

function browser() {
  const jar = new Map<string, { value: string; options: object }>();
  const cookies: Cookies = {
    get: (name) => jar.get(name)?.value,
    getAll: () => [...jar].map(([name, { value }]) => ({ name, value })),
    set: (name, value, options) => void jar.set(name, { value, options }),
    delete: (name) => void jar.delete(name),
  };
  return { jar, cookies };
}

async function signedIn(sub: string) {
  const sessions = createSessions(settings, zitadelProjectId);
  const { cookies, jar } = browser();
  const address = await sessions.signIn(cookies, '/projects/pilot-atelier');
  const callback = new URL(id.authorize(address, sub));
  const destination = await sessions.callback(cookies, callback.search);
  return { sessions, cookies, jar, callback, destination, session: sessions.current(cookies)! };
}

test('sign-in asks for a code with S256, state, nonce and the agreed scope', async () => {
  const { cookies, jar } = browser();
  const url = new URL(
    await createSessions(settings, zitadelProjectId).signIn(cookies, '/projects/pilot-atelier'),
  );
  assert.equal(url.origin, issuer);
  const query = Object.fromEntries(url.searchParams);
  assert.equal(query.response_type, 'code');
  assert.equal(query.client_id, clientId);
  assert.equal(query.redirect_uri, origin + '/auth/callback');
  assert.equal(query.code_challenge_method, 'S256');
  assert.equal(query.scope, 'openid profile urn:zitadel:iam:org:project:id:zitadel:aud');
  assert.ok(query.state && query.nonce && query.code_challenge);
  assert.doesNotMatch(url.href, /pilot-atelier/);
  assert.deepEqual([...jar.keys()], [loginCookie + query.state]);
  assert.deepEqual(jar.get(loginCookie + query.state)?.options, {
    path: '/',
    httpOnly: true,
    secure: true,
    sameSite: 'lax',
    maxAge: 600,
  });
});

test('the browser gets an opaque cookie, and a callback works once in its own browser', async () => {
  const { sessions, cookies, jar, callback, destination, session } = await signedIn('a');
  assert.equal(destination, '/projects/pilot-atelier');
  assert.equal(session.sub, 'a');
  // The name for a published revision; never the login name, which can be an address.
  assert.equal(session.name, 'Account a');
  const cookie = jar.get('__Host-image-creator-session')!;
  assert.deepEqual(cookie.options, {
    path: '/',
    httpOnly: true,
    secure: true,
    sameSite: 'lax',
    maxAge: 3600,
  });
  for (const secret of [session.accessToken, session.idToken])
    assert.equal(JSON.stringify([...jar]).includes(secret), false);
  await assert.rejects(sessions.callback(cookies, callback.search), /unknown or expired/);

  const other = browser();
  const address = await sessions.signIn(cookies, '/projects/pilot-atelier');
  const { search } = new URL(id.authorize(address, 'a'));
  await assert.rejects(sessions.callback(other.cookies, search), /unknown or expired/);
  // The refused browser did not use up the attempt.
  assert.equal(await sessions.callback(cookies, search), '/projects/pilot-atelier');
  assert.notEqual(jar.get('__Host-image-creator-session')!.value, cookie.value);
});

test('two tabs can sign in next to each other, each to its own project', async () => {
  const sessions = createSessions(settings, zitadelProjectId);
  const { cookies } = browser();
  const first = await sessions.signIn(cookies, '/projects/pilot-atelier');
  const second = await sessions.signIn(cookies, '/projects/pilot-collectie');
  const finish = (address: string) =>
    sessions.callback(cookies, new URL(id.authorize(address, 'a')).search);
  assert.equal(await finish(first), '/projects/pilot-atelier');
  assert.equal(await finish(second), '/projects/pilot-collectie');
});

test('more than 10,000 anonymous attempts leave a running sign-in and the memory alone', async () => {
  const sessions = createSessions(settings, zitadelProjectId);
  const { cookies } = browser();
  const address = await sessions.signIn(cookies, '/projects/pilot-atelier');
  const before = heapUsed();
  for (let attempt = 0; attempt <= 10_000; attempt++)
    await sessions.signIn(browser().cookies, '/projects/' + randomBytes(4000).toString('hex'));
  const kept = heapUsed() - before;
  const { search } = new URL(id.authorize(address, 'a'));
  assert.equal(await sessions.callback(cookies, search), '/projects/pilot-atelier');
  // Keeping these destinations would take 80 MB.
  assert.ok(kept < 10_000_000, `${kept} bytes kept`);
});

test('a login cookie hides its content and only works unchanged, for its own state', async () => {
  const sessions = createSessions(settings, zitadelProjectId);
  const { cookies, jar } = browser();
  const start = async () => {
    const address = await sessions.signIn(cookies, '/projects/pilot-atelier');
    const { search, searchParams } = new URL(id.authorize(address, 'a'));
    const nonce = new URL(address).searchParams.get('nonce')!;
    const name = loginCookie + searchParams.get('state');
    return { name, nonce, search, cookie: jar.get(name)! };
  };
  const { name, nonce, search, cookie } = await start();
  const bytes = Buffer.from(cookie.value, 'base64url');
  for (const secret of [nonce, 'pilot-atelier', 'verifier'])
    assert.equal(bytes.includes(secret), false, secret);

  const changed = Array.from(bytes, (_, index) => {
    const copy = Buffer.from(bytes);
    copy[index]! ^= 1;
    return copy.toString('base64url');
  });
  const short = [0, 12, 16, 28, bytes.length - 1].map((length) =>
    bytes.subarray(0, length).toString('base64url'),
  );
  const other = await start();
  for (const value of [...changed, ...short, other.cookie.value, '{}', 'é']) {
    jar.set(name, { ...cookie, value });
    await assert.rejects(sessions.callback(cookies, search), /unknown or expired/, value);
  }
  jar.set(name, cookie);
  // Another process has another key.
  await assert.rejects(
    createSessions(settings, zitadelProjectId).callback(cookies, search),
    /unknown or expired/,
  );
  assert.equal(await sessions.callback(cookies, search), '/projects/pilot-atelier');
  assert.equal(jar.has(name), false);

  // Someone who puts a used cookie back still needs a code that was not used.
  jar.delete('__Host-image-creator-session');
  jar.set(name, cookie);
  await assert.rejects(sessions.callback(cookies, search));
  assert.equal(jar.has('__Host-image-creator-session'), false);
});

test('one browser keeps its ten latest logins, in small cookies', async () => {
  const sessions = createSessions(settings, zitadelProjectId);
  const { cookies, jar } = browser();
  jar.set('other', { value: 'stays', options: {} });
  const addresses = [];
  for (let attempt = 0; attempt < 12; attempt++)
    addresses.push(await sessions.signIn(cookies, '/projects/' + 'x'.repeat(64)));
  const states = addresses.map((address) => new URL(address).searchParams.get('state'));
  assert.deepEqual(
    [...jar.keys()],
    ['other', ...states.slice(-10).map((state) => loginCookie + state)],
  );
  const header = [...jar].map(([name, { value }]) => `${name}=${value}`).join('; ');
  assert.ok(header.length < 5000, `${header.length} bytes`);
});

test('a sign-in returns to a project address or to the start page', async () => {
  for (const [asked, expected] of [
    ['/projects/pilot-collectie', '/projects/pilot-collectie'],
    // The project page refuses this one, as it does a project without access.
    ['/projects/onbekend', '/projects/onbekend'],
    ['/projects/' + 'x'.repeat(65), '/'],
    ['/projects/__proto__', '/'],
    ['/projects/a%2F..%2F..', '/'],
    ['/projects/pilot-atelier?next=1', '/'],
    ['/projects/pilot-atelier\n', '/'],
    // The brand pages, so a manager returns where the session ran out.
    ['/projects/pilot-atelier/huisstijl', '/projects/pilot-atelier/huisstijl'],
    [
      '/projects/pilot-atelier/huisstijl/lettertypen',
      '/projects/pilot-atelier/huisstijl/lettertypen',
    ],
    [
      '/projects/pilot-atelier/huisstijl/pilot-atelier-campagne/publiceren',
      '/projects/pilot-atelier/huisstijl/pilot-atelier-campagne/publiceren',
    ],
    [
      '/projects/pilot-atelier/huisstijl/x/archiveren',
      '/projects/pilot-atelier/huisstijl/x/archiveren',
    ],
    ['/projects/pilot-atelier/huisstijl/x/anders', '/'],
    ['/projects/pilot-atelier/huisstijl/' + 'x'.repeat(81), '/'],
    ['/projects/pilot-atelier/huisstijl/x/publiceren?y=1', '/'],
    ['/projects/pilot-atelier/huisstijl/..%2F..', '/'],
    ['/projects/pilot-atelier/fonts/font-0123456789abcdef', '/'],
    ['//elders.example/projects/a', '/'],
    ['https://elders.example/projects/a', '/'],
  ] as const) {
    const sessions = createSessions(settings, zitadelProjectId);
    const { cookies } = browser();
    const { search } = new URL(id.authorize(await sessions.signIn(cookies, asked), 'a'));
    assert.equal(await sessions.callback(cookies, search), expected, asked);
  }
});

test('refuses tokens for another client, nonce, issuer or lifetime', async () => {
  const now = Math.floor(Date.now() / 1000);
  for (const claims of [
    { aud: ['another-client'] },
    { aud: [clientId, 'unknown-audience'] },
    { azp: 'another-client' },
    { azp: undefined },
    { aud: clientId, azp: 'another-client' },
    { nonce: 'other' },
    { iss: 'https://elsewhere.localhost' },
    { exp: now - 60 },
    { sub: 'b' },
  ]) {
    id.state.claims = claims;
    await assert.rejects(signedIn('a'), Error, JSON.stringify(claims));
  }
  id.state.claims = {};
  for (const answer of [{ id_token: undefined }, { expires_in: 0 }, { expires_in: undefined }]) {
    id.state.tokenAnswer = answer;
    await assert.rejects(signedIn('a'), Error, JSON.stringify(answer));
  }
});

test('a tampered signature is refused', async (t) => {
  const sessions = createSessions(settings, zitadelProjectId);
  const { cookies, jar } = browser();
  const { search } = new URL(id.authorize(await sessions.signIn(cookies, '/'), 'a'));
  t.mock.method(globalThis, 'fetch', async (input: string | URL, init?: RequestInit) => {
    const response = await id.handle(new Request(input, init));
    if (!String(input).endsWith('/token')) return response;
    const body = await response.json();
    const [head, claims, signature] = body.id_token.split('.');
    const bytes = Buffer.from(signature, 'base64url');
    bytes[0]! ^= 1;
    return Response.json({
      ...body,
      id_token: [head, claims, bytes.toString('base64url')].join('.'),
    });
  });
  await assert.rejects(sessions.callback(cookies, search));
  assert.equal(jar.has('__Host-image-creator-session'), false);
});

test('a refusal by Dreamkit ID is told apart from a failed sign-in', async () => {
  const sessions = createSessions(settings, zitadelProjectId);
  const { cookies } = browser();
  for (const [code, denied] of [
    ['access_denied', true],
    ['server_error', undefined],
  ] as const) {
    const address = new URL(await sessions.signIn(cookies, '/projects/pilot-atelier'));
    const search =
      '?' + new URLSearchParams({ error: code, state: address.searchParams.get('state')! });
    await assert.rejects(sessions.callback(cookies, search), (error: { denied?: boolean }) => {
      assert.equal(error.denied, denied);
      return true;
    });
  }
});

test('login and session expire', async (t) => {
  const { sessions, cookies } = await signedIn('a');
  const address = await sessions.signIn(cookies, '/projects/pilot-atelier');
  const start = Date.now();
  const clock = t.mock.method(Date, 'now', () => start + 601_000);
  await assert.rejects(
    sessions.callback(cookies, new URL(id.authorize(address, 'a')).search),
    /unknown or expired/,
  );
  assert.ok(sessions.current(cookies));
  clock.mock.mockImplementation(() => start + 3_601_000);
  assert.equal(sessions.current(cookies), undefined);
});

test('signing out ends the session here first, also when Dreamkit ID is down', async () => {
  const { sessions, cookies, session } = await signedIn('a');
  const url = new URL(await sessions.signOut(cookies));
  assert.equal(url.origin + url.pathname, issuer + '/oidc/v1/end_session');
  assert.equal(url.searchParams.get('id_token_hint'), session.idToken);
  assert.equal(url.searchParams.get('post_logout_redirect_uri'), origin + '/');
  assert.equal(sessions.current(cookies), undefined);
  assert.equal(await sessions.signOut(cookies), '/');
});

test('A opens only A, B opens only B, and C opens nothing', async () => {
  for (const [sub, expected] of [
    ['a', [atelier, 'denied']],
    ['b', ['denied', collection]],
    ['c', ['denied', 'denied']],
  ] as const) {
    const { session } = await signedIn(sub);
    const answers = ['pilot-atelier', 'pilot-collectie'].map((key) =>
      projectAccess(issuer, session, key, registry),
    );
    assert.deepEqual(await Promise.all(answers), expected, sub);
    for (const key of ['onbekend', '__proto__', '', 'PILOT-ATELIER'])
      assert.equal(await projectAccess(issuer, session, key, registry), 'denied');
  }
});

test('Dreamkit and the pilots have separate editors and brand managers', async () => {
  const { session } = await signedIn('a');
  const read = (key = 'dreamkit') => projectAccess(issuer, session, key, registry);
  const dreamkit = projects.get('dreamkit')!;
  for (const pilot of [atelier, collection]) {
    id.state.grants.a = [managerGrant('a', pilot.key)];
    assert.equal(await read(), 'denied');
    id.state.grants.a = [managerGrant('a', 'dreamkit', { orgId: pilot.orgId })];
    assert.equal(await read(), 'denied');
  }
  id.state.grants.a = [managerGrant('a', 'dreamkit')];
  for (const pilot of [atelier, collection]) assert.equal(await read(pilot.key), 'denied');
  assert.deepEqual(await read(), { ...dreamkit, brandAdmin: true });
  id.state.grants.a = [grant('a', 'dreamkit')];
  assert.deepEqual(await read(), { ...dreamkit, brandAdmin: false });
  id.state.grants.a = [grant('a', 'dreamkit', { roleKeys: [dreamkit.brandRole] })];
  assert.equal(await read(), 'denied');
});

test('organisation, project, role and active state must come from one grant', async () => {
  const { session } = await signedIn('a');
  const read = () => projectAccess(issuer, session, 'pilot-atelier', registry);
  const otherOrg = { orgId: collection!.orgId };
  for (const grants of [
    [grant('a', 'pilot-atelier', otherOrg)],
    [grant('a', 'pilot-atelier', { projectId: '1' })],
    [grant('a', 'pilot-atelier', { roleKeys: ['image-creator:pilot-collectie'] })],
    [grant('a', 'pilot-atelier', { roleKeys: ['image-creator:pilot-atelier-2', 'image-creator'] })],
    [grant('a', 'pilot-atelier', { roleKeys: undefined })],
    [grant('a', 'pilot-atelier', { state: 'USER_GRANT_STATE_INACTIVE' })],
    [grant('a', 'pilot-atelier', { state: undefined })],
    [
      grant('a', 'pilot-atelier', { roleKeys: ['other'] }),
      grant('a', 'pilot-atelier', otherOrg),
      grant('a', 'pilot-atelier', { projectId: '1' }),
    ],
  ]) {
    id.state.grants.a = grants;
    assert.equal(await read(), 'denied', JSON.stringify(grants));
  }
  // Rights elsewhere on the platform do not get in the way.
  id.state.grants.a = [
    grant('a', 'pilot-atelier', { projectId: '1' }),
    grant('a', 'pilot-atelier'),
  ];
  assert.deepEqual(await read(), atelier);
});

test('managing a brand needs the editor role and the brand role in one active grant', async () => {
  const { session } = await signedIn('a');
  const { role, brandRole } = projects.get('pilot-atelier')!;
  const elsewhere = projects.get('pilot-collectie')!;
  const read = async () => {
    const access = await projectAccess(issuer, session, 'pilot-atelier', registry);
    return typeof access === 'object' ? access.brandAdmin : access;
  };
  for (const [grants, expected] of [
    [[grant('a', 'pilot-atelier')], false],
    [[managerGrant('a', 'pilot-atelier')], true],
    // The brand role alone gives nothing, not even the editor.
    [[grant('a', 'pilot-atelier', { roleKeys: [brandRole] })], 'denied'],
    [[grant('a', 'pilot-atelier', { roleKeys: [role, elsewhere.brandRole] })], false],
    // Both roles, but in a grant of another organisation.
    [[managerGrant('a', 'pilot-atelier', { orgId: elsewhere.orgId })], 'denied'],
    [[managerGrant('a', 'pilot-atelier', { state: 'USER_GRANT_STATE_INACTIVE' })], 'denied'],
    // The brand role from another ZITADEL project does not add up with the editor role here.
    [
      [
        grant('a', 'pilot-atelier'),
        grant('a', 'pilot-atelier', { projectId: '1', roleKeys: [brandRole] }),
      ],
      false,
    ],
  ] as const) {
    id.state.grants.a = [...grants];
    assert.equal(await read(), expected, JSON.stringify(grants));
  }
  // A project without a brand role in the registry has no manager.
  const { brandRole: _, ...editorOnly } = projects.get('pilot-atelier')!;
  id.state.grants.a = [managerGrant('a', 'pilot-atelier')];
  const without = { ...registry, projects: new Map([['pilot-atelier', editorOnly]]) };
  assert.deepEqual(await projectAccess(issuer, session, 'pilot-atelier', without), {
    ...editorOnly,
    brandAdmin: false,
  });
});

test('a withdrawn grant closes the same session on the next request', async () => {
  const { session } = await signedIn('a');
  const read = () => projectAccess(issuer, session, 'pilot-atelier', registry);
  assert.deepEqual(await read(), atelier);
  id.state.grants.a = [];
  assert.equal(await read(), 'denied');
  id.tokens.clear();
  assert.equal(await read(), 'signed-out');
});

test('an outage or an incomplete answer is unavailable, never access', async () => {
  const { session } = await signedIn('a');
  const read = () => projectAccess(issuer, session, 'pilot-atelier', registry);
  const row = grant('a', 'pilot-atelier');
  const answer = (totalResult: string | undefined, result: object[]) => () =>
    Response.json({ details: { totalResult }, result });
  for (const lookup of [
    () => new Response(null, { status: 500 }),
    () => new Response(null, { status: 403 }),
    () => new Response('<html>'),
    () => Response.json({}),
    () => Response.json({ result: [row] }),
    answer('2', [row]),
    answer(undefined, [row]),
    answer('2', [row, row]),
    answer('2', [row, grant('a', 'pilot-atelier')]),
    answer('1', [grant('b', 'pilot-atelier')]),
    answer('1', [{ ...row, orgId: undefined }]),
  ]) {
    id.state.lookup = lookup;
    assert.equal(await read(), 'unavailable', await lookup().text());
  }
  id.state.lookup = undefined;
  id.state.offline = true;
  assert.equal(await read(), 'unavailable');
  id.state.offline = false;
  assert.deepEqual(await read(), atelier);
});

test('a route only gets the project itself', () => {
  assert.equal(requireProject({ access: atelier }), atelier);
  assert.throws(() => requireProject({ access: 'signed-out', signIn: issuer }), {
    status: 303,
    location: issuer,
  });
  for (const [access, status] of [
    [undefined, 403],
    ['denied', 403],
    ['signed-out', 401],
    ['unavailable', 503],
  ] as const)
    assert.throws(
      () => requireProject({ access }),
      (error: { status?: number }) => error.status === status,
    );
});

test('the brand management only opens for a manager, with a refusal of its own', () => {
  const manager = { ...atelier, brandAdmin: true };
  assert.equal(requireBrandAdmin({ access: manager }), manager);
  assert.throws(
    () => requireBrandAdmin({ access: atelier }),
    (error: { status?: number; body?: { reason?: string } }) =>
      error.status === 403 && error.body?.reason === 'brand',
  );
  for (const [access, status] of [
    ['denied', 403],
    ['signed-out', 401],
    ['unavailable', 503],
  ] as const)
    assert.throws(
      () => requireBrandAdmin({ access }),
      (error: { status?: number; body?: { reason?: string } }) =>
        error.status === status && error.body?.reason === undefined,
    );
});

test('logs name a reason without tokens, codes or secrets', async (t) => {
  const lines: string[] = [];
  t.mock.method(console, 'warn', (...parts: unknown[]) => void lines.push(parts.join(' ')));
  const { session, sessions, cookies } = await signedIn('a');
  id.state.lookup = () => Response.json({ token: session.accessToken }, { status: 502 });
  await projectAccess(issuer, session, 'pilot-atelier', registry);
  id.state.offline = true;
  await projectAccess(issuer, session, 'pilot-atelier', registry);
  await sessions.signOut(cookies);
  assert.deepEqual(lines, [
    '[auth] grant lookup failed: HTTP 502',
    '[auth] grant lookup failed: TypeError',
  ]);
});

test('settings are complete or absent', () => {
  const env = {
    ORIGIN: origin,
    IMAGE_CREATOR_OIDC_ISSUER: issuer,
    IMAGE_CREATOR_OIDC_CLIENT_ID: clientId,
    IMAGE_CREATOR_OIDC_CLIENT_SECRET: clientSecret,
  };
  assert.deepEqual(readSettings(env), settings);
  for (const name of Object.keys(env))
    assert.equal(readSettings({ ...env, [name]: '' }), undefined);
});
