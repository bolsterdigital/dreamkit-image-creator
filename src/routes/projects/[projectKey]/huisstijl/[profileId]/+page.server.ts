import { error, fail, redirect } from '@sveltejs/kit';
import { formValues, readContent } from '#lib/brand/form.ts';
import { requireBrandAdmin } from '#lib/server/access.ts';
import { getProfile, listUploads, saveDraft, useRevision, type Saved } from '#lib/server/brands.ts';
import { listLogos } from '#lib/server/logos.ts';
import { requireDatabase } from '#lib/server/database.ts';
import { requireNumber } from '#lib/server/form.ts';
import type { RequestEvent } from './$types';

export async function load({ locals, params, url }) {
  const { key } = requireBrandAdmin(locals);
  const db = requireDatabase();
  const [profile, uploads, logos] = await Promise.all([
    getProfile(db, key, params.profileId),
    listUploads(db, key),
    listLogos(db, key),
  ]);
  if (!profile) error(404, 'Not found');
  return {
    profile: {
      id: profile.id,
      draft: profile.draft,
      published: profile.revisions[0]?.document,
      revisions: profile.revisions.map(({ document, ...revision }) => revision),
    },
    uploads,
    logos,
    saved: url.searchParams.has('opgeslagen'),
    usedRevision: Number(url.searchParams.get('revisie')) || undefined,
  };
}

/** Saves the posted draft; a problem or a newer draft keeps the form as it was sent. */
async function save({ locals, params, request }: RequestEvent) {
  const { key } = requireBrandAdmin(locals);
  const db = requireDatabase();
  const values = formValues(await request.formData());
  const version = requireNumber(values.version);
  const { content, problems } = readContent(
    values,
    await listUploads(db, key),
    await listLogos(db, key),
  );
  if (problems.length) return { failure: fail(400, { values, problems }) };
  const saved = await saveDraft(db, key, params.profileId, content, version, locals.author!);
  return { saved, values, key };
}

function refuse(saved: Saved, values: Record<string, string>) {
  if (saved === 'missing') error(404, 'Not found');
  return fail(409, { values, conflict: true });
}

export const actions = {
  save: async (event) => {
    const result = await save(event);
    if ('failure' in result) return result.failure;
    if (result.saved !== 'saved') return refuse(result.saved, result.values);
    redirect(303, `${event.url.pathname}?opgeslagen`);
  },
  /** Saves, then shows the comparison before anything is published. */
  review: async (event) => {
    const result = await save(event);
    if ('failure' in result) return result.failure;
    if (result.saved !== 'saved') return refuse(result.saved, result.values);
    redirect(303, `${event.url.pathname}/publiceren`);
  },
  revision: async ({ locals, params, request, url }) => {
    const { key } = requireBrandAdmin(locals);
    const data = await request.formData();
    const [revision, version] = [
      requireNumber(data.get('revision')),
      requireNumber(data.get('version')),
    ];
    const saved = await useRevision(
      requireDatabase(),
      key,
      params.profileId,
      revision,
      version,
      locals.author!,
    );
    if (saved !== 'saved') return refuse(saved, {});
    redirect(303, `${url.pathname}?revisie=${revision}`);
  },
};
