import { fail, redirect } from '@sveltejs/kit';
import { requireBrandAdmin } from '#lib/server/access.ts';
import { requireDatabase } from '#lib/server/database.ts';
import {
  LogoInputError,
  addLogo,
  listLogoDetails,
  maxLogoBytes,
  normalizeLogo,
} from '#lib/server/logos.ts';
import { listProfiles } from '#lib/server/brands.ts';
import { hasControl } from '#lib/brand/form.ts';

export async function load({ locals }) {
  const { key } = requireBrandAdmin(locals);
  const db = requireDatabase();
  const [logos, profiles] = await Promise.all([listLogoDetails(db, key), listProfiles(db, key)]);
  return { logos, profiles: profiles.filter((profile) => !profile.archived) };
}

export const actions = {
  default: async ({ locals, request, url }) => {
    const { key } = requireBrandAdmin(locals);
    const form = await request.formData();
    const file = form.get('file');
    const licenseValue = form.get('license');
    const license = typeof licenseValue === 'string' ? licenseValue.trim() : '';
    if (!(file instanceof File) || !file.size || file.size > maxLogoBytes)
      return fail(400, { message: 'Kies een PNG of WebP van maximaal 2 MiB.', license });
    if (
      !license ||
      license.length > 500 ||
      hasControl(license, { lines: true }) ||
      form.get('confirm') !== 'on'
    )
      return fail(400, { message: 'Vul de gebruikstoestemming in en bevestig deze.', license });
    let normalized;
    try {
      normalized = await normalizeLogo(Buffer.from(await file.arrayBuffer()));
    } catch (cause) {
      return fail(400, {
        message:
          cause instanceof LogoInputError
            ? cause.message
            : 'Het logo kan niet worden verwerkt. Kies een stilstaand, zichtbaar PNG- of WebP-bestand van maximaal 4 megapixel.',
        license,
      });
    }
    await addLogo(requireDatabase(), key, normalized, license, locals.author!);
    redirect(303, url.pathname);
  },
};
