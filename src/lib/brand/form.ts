// The profile form, read the same way in the browser (preview, contrast) and on
// the server (which decides). Field names: name, primary.background,
// primary.foreground, useSecondary, secondary.*, heading.font, heading.weight,
// body.font, body.weight. A font is `catalog:<key>` or `upload:<family>`.
import type { LogoChoice } from './logo.ts';
import { FONTS, isFontKey, weightsOf, type Font, type UploadedFont } from './fonts.ts';
import { nl } from '../i18n/nl.ts';
import { compose, problem, schemaProblems, type BrandContent } from './publish.ts';

export type FormValues = Record<string, string>;

/**
 * Whether a text holds a control character: invisible, and NUL is refused by
 * Postgres in any text. `lines` allows the tab and line breaks of a text area.
 */
export function hasControl(text: string, { lines = false } = {}) {
  return (lines ? /[\0-\x08\x0b\x0c\x0e-\x1f\x7f]/ : /[\0-\x1f\x7f]/).test(text);
}

/** A whole number as a form of this app sends it: digits only, within a Postgres integer. */
export function wholeNumber(value: unknown): number | undefined {
  if (typeof value !== 'string' || !/^[0-9]{1,10}$/.test(value)) return undefined;
  const number = Number(value);
  return number <= 2_147_483_647 ? number : undefined;
}

/** `#123547` in capitals, as the fixtures and the contract examples write it. */
export function hex(value: string | undefined) {
  const text = (value ?? '').trim();
  return (/^[0-9a-f]{6}$/i.test(text) ? '#' + text : text).toUpperCase();
}

export function choiceOf(font: Font) {
  return font.face.kind === 'catalog' ? 'catalog:' + font.face.key : 'upload:' + font.family;
}

/** The weights a choice offers: the catalogue's, or the uploaded files of that family. */
export function weightsFor(choice: string, uploads: readonly UploadedFont[]): number[] {
  const [kind, ...rest] = choice.split(':');
  const name = rest.join(':');
  if (kind === 'upload')
    return uploads
      .filter((font) => font.family.toLowerCase() === name.toLowerCase())
      .map((font) => font.weight)
      .sort((a, b) => a - b);
  return isFontKey(name) ? weightsOf(name) : [];
}

/** The uploaded families, each once, in the spelling of their first file. */
export function uploadedFamilies(uploads: readonly UploadedFont[]) {
  const families = new Map<string, string>();
  for (const { family } of uploads)
    if (!families.has(family.toLowerCase())) families.set(family.toLowerCase(), family);
  return [...families.values()];
}

export function fontFrom(choice: string, weight: number, uploads: readonly UploadedFont[]): Font {
  const [kind, ...rest] = choice.split(':');
  const name = rest.join(':');
  if (kind === 'upload') {
    const file = uploads.find(
      (font) => font.family.toLowerCase() === name.toLowerCase() && font.weight === weight,
    );
    if (file)
      return {
        family: file.family,
        weight,
        face: { kind: 'asset', asset: { id: file.id, sha256: file.sha256 } },
      };
    // No such file: the schema refuses this reference, at the font field.
    return { family: name, weight, face: { kind: 'asset', asset: { id: '-', sha256: '-' } } };
  }
  const family = isFontKey(name) ? FONTS[name].family : name;
  return { family, weight, face: { kind: 'catalog', key: name } };
}

export function valuesOf(content: BrandContent): FormValues {
  const { primary, secondary } = content.colors;
  const { heading, body } = content.typography;
  return {
    name: content.name,
    logo: content.logo?.id ?? '',
    'primary.background': primary.background,
    'primary.foreground': primary.foreground,
    ...(secondary
      ? {
          useSecondary: 'on',
          'secondary.background': secondary.background,
          'secondary.foreground': secondary.foreground,
        }
      : { 'secondary.background': '#FFFFFF', 'secondary.foreground': '#191933' }),
    'heading.font': choiceOf(heading),
    'heading.weight': String(heading.weight),
    'body.font': choiceOf(body),
    'body.weight': String(body.weight),
  };
}

export function readContent(
  values: FormValues,
  uploads: readonly UploadedFont[],
  logos: readonly LogoChoice[] = [],
) {
  const pair = (prefix: string) => ({
    background: hex(values[prefix + '.background']),
    foreground: hex(values[prefix + '.foreground']),
  });
  const font = (role: string) =>
    fontFrom(values[role + '.font'] ?? '', Number(values[role + '.weight']), uploads);
  const content: BrandContent = {
    name: (values.name ?? '').trim(),
    colors: {
      primary: pair('primary'),
      ...(values.useSecondary ? { secondary: pair('secondary') } : {}),
    },
    typography: { heading: font('heading'), body: font('body') },
  };
  if (values.logo) {
    const logo = logos.find(({ id }) => id === values.logo);
    content.logo = logo ? { id: logo.id, sha256: logo.sha256 } : { id: '-', sha256: '-' };
  }
  const problems = schemaProblems(compose('profile', 1, content));
  if (hasControl(content.name) && !problems.some(({ field }) => field === 'naam'))
    problems.unshift(problem('naam', nl.brand.problems.control));
  return { content, problems };
}

/** The text fields of a posted form, to show it again with its problems. */
export function formValues(data: FormData): FormValues {
  return Object.fromEntries(
    [...data].filter((entry): entry is [string, string] => typeof entry[1] === 'string'),
  );
}
