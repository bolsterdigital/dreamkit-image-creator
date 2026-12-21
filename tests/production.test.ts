import assert from 'node:assert/strict';
import { test } from 'node:test';
import { probe, type Answer, type Route } from '../scripts/production.ts';

const sha = 'a'.repeat(40);
const ips = ['192.0.2.1', '2001:db8::1'];
const headers = { 'cache-control': 'private, no-store', 'x-robots-tag': 'noindex, nofollow' };
const basic: Answer = {
  status: 401,
  headers: { 'www-authenticate': 'Basic realm="Dreamkit productievoorproef"' },
  body: '',
};
const oidc = (changes = {}, issuer = 'https://auth.dreamkit.eu/oauth/v2/authorize'): Answer => ({
  status: 303,
  headers: {
    ...headers,
    location: `${issuer}?${new URLSearchParams({
      client_id: '404940932958388227',
      redirect_uri: 'https://beeldmaker.dreamkit.eu/auth/callback',
      response_type: 'code',
      code_challenge_method: 'S256',
      code_challenge: 'synthetic',
      state: 'synthetic-state',
      nonce: 'synthetic-nonce',
      scope: 'openid profile urn:zitadel:iam:org:project:id:zitadel:aud',
      ...changes,
    })}`,
  },
  body: '',
});
function app(route: Route): Answer {
  if (route.host || route.protocol === 'http') return { status: 404, headers: {}, body: '' };
  if (route.path === '/health')
    return { status: 200, headers, body: JSON.stringify({ ok: true, version: sha }) };
  if (route.path === '/') return { status: 200, headers, body: '' };
  if (route.path === '/auth/callback')
    return { status: 400, headers: { ...headers, 'referrer-policy': 'no-referrer' }, body: '' };
  if (route.path.endsWith('/__data.json')) {
    const denied = { type: 'error', error: { status: 401, message: 'Signed out' } };
    return {
      status: 200,
      headers,
      body: JSON.stringify({
        type: 'data',
        nodes: [
          { type: 'data', data: [{ signedIn: 1 }, false], uses: {} },
          denied,
          ...(route.path.includes('/huisstijl/') ? [null] : []),
          denied,
        ],
      }),
    };
  }
  if (route.method || route.accept) return { status: 401, headers, body: '' };
  return oidc();
}

test('protected checks all routes before reading access and never sends it to HTTP or foreign hosts', async () => {
  const checked = new Set<string>();
  const accepted = new Set<string>();
  await probe(
    ips,
    sha,
    'protected',
    () => {
      assert.equal(checked.size, 22);
      return 'synthetic:synthetic';
    },
    async (ip, route, auth) => {
      if (route.host || route.protocol) {
        assert.equal(auth, undefined);
        return app(route);
      }
      const key = `${ip} ${route.method ?? 'GET'} ${route.path} ${route.accept ?? ''}`;
      if (!auth) {
        checked.add(key);
        return basic;
      }
      accepted.add(key);
      assert.ok(checked.has(key));
      return app(route);
    },
  );
  assert.deepEqual(accepted, checked);
});

test('released never reads or sends proxy access; data error envelope also works', async () => {
  await probe(
    ips,
    sha,
    'released',
    () => assert.fail('asked for access'),
    async (_, route, auth) => {
      assert.equal(auth, undefined);
      return app(route);
    },
  );
});

test('every IP must be reachable over TLS, with actual Basic challenge in protected phase', async () => {
  for (const answer of [
    null,
    { ...basic, status: 404 },
    { ...basic, headers: { 'www-authenticate': 'Bearer' } },
  ])
    await assert.rejects(
      probe(
        ips,
        sha,
        'protected',
        () => assert.fail(),
        async (ip, route) => {
          if (ip === ips[1] && route.method) {
            if (!answer) throw new Error('TLS');
            return answer;
          }
          return basic;
        },
      ),
      /TLS|Basic-weigering/,
    );
  await assert.rejects(
    probe([], sha, 'released', () => assert.fail()),
    /DNS/,
  );
});

test('reject wrong SHA, client, callback, status, PKCE, cache, opener and data exposure', async () => {
  for (const [path, answer] of [
    [
      '/health',
      { status: 200, headers, body: JSON.stringify({ ok: true, version: 'b'.repeat(40) }) },
    ],
    [
      '/health',
      { status: 200, headers, body: JSON.stringify({ ok: true, version: sha, extra: true }) },
    ],
    ['/auth/callback', { status: 200, headers, body: '' }],
    ['/projects/dreamkit/huisstijl', oidc({ client_id: '404122828779028483' })],
    [
      '/projects/dreamkit/huisstijl',
      oidc({ redirect_uri: 'https://beeldmaker-staging.dreamkit.eu/auth/callback' }),
    ],
    ['/projects/dreamkit/huisstijl', oidc({ code_challenge_method: 'plain' })],
    ['/projects/dreamkit/huisstijl', oidc({}, 'https://elsewhere.invalid/oauth/v2/authorize')],
    ['/projects/dreamkit/huisstijl', basic],
    [
      '/projects/dreamkit/huisstijl',
      { ...oidc(), headers: { ...oidc().headers, 'cross-origin-opener-policy': 'same-origin' } },
    ],
    [
      '/projects/dreamkit/huisstijl',
      { ...oidc(), headers: { ...oidc().headers, 'cache-control': 'public' } },
    ],
    [
      '/projects/dreamkit/__data.json',
      { status: 200, headers, body: '{"status":401,"profiles":[]}' },
    ],
    ['/projects/dreamkit/huisstijl/nieuw', { status: 200, headers, body: '' }],
  ] as const) {
    await assert.rejects(
      probe(
        ips,
        sha,
        'released',
        () => assert.fail(),
        async (ip, route) =>
          ip === ips[1] && !route.host && !route.protocol && route.path === path
            ? answer
            : app(route),
      ),
      /App niet bevestigd/,
    );
  }
});

