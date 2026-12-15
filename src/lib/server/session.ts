// Own OIDC session with Dreamkit ID. Tokens stay in this process; the browser
// holds random identifiers only. A restart therefore ends every session.
import * as oidc from 'openid-client';
import { zitadelProjectId } from './projects.ts';

const zitadelAudience = '373957623235608579';
const scope = 'openid urn:zitadel:iam:org:project:id:zitadel:aud';
const sessionCookie = '__Host-image-creator-session';
const loginCookie = '__Host-image-creator-login';
const cookieOptions = { path: '/', httpOnly: true, secure: true, sameSite: 'lax' } as const;
const loginLifetime = 10 * 60;
const sessionLifetime = 60 * 60;
const capacity = 10_000;

export interface Settings {
  issuer: string;
  origin: string;
  clientId: string;
  clientSecret: string;
}

export interface Session {
  sub: string;
  accessToken: string;
  idToken: string;
  expiresAt: number;
}

interface Login {
  browser: string;
  nonce: string;
  verifier: string;
  destination: string;
  expiresAt: number;
}

export interface Cookies {
  get(name: string): string | undefined;
  set(name: string, value: string, options: typeof cookieOptions & { maxAge: number }): void;
  delete(name: string, options: typeof cookieOptions): void;
}

export class SignInError extends Error {
  denied: boolean;
  constructor(reason: string, denied = false) {
    super(reason);
    this.denied = denied;
  }
}

export function readSettings(env = process.env): Settings | undefined {
  const {
    ORIGIN: origin,
    IMAGE_CREATOR_OIDC_ISSUER: issuer,
    IMAGE_CREATOR_OIDC_CLIENT_ID: clientId,
    IMAGE_CREATOR_OIDC_CLIENT_SECRET: clientSecret,
  } = env;
  if (origin && issuer && clientId && clientSecret)
    return { origin, issuer, clientId, clientSecret };
}

// Library errors can carry tokens or the callback query, so log their code only.
export function reason(error: unknown) {
  if (error instanceof SignInError) return error.message;
  const { code, name, cause } = error as Error & { code?: unknown; cause?: { code?: unknown } };
  return [typeof code === 'string' ? code : name, cause?.code]
    .filter((part) => typeof part === 'string')
    .join(' ');
}

function makeRoom(entries: Map<string, { expiresAt: number }>) {
  for (const [id, entry] of entries) if (entry.expiresAt <= Date.now()) entries.delete(id);
  // The oldest entry gives way, so a flood of attempts cannot lock everyone out.
  const [oldest] = entries.keys();
  if (oldest !== undefined && entries.size >= capacity) entries.delete(oldest);
}

export function createSessions({ issuer, origin, clientId, clientSecret }: Settings) {
  const logins = new Map<string, Login>();
  const sessions = new Map<string, Session>();
  const allowedAudiences = new Set([clientId, zitadelProjectId, zitadelAudience]);
  let discovery: Promise<oidc.Configuration> | undefined;

  function discover() {
    discovery ??= oidc
      .discovery(
        new URL(issuer),
        clientId,
        { id_token_signed_response_alg: 'RS256' },
        oidc.ClientSecretBasic(clientSecret),
        { timeout: 5, execute: [oidc.enableNonRepudiationChecks] },
      )
      .catch((error: unknown) => {
        discovery = undefined;
        throw error;
      });
    return discovery;
  }

  function end(cookies: Cookies) {
    const session = current(cookies);
    sessions.delete(cookies.get(sessionCookie) ?? '');
    cookies.delete(sessionCookie, cookieOptions);
    return session;
  }

  function current(cookies: Cookies) {
    const session = sessions.get(cookies.get(sessionCookie) ?? '');
    if (session && session.expiresAt > Date.now()) return session;
  }

  return {
    current,
    end,

    /** Starts a login and returns the address at Dreamkit ID. */
    async signIn(cookies: Cookies, destination: string) {
      const client = await discover();
      const verifier = oidc.randomPKCECodeVerifier();
      const state = oidc.randomState();
      const nonce = oidc.randomNonce();
      // Tabs share the browser cookie and each keep their own state.
      const browser = cookies.get(loginCookie) || oidc.randomState();
      const expiresAt = Date.now() + loginLifetime * 1000;
      makeRoom(logins);
      logins.set(state, { browser, nonce, verifier, destination, expiresAt });
      cookies.set(loginCookie, browser, { ...cookieOptions, maxAge: loginLifetime });
      return oidc.buildAuthorizationUrl(client, {
        redirect_uri: origin + '/auth/callback',
        scope,
        state,
        nonce,
        code_challenge: await oidc.calculatePKCECodeChallenge(verifier),
        code_challenge_method: 'S256',
      }).href;
    },

    /** Completes a login and returns the destination stored with it. */
    async callback(cookies: Cookies, search: string) {
      const callback = new URL(origin + '/auth/callback' + search);
      const state = callback.searchParams.get('state') ?? '';
      const login = logins.get(state);
      if (!login || login.browser !== cookies.get(loginCookie) || login.expiresAt <= Date.now())
        throw new SignInError('unknown or expired login');
      logins.delete(state);

      const client = await discover();
      const tokens = await oidc
        .authorizationCodeGrant(client, callback, {
          pkceCodeVerifier: login.verifier,
          expectedState: state,
          expectedNonce: login.nonce,
          idTokenExpected: true,
        })
        .catch((error: unknown) => {
          if (error instanceof oidc.AuthorizationResponseError && error.error === 'access_denied')
            throw new SignInError('denied by Dreamkit ID', true);
          throw error;
        });
      const claims = tokens.claims();
      if (!claims || !tokens.id_token) throw new SignInError('no ID token');
      const audiences = [claims.aud].flat();
      if (!audiences.every((audience) => allowedAudiences.has(audience)))
        throw new SignInError('unexpected audience ' + audiences.join(' '));
      if ((audiences.length > 1 || claims.azp !== undefined) && claims.azp !== clientId)
        throw new SignInError('unexpected azp');
      await oidc.fetchUserInfo(client, tokens.access_token, claims.sub);

      const lifetime = Math.min(
        sessionLifetime,
        tokens.expires_in ?? 0,
        claims.exp - Math.ceil(Date.now() / 1000),
      );
      if (!(lifetime > 0)) throw new SignInError('tokens expired');
      end(cookies);
      makeRoom(sessions);
      const id = oidc.randomState();
      sessions.set(id, {
        sub: claims.sub,
        accessToken: tokens.access_token,
        idToken: tokens.id_token,
        expiresAt: Date.now() + lifetime * 1000,
      });
      cookies.set(sessionCookie, id, { ...cookieOptions, maxAge: lifetime });
      return login.destination;
    },

    /** Ends the local session first; Dreamkit ID being down cannot undo that. */
    async signOut(cookies: Cookies) {
      const session = end(cookies);
      if (!session) return '/';
      try {
        return oidc.buildEndSessionUrl(await discover(), {
          id_token_hint: session.idToken,
          post_logout_redirect_uri: origin + '/',
        }).href;
      } catch (error) {
        console.warn('[auth] sign-out at Dreamkit ID failed:', reason(error));
        return '/';
      }
    },
  };
}

export type Sessions = ReturnType<typeof createSessions>;
