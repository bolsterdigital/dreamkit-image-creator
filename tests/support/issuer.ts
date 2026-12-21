// Synthetic Dreamkit ID for the unit tests and the browser tests. Grant rows
// follow the answer Dreamkit Auth recorded for DKA-87, with the live public ids.
import { createHash, generateKeyPairSync, randomUUID, sign } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { readRegistry } from '../../src/lib/server/projects.ts';

export const clientId = '404122828779028483';
export const clientSecret = 'synthetic';
export const zitadelAudience = '373957623235608579';

/** The staging registry, as Compose sets it (tests/compose.test.ts compares them). */
export const projectsJson = readFileSync(
  new URL('../../fixtures/projects.json', import.meta.url),
  'utf8',
);
export const registry = readRegistry({ IMAGE_CREATOR_PROJECTS: projectsJson })!;
export const { zitadelProjectId, projects } = registry;

const orgOf = (key: string) => projects.get(key)!.orgId;
const roleOf = (key: string) => projects.get(key)!.role;
const brandRoleOf = (key: string) => projects.get(key)!.brandRole!;

/** A grant with the editor role, and with the brand role too for a manager. */
export function grant(sub: string, projectKey: string, changes: object = {}) {
  return {
    orgId: orgOf(projectKey),
    projectId: zitadelProjectId,
    userId: sub,
    grantId: randomUUID(),
    roleKeys: [roleOf(projectKey)],
    state: 'USER_GRANT_STATE_ACTIVE',
    details: { resourceOwner: orgOf(projectKey) },
    ...changes,
  };
}

export function managerGrant(sub: string, projectKey: string, changes: object = {}) {
  return grant(sub, projectKey, {
    roleKeys: [roleOf(projectKey), brandRoleOf(projectKey)],
    ...changes,
  });
}

export function createIssuer(
  issuer: string,
  origin: string,
  registration = { clientId, zitadelProjectId },
) {
  const keys = generateKeyPairSync('rsa', { modulusLength: 2048 });
  const codes = new Map<string, { sub: string; challenge: string; nonce: string }>();
  const tokens = new Map<string, string>();
  const state = {
    grants: {} as Record<string, object[]>,
    /** Replaces the grant answer, for outages and malformed answers. */
    lookup: undefined as (() => Response) | undefined,
    offline: false,
    claims: {} as object,
    tokenAnswer: {} as object,
    lookups: 0,
  };

  function reset() {
    Object.assign(state, {
      grants: {
        a: [grant('a', 'pilot-atelier')],
        b: [grant('b', 'pilot-collectie')],
        c: [],
        d: [grant('d', 'pilot-atelier'), grant('d', 'pilot-collectie')],
        // Manages the brand of Proefatelier.
        e: [managerGrant('e', 'pilot-atelier')],
        f: [managerGrant('f', 'dreamkit')],
      },
      lookup: undefined,
      offline: false,
      claims: {},
      tokenAnswer: {},
      lookups: 0,
    });
    tokens.clear();
  }
  reset();

  function idToken(claims: object) {
    const part = (value: object) => Buffer.from(JSON.stringify(value)).toString('base64url');
    const body = part({ alg: 'RS256', kid: 'test' }) + '.' + part(claims);
    return (
      body + '.' + sign('RSA-SHA256', Buffer.from(body), keys.privateKey).toString('base64url')
    );
  }

  /** What Dreamkit ID does once the person has signed in. */
  function authorize(address: string, sub: string) {
    const query = new URL(address).searchParams;
    const code = randomUUID();
    codes.set(code, {
      sub,
      challenge: query.get('code_challenge')!,
      nonce: query.get('nonce')!,
    });
    return `${query.get('redirect_uri')}?${new URLSearchParams({ code, state: query.get('state')! })}`;
  }

  async function handle(request: Request): Promise<Response> {
    if (state.offline) throw new TypeError('fetch failed');
    const url = new URL(request.url);
    const bearer = request.headers.get('authorization')?.replace(/^Bearer /, '') ?? '';
    switch (url.pathname) {
      case '/.well-known/openid-configuration':
        return Response.json({
          issuer,
          authorization_endpoint: issuer + '/oauth/v2/authorize',
          token_endpoint: issuer + '/oauth/v2/token',
          userinfo_endpoint: issuer + '/oidc/v1/userinfo',
          end_session_endpoint: issuer + '/oidc/v1/end_session',
          jwks_uri: issuer + '/oauth/v2/keys',
          id_token_signing_alg_values_supported: ['RS256'],
          code_challenge_methods_supported: ['S256'],
        });
      case '/oauth/v2/keys':
        return Response.json({
          keys: [{ ...keys.publicKey.export({ format: 'jwk' }), kid: 'test', use: 'sig' }],
        });
      case '/oauth/v2/authorize': {
        const links = ['a', 'b', 'c', 'd', 'e', 'f'].map(
          (sub) =>
            `<p><a href="${authorize(url.href, sub).replaceAll('&', '&amp;')}">Account ${sub}</a></p>`,
        );
        return new Response('<!doctype html><title>Dreamkit ID</title>' + links.join(''), {
          headers: { 'Content-Type': 'text/html' },
        });
      }
      case '/oauth/v2/token': {
        const body = new URLSearchParams(await request.text());
        const code = body.get('code') ?? '';
        const login = codes.get(code);
        codes.delete(code);
        const basic =
          'Basic ' + Buffer.from(`${registration.clientId}:${clientSecret}`).toString('base64');
        const challenge = createHash('sha256')
          .update(body.get('code_verifier') ?? '')
          .digest('base64url');
        if (
          request.headers.get('authorization') !== basic ||
          body.get('redirect_uri') !== origin + '/auth/callback' ||
          login?.challenge !== challenge
        )
          return Response.json({ error: 'invalid_grant' }, { status: 400 });
        const accessToken = randomUUID();
        tokens.set(accessToken, login.sub);
        const now = Math.floor(Date.now() / 1000);
        return Response.json({
          access_token: accessToken,
          token_type: 'Bearer',
          expires_in: 43199,
          id_token: idToken({
            iss: issuer,
            sub: login.sub,
            aud: [zitadelAudience, registration.zitadelProjectId, registration.clientId],
            azp: registration.clientId,
            nonce: login.nonce,
            iat: now,
            exp: now + 43199,
            ...state.claims,
          }),
          ...state.tokenAnswer,
        });
      }
      case '/oidc/v1/userinfo': {
        const sub = tokens.get(bearer);
        return sub
          ? Response.json({ sub, name: 'Account ' + sub, preferred_username: sub + '@example.org' })
          : new Response(null, { status: 401 });
      }
      case '/auth/v1/usergrants/me/_search': {
        state.lookups++;
        if (state.lookup) return state.lookup();
        const sub = tokens.get(bearer);
        if (!sub || request.method !== 'POST') return new Response(null, { status: 401 });
        const result = state.grants[sub] ?? [];
        // ZITADEL leaves out zero values and empty lists.
        return Response.json(
          result.length
            ? { details: { totalResult: String(result.length) }, result }
            : { details: {} },
        );
      }
      case '/oidc/v1/end_session': {
        const claims = JSON.parse(
          Buffer.from(
            url.searchParams.get('id_token_hint')!.split('.')[1]!,
            'base64url',
          ).toString(),
        );
        for (const [token, sub] of tokens) if (sub === claims.sub) tokens.delete(token);
        return Response.redirect(url.searchParams.get('post_logout_redirect_uri')!, 302);
      }
      default:
        return new Response(null, { status: 404 });
    }
  }

  return { state, tokens, reset, authorize, handle };
}