test('reject unexpected Host or HTTP forwarding to the app', async () => {
  for (const answer of [
    { status: 200, headers, body: '' },
    { status: 303, headers, body: '' },
    { status: 404, headers: {}, body: '{"profiles":["unexpected"]}' },
    { status: 301, headers: { location: 'https://beeldmaker.dreamkit.eu/health' }, body: '' },
  ])
    await assert.rejects(
      probe(
        ips,
        sha,
        'released',
        () => assert.fail(),
        async (_, route) => (route.host === 'probe.invalid' ? answer : app(route)),
      ),
      /Onverwachte routing/,
    );
});

test('Traefik generic 503 is accepted only as an exact negative routing response', async () => {
  const unavailable: Answer = { status: 503, headers: {}, body: 'no available server\n' };
  const negativeAnswers: Answer[] = [
    { ...unavailable, status: 404 },
    { ...unavailable, status: 200 },
    { ...unavailable, body: 'no available server\n{"profiles":["unexpected"]}' },
    { ...unavailable, body: 'no available server with unexpected content\n' },
    { ...unavailable, headers: { 'cache-control': 'private, no-store' } },
    { ...unavailable, headers: { 'x-robots-tag': 'noindex, nofollow' } },
    { ...unavailable, headers: { 'www-authenticate': basic.headers['www-authenticate'] } },
  ];
  for (const phase of ['protected', 'released'] as const) {
    const negativeRoutes = new Set<string>();
    let reads = 0;
    await probe(
      ips,
      sha,
      phase,
      () => {
        reads++;
        assert.equal(negativeRoutes.size, 16);
        return 'synthetic:synthetic';
      },
      async (ip, route, auth) => {
        if (route.host && !route.protocol) {
          assert.equal(auth, undefined);
          negativeRoutes.add(`${ip} ${route.host} ${route.path}`);
          return unavailable;
        }
        if (route.protocol) return app(route);
        return phase === 'protected' && !auth ? basic : app(route);
      },
    );
    assert.equal(negativeRoutes.size, 16);
    assert.equal(reads, phase === 'protected' ? 1 : 0);

    for (const ip of ips) {
      for (const foreignHost of ['probe.invalid', ip.includes(':') ? `[${ip}]` : ip]) {
        for (const answer of negativeAnswers) {
          await assert.rejects(
            probe(
              ips,
              sha,
              phase,
              () => assert.fail('asked for access before verifying refusals'),
              async (address, route, auth) => {
                if (route.host && !route.protocol) {
                  assert.equal(auth, undefined);
                  return address === ip && route.host === foreignHost ? answer : unavailable;
                }
                if (route.protocol) return app(route);
                return phase === 'protected' && !auth ? basic : app(route);
              },
            ),
            /Onverwachte routing/,
          );
        }
      }
    }
  }
});

test('protected rejects every incorrect or ambiguous Basic realm before reading access', async () => {
  const expected = basic.headers['www-authenticate'];
  for (const challenge of [
    undefined,
    '',
    'Basic realm="Dreamkit staging"',
    'Basic realm="Dreamkit productievoorproef "',
    'Basic realm=""',
    `${expected}, realm="Dreamkit staging"`,
    `${expected}, ${expected}`,
    `${expected}, Bearer`,
  ]) {
    await assert.rejects(
      probe(
        ips,
        sha,
        'protected',
        () => assert.fail('asked for access'),
        async (ip, route, auth) => {
          if (route.host || route.protocol || auth) return app(route);
          return ip === ips[1] && route.method
            ? { ...basic, headers: { 'www-authenticate': challenge } }
            : basic;
        },
      ),
      /Basic-weigering/,
      challenge,
    );
  }
});

test('HTTP redirects allow only empty or generic bodies on each host in either phase', async () => {
  for (const phase of ['protected', 'released'] as const) {
    for (const badHost of [undefined, 'probe.invalid', '192.0.2.1', '[2001:db8::1]']) {
      for (const body of ['', 'Permanent Redirect', '{"profiles":["synthetic"]}']) {
        let reads = 0;
        const result = probe(
          ips,
          sha,
          phase,
          () => {
            reads++;
            return 'synthetic:synthetic';
          },
          async (_, route, auth) => {
            if (route.protocol === 'http') {
              assert.equal(auth, undefined);
              return {
                status: 308,
                headers: {
                  location: `https://${route.host ?? 'beeldmaker.dreamkit.eu'}${route.path}`,
                },
                body: route.host === badHost ? body : '',
              };
            }
            if (route.host) return app(route);
            return phase === 'protected' && !auth ? basic : app(route);
          },
        );
        if (body.startsWith('{')) {
          await assert.rejects(result, /Onverwachte routing/);
          assert.equal(reads, 0);
        } else {
          await result;
          assert.equal(reads, phase === 'protected' ? 1 : 0);
        }
      }
    }
  }
});
