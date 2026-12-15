// SvelteKit refuses cross-site form posts before this handler runs.
import { redirect } from '@sveltejs/kit';
import { sessions } from '#lib/server/auth.ts';

export async function POST({ cookies }) {
  redirect(303, (await sessions?.signOut(cookies)) ?? '/', { external: true });
}
