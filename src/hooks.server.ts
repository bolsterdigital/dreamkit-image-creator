import type { RequestEvent } from '@sveltejs/kit';
import type { Handle } from '@sveltejs/kit/hooks';
import { projectAccess, type Access } from '#lib/server/access.ts';
import { sessions, settings } from '#lib/server/auth.ts';
import { reason } from '#lib/server/session.ts';

async function readAccess({ cookies }: RequestEvent, projectKey: string): Promise<Access> {
  if (!sessions || !settings) return 'unavailable';
  const session = sessions.current(cookies);
  if (!session) return 'signed-out';
  const access = await projectAccess(settings.issuer, session, projectKey);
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
        locals.signIn = await sessions?.signIn(
          cookies,
          '/projects/' + encodeURIComponent(projectKey),
        );
      } catch (error) {
        console.warn('[auth] sign-in could not start:', reason(error));
        locals.access = 'unavailable';
      }
    }
  }
  locals.signedIn = !!sessions?.current(cookies);

  const response = await resolve(event);
  response.headers.set('Cache-Control', 'private, no-store');
  response.headers.set('X-Robots-Tag', 'noindex, nofollow');
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set(
    'Referrer-Policy',
    event.url.pathname.startsWith('/auth/') ? 'no-referrer' : 'same-origin',
  );
  // Signing out posts to this app and then continues at Dreamkit ID. Browsers
  // apply form-action to that redirect, and the issuer is a runtime setting.
  response.headers.append(
    'Content-Security-Policy',
    `form-action 'self' ${settings ? new URL(settings.issuer).origin : ''}`.trim(),
  );
  return response;
};
