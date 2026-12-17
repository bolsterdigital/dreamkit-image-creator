// Loads the fonts of profiles into document.fonts before the canvas draws: only
// the families and weights the profiles name. A catalogue font comes from the
// app's own origin; an uploaded font from the project, checked against the hash
// in the profile. Each face loads once per page.
//
// The server only checks the first bytes of an uploaded file, so the real test
// is here: a file the browser cannot read fails as `unreadable`, and that answer
// stays for the page. Anything else (a lost connection, a changed file) fails as
// `unavailable`, and the next attempt fetches again.
import { fontFiles } from './font-files.ts';
import { FONTS, faceFamily, isFontKey, type CatalogueFont, type Font } from './fonts.ts';

const faces = new Map<string, Promise<void>>();

export type FontFailure = 'unreadable' | 'unavailable';

/** The fonts that did not load, each with the reason; the others are in document.fonts. */
export class FontsFailed extends Error {
  constructor(readonly failures: { font: Font; kind: FontFailure }[]) {
    super('fonts failed');
  }
}

class Unreadable extends Error {}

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
      .then(([family, data, weight]) => {
        const loading = new FontFace(family, data, { weight }).load();
        // Bytes in hand that match the profile: only the file itself can fail.
        return typeof data === 'string'
          ? loading
          : loading.catch(() => Promise.reject(new Unreadable()));
      })
      .then((loaded) => void document.fonts.add(loaded));
    // Any other failure may pass, so the next attempt starts again.
    face.catch((cause) => cause instanceof Unreadable || faces.delete(key));
    faces.set(key, face);
  }
  return face;
}

/** Resolves once every font is in document.fonts; rejects with FontsFailed if one does not load. */
export async function loadFonts(projectKey: string, fonts: Font[]) {
  const results = await Promise.allSettled(fonts.map((font) => load(projectKey, font)));
  const failures: FontsFailed['failures'] = [];
  results.forEach((result, index) => {
    if (result.status === 'rejected')
      failures.push({
        font: fonts[index]!,
        kind: result.reason instanceof Unreadable ? 'unreadable' : 'unavailable',
      });
  });
  if (failures.length) throw new FontsFailed(failures);
}

/** Why fonts did not load: `unreadable` if a file is, otherwise `unavailable`. */
export function failureOf(cause: unknown): FontFailure {
  return cause instanceof FontsFailed && cause.failures.some(({ kind }) => kind === 'unreadable')
    ? 'unreadable'
    : 'unavailable';
}
