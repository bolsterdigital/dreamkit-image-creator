import { fail, redirect } from '@sveltejs/kit';
import { hasControl } from '#lib/brand/form.ts';
import { nl } from '#lib/i18n/nl.ts';
import { requireBrandAdmin } from '#lib/server/access.ts';
import { addFont, fontFormat, listFonts, maxFontBytes } from '#lib/server/brands.ts';
import { requireDatabase } from '#lib/server/database.ts';

const weights = [100, 200, 300, 400, 500, 600, 700, 800, 900];

export async function load({ locals, url }) {
  const { key } = requireBrandAdmin(locals);
  const fonts = await listFonts(requireDatabase(), key);
  return {
    fonts: fonts.map(({ sha256, ...font }) => font),
    weights,
    added: fonts.find(({ id }) => id === url.searchParams.get('toegevoegd')),
  };
}

export const actions = {
  default: async ({ locals, request, url }) => {
    const { key } = requireBrandAdmin(locals);
    const data = await request.formData();
    const file = data.get('file');
    const family = String(data.get('family') ?? '').trim();
    const weight = Number(data.get('weight'));
    const license = String(data.get('license') ?? '').trim();
    const values = { family, weight: String(data.get('weight') ?? ''), license };
    const text = nl.brand.fonts.problems;
    const problems: Record<string, string> = {};
    let bytes: Uint8Array | undefined;
    if (!(file instanceof File) || !file.size) problems.file = text.file;
    else if (file.size > maxFontBytes) problems.file = text.large;
    else bytes = new Uint8Array(await file.arrayBuffer());
    const format = bytes && fontFormat(bytes);
    if (bytes && !format) problems.file = text.type;
    if (!family || family.length > 100) problems.family = text.family;
    else if (hasControl(family)) problems.family = nl.brand.problems.control;
    if (!weights.includes(weight)) problems.weight = text.weight;
    if (!license || license.length > 500) problems.license = text.license;
    else if (hasControl(license, { lines: true })) problems.license = nl.brand.problems.control;
    if (!data.get('confirm')) problems.confirm = text.confirm;
    if (Object.keys(problems).length || !bytes || !format) return fail(400, { values, problems });

    const db = requireDatabase();
    const added = await addFont(
      db,
      key,
      { family, weight, format, bytes, license },
      locals.author!,
    );
    if (added.kind === 'duplicate')
      return fail(409, { values, problems: { family: text.duplicate(family, weight) } });
    redirect(303, `${url.pathname}?toegevoegd=${added.id}`);
  },
};
