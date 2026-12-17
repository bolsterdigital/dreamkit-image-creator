// Loads the fonts of profiles into document.fonts before the canvas draws: only
// the families and weights the profiles name. A catalogue font comes from the
// app's own origin; an uploaded font from the project, checked against the hash
// in the profile. Each face loads once per page.
import { fontFiles } from './font-files.ts';
import { FONTS, faceFamily, isFontKey, type CatalogueFont, type Font } from './fonts.ts';

const faces = new Map<string, Promise<void>>();

async function sha256(bytes: ArrayBuffer) {
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
  return Array.from(digest, (byte) => byte.toString(16).padStart(2, '0')).join('');
}

async function source(
  projectKey: string,
  font: Font,
): Promise<[string, string | ArrayBuffer, string]> {
  const family = faceFamily(font);
  if (font.face.kind === 'asset') {
    const { id, sha256: expected } = font.face.asset;
    const response = await fetch(`/projects/${encodeURIComponent(projectKey)}/fonts/${id}`);
    if (!response.ok) throw new Error('font ' + response.status);
    const bytes = await response.arrayBuffer();
    if ((await sha256(bytes)) !== expected) throw new Error('font changed');
    return [family, bytes, String(font.weight)];
  }
  const { key } = font.face;
  if (!isFontKey(key)) throw new Error('unknown font');
  const files = fontFiles[key];
  const { weights } = FONTS[key] as CatalogueFont;
  if (typeof files === 'string' && 'min' in weights)
    return [family, `url(${files}) format('woff2')`, `${weights.min} ${weights.max}`];
  const file = typeof files === 'object' ? files[font.weight] : undefined;
  if (!file) throw new Error('missing weight');
  return [family, `url(${file}) format('woff2')`, String(font.weight)];
}

function load(projectKey: string, font: Font) {
  const key =
    font.face.kind === 'asset'
      ? 'asset ' + font.face.asset.id + ' ' + font.face.asset.sha256
      : 'catalog ' +
        font.face.key +
        (typeof fontFiles[font.face.key as never] === 'object' ? ' ' + font.weight : '');
  let face = faces.get(key);
  if (!face) {
    face = source(projectKey, font)
      .then(([family, data, weight]) => new FontFace(family, data, { weight }).load())
      .then((loaded) => void document.fonts.add(loaded));
    // A failure may pass, so the next attempt starts again.
    face.catch(() => faces.delete(key));
    faces.set(key, face);
  }
  return face;
}

/** Resolves once every font is in document.fonts; rejects if one does not load. */
export async function loadFonts(projectKey: string, fonts: Font[]) {
  await Promise.all(fonts.map((font) => load(projectKey, font)));
}
