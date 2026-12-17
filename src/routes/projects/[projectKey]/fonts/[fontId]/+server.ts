// An uploaded font of this project, for anyone who may make an image in it.
import { error } from '@sveltejs/kit';
import { requireProject } from '#lib/server/access.ts';
import { fontFile } from '#lib/server/brands.ts';
import { requireDatabase } from '#lib/server/database.ts';

const types = {
  woff2: 'font/woff2',
  woff: 'font/woff',
  truetype: 'font/ttf',
  opentype: 'font/otf',
} as const;

export async function GET({ locals, params }) {
  const { key } = requireProject(locals);
  const font = await fontFile(requireDatabase(), key, params.fontId);
  if (!font) error(404, 'Not found');
  return new Response(new Uint8Array(font.bytes), {
    headers: {
      'Content-Type': types[font.format],
      'Content-Disposition': 'attachment',
      'Content-Security-Policy': "default-src 'none'",
    },
  });
}
