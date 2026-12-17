import { error, fail, redirect } from '@sveltejs/kit';
import { requireBrandAdmin } from '#lib/server/access.ts';
import { archive, canArchive, getProfile } from '#lib/server/brands.ts';
import { requireDatabase } from '#lib/server/database.ts';

export async function load({ locals, params }) {
  const { key } = requireBrandAdmin(locals);
  const db = requireDatabase();
  const profile = await getProfile(db, key, params.profileId);
  if (!profile) error(404, 'Not found');
  return {
    profileId: profile.id,
    name: profile.draft.content.name,
    allowed: await canArchive(db, key, profile.id),
  };
}

export const actions = {
  default: async ({ locals, params }) => {
    const { key } = requireBrandAdmin(locals);
    const result = await archive(requireDatabase(), key, params.profileId);
    if (result === 'missing') error(404, 'Not found');
    if (result === 'last') return fail(409, { last: true });
    redirect(303, `/projects/${key}/huisstijl?gearchiveerd=${params.profileId}`);
  },
};
