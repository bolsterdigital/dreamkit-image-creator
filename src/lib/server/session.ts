// Own OIDC session with Dreamkit ID. Tokens stay in this process; the browser
// holds a random session identifier. An unfinished login lives encrypted in the
// browser that started it, so anonymous visitors take up no room here. The key
// is new for every process: a restart ends every session and every login.
import { createCipheriv, createDecipheriv, randomBytes } from 'node:crypto';
import * as oidc from 'openid-client';

const zitadelAudience = '373957623235608579';
// `profile` gives the name a published brand revision carries (item 17).
const scope = 'openid profile urn:zitadel:iam:org:project:id:zitadel:aud';
const sessionCookie = '__Host-image-creator-session';
// One cookie per login, named after its state, so tabs cannot overwrite each other.
const loginCookie = '__Host-image-creator-login-';
const cookieOptions = { path: '/', httpOnly: true, secure: true, sameSite: 'lax' } as const;
const loginLifetime = 10 * 60;
const sessionLifetime = 60 * 60;
const sessionCapacity = 10_000;
// Keeps the Cookie header of one browser far below the 16 kB that Node accepts.
const loginsPerBrowser = 10;
// The form of a project address, not its existence: the project page gives the
// same refusal for an unknown project and for one without access. The brand
// pages of a project count too, so a manager returns there after a new sign-in.
const projectAddress =
  /^\/projects\/[a-z0-9-]{1,64}(?:\/huisstijl(?:\/[a-z0-9_-]{1,80}(?:\/(?:publiceren|archiveren))?)?)?$/;

export interface Settings {
  issuer: string;
  origin: string;
  clientId: string;
  clientSecret: string;
}

export interface Session {
  sub: string;
  /** The name claim at sign-in, shown with a published revision. Never an e-mail address. */
  name?: string;
  accessToken: string;
  idToken: string;
  expiresAt: number;
}

interface Login {
  nonce: string;
  verifier: string;
  destination: string;
  expiresAt: number;
}

export interface Cookies {
  get(name: string): string | undefined;
  getAll(): { name: string; value: string }[];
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

function encrypt(key: Buffer, state: string, login: Login) {
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', key, iv).setAAD(Buffer.from(state));
  const text = Buffer.concat([cipher.update(JSON.stringify(login)), cipher.final()]);
  return Buffer.concat([iv, cipher.getAuthTag(), text]).toString('base64url');
}

/** Gives nothing for a value that this process did not make for this state. */
function decrypt(key: Buffer, state: string, value: string): Login | undefined {
  const bytes = Buffer.from(value, 'base64url');
  try {
    const decipher = createDecipheriv('aes-256-gcm', key, bytes.subarray(0, 12), {
      authTagLength: 16,
    })
      .setAAD(Buffer.from(state))
      .setAuthTag(bytes.subarray(12, 28));
    const text = Buffer.concat([decipher.update(bytes.subarray(28)), decipher.final()]);
    return JSON.parse(text.toString()) as Login;
  } catch {
    return undefined;
  }
}

/** The display name from the ID token, or else from UserInfo; never `preferred_username`. */
function displayName(...sources: Record<string, unknown>[]) {
  for (const { name } of sources)
    if (typeof name === 'string' && name.trim()) return name.trim().slice(0, 200);
}

export function createSessions(
  { issuer, origin, clientId, clientSecret }: Settings,
  zitadelProjectId: string,
) {
  const loginKey = randomBytes(32);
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

  function makeRoom() {
    for (const [id, { expiresAt }] of sessions) if (expiresAt <= Date.now()) sessions.delete(id);
    // The oldest session gives way, so a full store cannot lock everyone out.
    const [oldest] = sessions.keys();
    if (oldest !== undefined && sessions.size >= sessionCapacity) sessions.delete(oldest);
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
      const login = encrypt(loginKey, state, {
        nonce,
        verifier,
        destination: projectAddress.test(destination) ? destination : '/',
        expiresAt: Date.now() + loginLifetime * 1000,
      });
      // Browsers send their oldest cookies first.
      const earlier = cookies.getAll().filter(({ name }) => name.startsWith(loginCookie));
      for (const { name } of earlier.slice(0, 1 - loginsPerBrowser))
        cookies.delete(name, cookieOptions);
      cookies.set(loginCookie + state, login, { ...cookieOptions, maxAge: loginLifetime });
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
      const login = decrypt(loginKey, state, cookies.get(loginCookie + state) ?? '');
      if (!login || login.expiresAt <= Date.now())
        throw new SignInError('unknown or expired login');
      // Once per browser. Dreamkit ID accepts the code itself only once as well.
      cookies.delete(loginCookie + state, cookieOptions);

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
      const userInfo = await oidc.fetchUserInfo(client, tokens.access_token, claims.sub);

      const lifetime = Math.min(
        sessionLifetime,
        tokens.expires_in ?? 0,
        claims.exp - Math.ceil(Date.now() / 1000),
      );
      if (!(lifetime > 0)) throw new SignInError('tokens expired');
      end(cookies);
      makeRoom();
      const id = oidc.randomState();
      sessions.set(id, {
        sub: claims.sub,
        name: displayName(claims, userInfo),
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
