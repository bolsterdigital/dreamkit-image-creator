import { fail, redirect } from '@sveltejs/kit';
import { hasControl } from '#lib/brand/form.ts';
import { nl } from '#lib/i18n/nl.ts';
import { requireBrandAdmin } from '#lib/server/access.ts';
import { createProfile } from '#lib/server/brands.ts';
import { requireDatabase } from '#lib/server/database.ts';

export function load({ locals }) {
  requireBrandAdmin(locals);
}

export const actions = {
  default: async ({ locals, request }) => {
    const { key } = requireBrandAdmin(locals);
    const name = String((await request.formData()).get('name') ?? '').trim();
    const { nameEmpty, nameLong, control } = nl.brand.problems;
    const problem = !name ? nameEmpty : name.length > 120 ? nameLong : hasControl(name) && control;
    if (problem) return fail(400, { name, problem });
    const id = await createProfile(requireDatabase(), key, name, locals.author!);
    redirect(303, `/projects/${key}/huisstijl/${id}`);
  },
};
