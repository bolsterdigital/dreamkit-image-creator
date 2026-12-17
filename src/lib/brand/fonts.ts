// The catalogue of open fonts a profile can name by key. Keys, families and weights
// follow Mycel's catalogue (`mycel@9ed44331`, packages/core/src/theme/fonts.ts), so
// a later import from Mycel or WordPress needs no translation. Every family is SIL
// OFL 1.1 and ships from the app's own origin (font-files.ts). Adding one is a
// product change: files, licence and this line together.
import type { DraftBrandProfile } from './profile.ts';

export type Font = DraftBrandProfile['typography']['heading'];

export interface CatalogueFont {
  /** The CSS family name, also the label in the brand management. */
  family: string;
  /** A variable font's weight range, or a static font's weights, each a file of its own. */
  weights: { min: number; max: number } | readonly number[];
}

export const FONTS = {
  inter: { family: 'Inter', weights: { min: 100, max: 900 } },
  // In Mycel a renamed subset of Source Serif 4; here the family itself, same key.
  'mycel-serif': { family: 'Source Serif 4', weights: { min: 200, max: 900 } },
  'open-sans': { family: 'Open Sans', weights: { min: 300, max: 800 } },
  rubik: { family: 'Rubik', weights: { min: 300, max: 900 } },
  roboto: { family: 'Roboto', weights: { min: 100, max: 900 } },
  raleway: { family: 'Raleway', weights: { min: 100, max: 900 } },
  'work-sans': { family: 'Work Sans', weights: { min: 100, max: 900 } },
  poppins: { family: 'Poppins', weights: [400, 500, 600, 700, 800] },
  quicksand: { family: 'Quicksand', weights: { min: 300, max: 700 } },
  gabarito: { family: 'Gabarito', weights: { min: 400, max: 900 } },
  'source-sans-3': { family: 'Source Sans 3', weights: { min: 200, max: 900 } },
  'zilla-slab': { family: 'Zilla Slab', weights: [400, 500, 600, 700] },
  'vesper-libre': { family: 'Vesper Libre', weights: [400, 500, 700] },
  // The brand of dreamkit.eu, the first organisation in the catalogue (item 17).
  'bricolage-grotesque': { family: 'Bricolage Grotesque', weights: { min: 200, max: 800 } },
  'funnel-sans': { family: 'Funnel Sans', weights: { min: 300, max: 800 } },
} as const satisfies Record<string, CatalogueFont>;

export type FontKey = keyof typeof FONTS;

export function isFontKey(key: string): key is FontKey {
  return Object.hasOwn(FONTS, key);
}

/** The weights a manager can choose: whole hundreds inside a variable range. */
export function weightsOf(key: FontKey): number[] {
  const { weights } = FONTS[key] as CatalogueFont;
  if (!('min' in weights)) return [...weights];
  const steps = [];
  for (let weight = Math.ceil(weights.min / 100) * 100; weight <= weights.max; weight += 100)
    steps.push(weight);
  return steps;
}

export function hasWeight(key: FontKey, weight: number) {
  return weightsOf(key).includes(weight);
}

/**
 * The family name the canvas draws with. An uploaded file gets a name of its own,
 * so two files with the same family name never stand in for each other.
 */
export function faceFamily(font: Font) {
  if (font.face.kind === 'asset') return 'dk-font-' + font.face.asset.id;
  return isFontKey(font.face.key) ? FONTS[font.face.key].family : font.family;
}

/** The largest font file a project can upload. */
export const maxFontBytes = 2 * 1024 * 1024;

/** An uploaded font as a profile may use it: no bytes, no licence text. */
export interface UploadedFont {
  id: string;
  sha256: string;
  family: string;
  weight: number;
}
