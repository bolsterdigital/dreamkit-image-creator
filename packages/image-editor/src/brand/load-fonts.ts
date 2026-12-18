import type { DraftBrandProfile } from './profile.ts';

export type Font = DraftBrandProfile['typography']['heading'];
export type FontFailure = 'unreadable' | 'unavailable';
export type FontFamilies = { heading: string; body: string };
/** The host supplies authorised bytes for uploaded fonts or its own static catalogue URL. */
export type FontSource = { bytes: ArrayBuffer; weight: string } | { url: string; weight: string };
export type FontResolver = (font: Font) => Promise<FontSource>;

const faces = new Map<string, Promise<string>>();

export class FontsFailed extends Error {
  constructor(readonly failures: { font: Font; kind: FontFailure }[]) {
    super('fonts failed');
  }
}
class Unreadable extends Error {}

export async function sha256(bytes: ArrayBuffer) {
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
  return Array.from(digest, (byte) => byte.toString(16).padStart(2, '0')).join('');
}

async function load(resolve: FontResolver, font: Font) {
  const source = await resolve(font);
  const identity =
    'bytes' in source ? await sha256(source.bytes) : new URL(source.url, document.baseURI).href;
  if (font.face.kind === 'asset' && identity !== font.face.asset.sha256)
    throw new Error('font changed');
  const reference =
    font.face.kind === 'asset' ? 'dk-font-' + font.face.asset.id : 'dk-catalog-' + font.face.key;
  const key = JSON.stringify([reference, identity, source.weight]);
  let face = faces.get(key);
  if (!face) {
    // The family used by canvas must distinguish actual sources, even when two
    // hosts use the same catalogue key or uploaded family name.
    const family = reference + '-' + (await sha256(new TextEncoder().encode(key).buffer));
    face = faces.get(key);
    if (!face) {
      face = new FontFace(
        family,
        'bytes' in source ? source.bytes : `url(${JSON.stringify(identity)})`,
        { weight: source.weight },
      )
        .load()
        .catch((cause) => {
          throw 'bytes' in source ? new Unreadable() : cause;
        })
        .then((loaded) => {
          document.fonts.add(loaded);
          return family;
        });
      faces.set(key, face);
      face.catch((cause) => {
        if (!(cause instanceof Unreadable)) faces.delete(key);
      });
    }
  }
  return face;
}

/** Resolves the exact canvas families in input order once every face is loaded. */
export async function loadFonts(resolve: FontResolver, fonts: Font[]) {
  const results = await Promise.allSettled(fonts.map((font) => load(resolve, font)));
  const failures: FontsFailed['failures'] = [];
  const families: string[] = [];
  results.forEach((result, index) => {
    if (result.status === 'fulfilled') families.push(result.value);
    else
      failures.push({
        font: fonts[index]!,
        kind: result.reason instanceof Unreadable ? 'unreadable' : 'unavailable',
      });
  });
  if (failures.length) throw new FontsFailed(failures);
  return families;
}

export function failureOf(cause: unknown): FontFailure {
  return cause instanceof FontsFailed && cause.failures.some(({ kind }) => kind === 'unreadable')
    ? 'unreadable'
    : 'unavailable';
}
