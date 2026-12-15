import { error, redirect } from '@sveltejs/kit';
import { sessions } from '#lib/server/auth.ts';
import { reason, SignInError } from '#lib/server/session.ts';

export async function load({ cookies, url }) {
  if (!sessions) error(503, 'Sign-in unavailable');
  let destination;
  try {
    destination = await sessions.callback(cookies, url.search);
  } catch (cause) {
    console.warn('[auth] sign-in failed:', reason(cause));
    if (cause instanceof SignInError && cause.denied) error(403, 'No access');
    error(400, 'Sign-in failed');
  }
  redirect(303, destination);
}
