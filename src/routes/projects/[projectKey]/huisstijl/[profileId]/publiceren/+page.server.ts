import { error, fail, redirect } from '@sveltejs/kit';
import { changes, compose, publishProblems } from '#lib/brand/publish.ts';
import { requireBrandAdmin } from '#lib/server/access.ts';
import { getProfile, listUploads, publish } from '#lib/server/brands.ts';
import { listLogos } from '#lib/server/logos.ts';
import { requireDatabase } from '#lib/server/database.ts';
import { requireNumber } from '#lib/server/form.ts';

export async function load({ locals, params }) {
  const { key } = requireBrandAdmin(locals);
  const db = requireDatabase();
  const [profile, uploads, logos] = await Promise.all([
    getProfile(db, key, params.profileId),
    listUploads(db, key),
    listLogos(db, key),
  ]);
  if (!profile) error(404, 'Not found');
  const current = profile.revisions[0]?.document;
  const next = compose(profile.id, (current?.revision ?? 0) + 1, profile.draft.content);
  return {
    profileId: profile.id,
    version: profile.draft.version,
    current,
    next,
    // The server decides again when the button is pressed; this is what it will say.
    problems: publishProblems(next, { uploads, logos, previous: current }),
    changes: current ? changes(current, profile.draft.content) : [],
  };
}

export const actions = {
  default: async ({ locals, params, request }) => {
    const { key } = requireBrandAdmin(locals);
    const version = requireNumber((await request.formData()).get('version'));
    const result = await publish(requireDatabase(), key, params.profileId, version, locals.author!);
    if (result.kind === 'missing') error(404, 'Not found');
    if (result.kind === 'conflict') return fail(409, { conflict: true });
    if (result.kind === 'refused') return fail(400, { problems: result.problems });
    redirect(303, `/projects/${key}/huisstijl?gepubliceerd=${result.revision}`);
  },
};
