import { error } from '@sveltejs/kit';
import { requireProject } from '#lib/server/access.ts';
import { requireDatabase } from '#lib/server/database.ts';
import { logoFile } from '#lib/server/logos.ts';

export async function GET({ locals, params }) {
  const { key } = requireProject(locals);
  const logo = await logoFile(requireDatabase(), key, params.logoId);
  if (!logo) error(404, 'Not found');
  return new Response(new Uint8Array(logo.bytes), {
    headers: {
      'Content-Type': 'image/png',
      'Content-Disposition': 'attachment',
      'Content-Security-Policy': "default-src 'none'",
      'Cache-Control': 'private, no-store',
    },
  });
}
