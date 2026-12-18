import { error } from '@sveltejs/kit';
import { requireBrandAdmin } from '#lib/server/access.ts';
import { listProfiles, listUploads, restore } from '#lib/server/brands.ts';
import { requireDatabase } from '#lib/server/database.ts';
import { requireIdentifier } from '#lib/server/form.ts';

export async function load({ locals, url }) {
  const { key, name } = requireBrandAdmin(locals);
  const db = requireDatabase();
  const [profiles, uploads] = await Promise.all([listProfiles(db, key), listUploads(db, key)]);
  return {
    name,
    profiles,
    fontCount: uploads.length,
    // After publishing or archiving, the page says what happened.
    published: Number(url.searchParams.get('gepubliceerd')) || undefined,
    archived: url.searchParams.get('gearchiveerd') ?? undefined,
  };
}

export const actions = {
  restore: async ({ locals, request }) => {
    const { key } = requireBrandAdmin(locals);
    const profileId = requireIdentifier((await request.formData()).get('profileId'));
    if ((await restore(requireDatabase(), key, profileId)) === 'missing') error(404, 'Not found');
    return { restored: profileId };
  },
};
