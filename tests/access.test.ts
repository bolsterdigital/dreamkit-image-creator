import assert from 'node:assert/strict';
import { beforeEach, test, type TestContext } from 'node:test';
import { projectAccess, requireProject } from '../src/lib/server/access.ts';
import { projects } from '../src/lib/server/projects.ts';
import { createSessions, readSettings, type Cookies } from '../src/lib/server/session.ts';
import { clientId, clientSecret, createIssuer, grant } from './support/issuer.ts';

const issuer = 'https://issuer.localhost';
const origin = 'https://beeldmaker.localhost';
const settings = { issuer, origin, clientId, clientSecret };
const id = createIssuer(issuer, origin);
const atelier = projects.get('pilot-atelier');
const collection = projects.get('pilot-collectie');

beforeEach((t) => {
  id.reset();
  (t as TestContext).mock.method(globalThis, 'fetch', (input: string | URL, init?: RequestInit) =>
    id.handle(new Request(input, init)),
  );
  (t as TestContext).mock.method(console, 'warn', () => {});
});

function browser() {
  const jar = new Map<string, { value: string; options: object }>();
  const cookies: Cookies = {
    get: (name) => jar.get(name)?.value,
    set: (name, value, options) => void jar.set(name, { value, options }),
    delete: (name) => void jar.delete(name),
  };
  return { jar, cookies };
}

async function signedIn(sub: string) {
  const sessions = createSessions(settings);
  const { cookies, jar } = browser();
  const address = await sessions.signIn(cookies, '/projects/pilot-atelier');
  const callback = new URL(id.authorize(address, sub));
  const destination = await sessions.callback(cookies, callback.search);
  return { sessions, cookies, jar, callback, destination, session: sessions.current(cookies)! };
}

test('sign-in asks for a code with S256, state, nonce and the agreed scope', async () => {
  const { cookies, jar } = browser();
  const url = new URL(await createSessions(settings).signIn(cookies, '/projects/pilot-atelier'));
  assert.equal(url.origin, issuer);
  const query = Object.fromEntries(url.searchParams);
  assert.equal(query.response_type, 'code');
  assert.equal(query.client_id, clientId);
  assert.equal(query.redirect_uri, origin + '/auth/callback');
  assert.equal(query.code_challenge_method, 'S256');
  assert.equal(query.scope, 'openid urn:zitadel:iam:org:project:id:zitadel:aud');
  assert.ok(query.state && query.nonce && query.code_challenge);
  assert.doesNotMatch(url.href, /pilot-atelier/);
  assert.deepEqual(jar.get('__Host-image-creator-login')?.options, {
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
  const sessions = createSessions(settings);
  const { cookies } = browser();
  const first = await sessions.signIn(cookies, '/projects/pilot-atelier');
  const second = await sessions.signIn(cookies, '/projects/pilot-collectie');
  const finish = (address: string) =>
    sessions.callback(cookies, new URL(id.authorize(address, 'a')).search);
  assert.equal(await finish(first), '/projects/pilot-atelier');
  assert.equal(await finish(second), '/projects/pilot-collectie');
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
  const sessions = createSessions(settings);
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
  const sessions = createSessions(settings);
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
      projectAccess(issuer, session, key),
    );
    assert.deepEqual(await Promise.all(answers), expected, sub);
    for (const key of ['onbekend', '__proto__', '', 'PILOT-ATELIER'])
      assert.equal(await projectAccess(issuer, session, key), 'denied');
  }
});

test('organisation, project, role and active state must come from one grant', async () => {
  const { session } = await signedIn('a');
  const read = () => projectAccess(issuer, session, 'pilot-atelier');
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
  assert.equal(await read(), atelier);
});

test('a withdrawn grant closes the same session on the next request', async () => {
  const { session } = await signedIn('a');
  const read = () => projectAccess(issuer, session, 'pilot-atelier');
  assert.equal(await read(), atelier);
  id.state.grants.a = [];
  assert.equal(await read(), 'denied');
  id.tokens.clear();
  assert.equal(await read(), 'signed-out');
});

test('an outage or an incomplete answer is unavailable, never access', async () => {
  const { session } = await signedIn('a');
  const read = () => projectAccess(issuer, session, 'pilot-atelier');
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
  assert.equal(await read(), atelier);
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

test('logs name a reason without tokens, codes or secrets', async (t) => {
  const lines: string[] = [];
  t.mock.method(console, 'warn', (...parts: unknown[]) => void lines.push(parts.join(' ')));
  const { session, sessions, cookies } = await signedIn('a');
  id.state.lookup = () => Response.json({ token: session.accessToken }, { status: 502 });
  await projectAccess(issuer, session, 'pilot-atelier');
  id.state.offline = true;
  await projectAccess(issuer, session, 'pilot-atelier');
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
