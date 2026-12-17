// The files of the open catalogue (fonts.ts), from Fontsource: the Latin subset,
// served from the app's own origin. Vite gives each file a hashed address.
// Licences per family: docs/reference/brand-profile.md.
import type { FontKey } from './fonts.ts';
import inter from '@fontsource-variable/inter/files/inter-latin-wght-normal.woff2?url';
import sourceSerif4 from '@fontsource-variable/source-serif-4/files/source-serif-4-latin-wght-normal.woff2?url';
import openSans from '@fontsource-variable/open-sans/files/open-sans-latin-wght-normal.woff2?url';
import rubik from '@fontsource-variable/rubik/files/rubik-latin-wght-normal.woff2?url';
import roboto from '@fontsource-variable/roboto/files/roboto-latin-wght-normal.woff2?url';
import raleway from '@fontsource-variable/raleway/files/raleway-latin-wght-normal.woff2?url';
import workSans from '@fontsource-variable/work-sans/files/work-sans-latin-wght-normal.woff2?url';
import quicksand from '@fontsource-variable/quicksand/files/quicksand-latin-wght-normal.woff2?url';
import gabarito from '@fontsource-variable/gabarito/files/gabarito-latin-wght-normal.woff2?url';
import sourceSans3 from '@fontsource-variable/source-sans-3/files/source-sans-3-latin-wght-normal.woff2?url';
import bricolageGrotesque from '@fontsource-variable/bricolage-grotesque/files/bricolage-grotesque-latin-wght-normal.woff2?url';
import funnelSans from '@fontsource-variable/funnel-sans/files/funnel-sans-latin-wght-normal.woff2?url';
import poppins400 from '@fontsource/poppins/files/poppins-latin-400-normal.woff2?url';
import poppins500 from '@fontsource/poppins/files/poppins-latin-500-normal.woff2?url';
import poppins600 from '@fontsource/poppins/files/poppins-latin-600-normal.woff2?url';
import poppins700 from '@fontsource/poppins/files/poppins-latin-700-normal.woff2?url';
import poppins800 from '@fontsource/poppins/files/poppins-latin-800-normal.woff2?url';
import zillaSlab400 from '@fontsource/zilla-slab/files/zilla-slab-latin-400-normal.woff2?url';
import zillaSlab500 from '@fontsource/zilla-slab/files/zilla-slab-latin-500-normal.woff2?url';
import zillaSlab600 from '@fontsource/zilla-slab/files/zilla-slab-latin-600-normal.woff2?url';
import zillaSlab700 from '@fontsource/zilla-slab/files/zilla-slab-latin-700-normal.woff2?url';
import vesperLibre400 from '@fontsource/vesper-libre/files/vesper-libre-latin-400-normal.woff2?url';
import vesperLibre500 from '@fontsource/vesper-libre/files/vesper-libre-latin-500-normal.woff2?url';
import vesperLibre700 from '@fontsource/vesper-libre/files/vesper-libre-latin-700-normal.woff2?url';

/** One file for a variable family, or a file per weight. */
export const fontFiles: Record<FontKey, string | Record<number, string>> = {
  inter: inter,
  'mycel-serif': sourceSerif4,
  'open-sans': openSans,
  rubik: rubik,
  roboto: roboto,
  raleway: raleway,
  'work-sans': workSans,
  quicksand: quicksand,
  gabarito: gabarito,
  'source-sans-3': sourceSans3,
  'bricolage-grotesque': bricolageGrotesque,
  'funnel-sans': funnelSans,
  poppins: { 400: poppins400, 500: poppins500, 600: poppins600, 700: poppins700, 800: poppins800 },
  'zilla-slab': { 400: zillaSlab400, 500: zillaSlab500, 600: zillaSlab600, 700: zillaSlab700 },
  'vesper-libre': { 400: vesperLibre400, 500: vesperLibre500, 700: vesperLibre700 },
};
