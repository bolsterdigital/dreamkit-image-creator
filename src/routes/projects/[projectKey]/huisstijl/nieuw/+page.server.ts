import { fail, redirect } from '@sveltejs/kit';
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
    if (!name || name.length > 120) {
      const problem = name ? nl.brand.problems.nameLong : nl.brand.problems.nameEmpty;
      return fail(400, { name, problem });
    }
    const id = await createProfile(requireDatabase(), key, name, locals.author!);
    redirect(303, `/projects/${key}/huisstijl/${id}`);
  },
};
