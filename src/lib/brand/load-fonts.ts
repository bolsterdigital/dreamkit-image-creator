import { fontFiles } from './font-files.ts';
import { FONTS, isFontKey, type CatalogueFont, type Font } from './fonts.ts';
import { loadFonts as loadResolvedFonts, type FontSource } from '@dreamkit/image-editor/fonts';
export { failureOf, FontsFailed, type FontFailure } from '@dreamkit/image-editor/fonts';

export async function resolveFont(projectKey: string, font: Font): Promise<FontSource> {
  if (font.face.kind === 'asset') {
    const response = await fetch(
      `/projects/${encodeURIComponent(projectKey)}/fonts/${font.face.asset.id}`,
    );
    if (!response.ok) throw new Error('font ' + response.status);
    return { bytes: await response.arrayBuffer(), weight: String(font.weight) };
  }
  const { key } = font.face;
  if (!isFontKey(key)) throw new Error('unknown font');
  const files = fontFiles[key];
  const { weights } = FONTS[key] as CatalogueFont;
  if (typeof files === 'string' && 'min' in weights)
    return { url: files, weight: `${weights.min} ${weights.max}` };
  const file = typeof files === 'object' ? files[font.weight] : undefined;
  if (!file) throw new Error('missing weight');
  return { url: file, weight: String(font.weight) };
}

export function loadFonts(projectKey: string, fonts: Font[]) {
  return loadResolvedFonts((font) => resolveFont(projectKey, font), fonts);
}
