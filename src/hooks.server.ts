import type { RequestEvent } from '@sveltejs/kit';
import type { Handle, ServerInit } from '@sveltejs/kit/hooks';
import { projectAccess, type Access } from '#lib/server/access.ts';
import { registry, sessions, settings } from '#lib/server/auth.ts';
import { database } from '#lib/server/database.ts';
import { initializeDatabase } from '#lib/server/db/production.ts';
// Loaded here so that invalid destinations stop the app at the start.
import '#lib/server/destinations.ts';
import { reason } from '#lib/server/session.ts';
import { analyticsEndpoint } from '#lib/analytics.ts';
import { analyticsEnabled } from '#lib/server/analytics.ts';

/** Runs before the server listens: no database or a failed migration stops the start. */
export const init: ServerInit = async () => {
  if (!database) throw new Error('DATABASE_URL is missing');
  await initializeDatabase(database);
};

async function readAccess({ cookies }: RequestEvent, projectKey: string): Promise<Access> {
  if (!sessions || !settings || !registry) return 'unavailable';
  const session = sessions.current(cookies);
  if (!session) return 'signed-out';
  const access = await projectAccess(settings.issuer, session, projectKey, registry);
  if (access === 'signed-out') sessions.end(cookies);
  return access;
}

export const handle: Handle = async ({ event, resolve }) => {
  const { cookies, isDataRequest, locals, params, request } = event;
  const { projectKey } = params;
  // Every route with a project key is checked here, on every request.
  if (projectKey !== undefined) {
    locals.access = await readAccess(event, projectKey);
    const opensPage =
      request.method === 'GET' &&
      !isDataRequest &&
      request.headers.get('accept')?.includes('text/html');
    if (locals.access === 'signed-out' && opensPage) {
      try {
        // session.ts sends anything but a project or brand page to the start page.
        locals.signIn = await sessions?.signIn(cookies, event.url.pathname);
      } catch (error) {
        console.warn('[auth] sign-in could not start:', reason(error));
        locals.access = 'unavailable';
      }
    }
  }
  const session = sessions?.current(cookies);
  locals.signedIn = !!session;
  locals.author = session && { sub: session.sub, name: session.name };

  const response = await resolve(event);
  // Never add Cross-Origin-Opener-Policy, not even same-origin-allow-popups. A
  // CMS page opens this app in a window of its own, and that header on any page
  // along the way, errors and the callback included, cuts the two apart.
  response.headers.set('Cache-Control', 'private, no-store');
  response.headers.set('X-Robots-Tag', 'noindex, nofollow');
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set(
    'Referrer-Policy',
    event.url.pathname.startsWith('/auth/') ? 'no-referrer' : 'same-origin',
  );
  // An authorised project document can navigate between its brand pages and
  // the editor without reloading. Extend the generated policy only for these
  // production HTML documents, before adding the separate form-action policy.
  const policy = response.headers.get('Content-Security-Policy');
  if (
    policy &&
    typeof locals.access === 'object' &&
    analyticsEnabled(event.url.origin) &&
    response.headers.get('Content-Type')?.startsWith('text/html')
  ) {
    response.headers.set(
      'Content-Security-Policy',
      `${policy}; connect-src 'self' ${analyticsEndpoint}`,
    );
  }
  // Signing out posts to this app and then continues at Dreamkit ID. Browsers
  // apply form-action to that redirect, and the issuer is a runtime setting.
  response.headers.append(
    'Content-Security-Policy',
    `form-action 'self' ${settings ? new URL(settings.issuer).origin : ''}`.trim(),
  );
  return response;
};
