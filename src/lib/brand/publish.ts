// The rules for publishing a brand revision. The form uses them to answer at once,
// the server to decide. Limits of this version (open catalogue fonts or the
// project's own uploaded files and logos) live here, next to the schema, so later
// sources keep the same contract.
import { nl } from '../i18n/nl.ts';
import { contrast, formatRatio, minimumContrast } from './contrast.ts';
import { FONTS, hasWeight, isFontKey, type Font, type UploadedFont } from './fonts.ts';
import type { LogoRef } from './logo.ts';
import { draftBrandProfile, type DraftBrandProfile } from './profile.ts';

export type BrandContent = Pick<DraftBrandProfile, 'name' | 'colors' | 'typography' | 'logo'>;

/** A problem at a form field: `field` is the id of its input. */
export interface Problem {
  field: string;
  label: string;
  text: string;
}

const text = nl.brand.problems;
const labels: Record<string, string> = nl.brand.fieldLabels;
export const problem = (field: string, message: string): Problem => ({
  field,
  label: labels[field] ?? nl.brand.fieldLabels.profile,
  text: message,
});

export function compose(profileId: string, revision: number, content: BrandContent) {
  return { schema: 'dreamkit.brand-profile/draft-1', profileId, revision, ...content } as const;
}

/** Only the parts a manager edits; identity and revision stay out of a comparison. */
function contentOf({ name, colors, typography, logo }: Partial<DraftBrandProfile>) {
  return { name, colors, typography, logo };
}

/** JSON with sorted keys: jsonb does not keep the order a value was written in. */
function canonical(value: unknown): string {
  if (Array.isArray(value)) return '[' + value.map(canonical).join(',') + ']';
  if (value && typeof value === 'object')
    return (
      '{' +
      Object.entries(value)
        .filter(([, item]) => item !== undefined)
        .sort(([a], [b]) => (a < b ? -1 : 1))
        .map(([key, item]) => JSON.stringify(key) + ':' + canonical(item))
        .join(',') +
      '}'
    );
  return JSON.stringify(value);
}

export function sameContent(a: Partial<DraftBrandProfile>, b: Partial<DraftBrandProfile>) {
  return canonical(contentOf(a)) === canonical(contentOf(b));
}

function fieldOf(path: PropertyKey[]) {
  const [first, second, third] = path.map(String);
  if (first === 'name') return 'naam';
  if (first === 'colors') return `${second}-${third ?? 'background'}`;
  if (first === 'typography') return `${second}-${third === 'weight' ? 'weight' : 'font'}`;
  if (first === 'logo') return 'logo';
  return 'profile';
}

/** Whether the document is a draft-1 profile, with each problem at its field. */
export function schemaProblems(document: unknown): Problem[] {
  const { error } = draftBrandProfile.safeParse(document);
  const problems = new Map<string, Problem>();
  for (const { path } of error?.issues ?? []) {
    const field = fieldOf(path);
    if (problems.has(field)) continue;
    const message =
      field === 'naam'
        ? (document as { name?: string }).name?.trim()
          ? text.nameLong
          : text.nameEmpty
        : field.endsWith('ground')
          ? text.color
          : field.endsWith('-font') || field.endsWith('-weight')
            ? text.font
            : text.invalid;
    problems.set(field, problem(field, message));
  }
  return [...problems.values()];
}

export function contrastNote(background: string, foreground: string) {
  const ratio = contrast(background, foreground);
  return { ok: ratio >= minimumContrast, text: nl.brand.contrast(formatRatio(ratio), ratio) };
}

function fontProblem(font: Font, uploads: readonly UploadedFont[]) {
  const { face, family, weight } = font;
  if (face.kind === 'catalog') {
    if (!isFontKey(face.key) || FONTS[face.key].family !== family) return text.fontUnknown;
    if (!hasWeight(face.key, weight)) return text.weightMissing(weight);
    return;
  }
  const file = uploads.find(({ id }) => id === face.asset.id);
  if (!file || file.sha256 !== face.asset.sha256) return text.fontForeign;
  if (file.family !== family || file.weight !== weight) return text.weightMissing(weight);
}

/**
 * Everything that stands in the way of publishing this document as the next
 * revision. `uploads` are the fonts of the same project, `previous` the latest
 * published revision.
 */
export function publishProblems(
  document: unknown,
  {
    uploads,
    previous,
    logos = [],
  }: { uploads: readonly UploadedFont[]; previous?: DraftBrandProfile; logos?: readonly LogoRef[] },
): Problem[] {
  const invalid = schemaProblems(document);
  if (invalid.length) return invalid;
  const profile = document as DraftBrandProfile;
  const problems: Problem[] = [];
  for (const pair of ['primary', 'secondary'] as const) {
    const colors = profile.colors[pair];
    if (!colors) continue;
    const note = contrastNote(colors.background, colors.foreground);
    if (!note.ok) problems.push(problem(`${pair}-background`, note.text));
  }
  for (const role of ['heading', 'body'] as const) {
    const message = fontProblem(profile.typography[role], uploads);
    if (message) problems.push(problem(`${role}-font`, message));
  }
  if (
    profile.logo &&
    !logos.some((logo) => logo.id === profile.logo?.id && logo.sha256 === profile.logo?.sha256)
  )
    problems.push(problem('logo', text.logo));
  if (previous && sameContent(profile, previous))
    problems.push(problem('profile', text.unchanged(previous.revision)));
  return problems;
}

function fontName(font: Font) {
  return `${font.family} ${font.weight}` + (font.face.kind === 'asset' ? nl.brand.ownFile : '');
}

/** What publishing changes, in words: "Hoofdkleuren, achtergrond: #123547 → #0E2A38". */
export function changes(before: BrandContent, after: BrandContent): string[] {
  const lines: string[] = [];
  const add = (field: string, from: string | undefined, to: string | undefined) => {
    if (from === to) return;
    const missing = nl.brand.none;
    lines.push(`${labels[field]}: ${from ?? missing} → ${to ?? missing}`);
  };
  add('naam', before.name, after.name);
  for (const pair of ['primary', 'secondary'] as const)
    for (const part of ['background', 'foreground'] as const)
      add(
        `${pair}-${part}`,
        before.colors[pair]?.[part].toUpperCase(),
        after.colors[pair]?.[part].toUpperCase(),
      );
  for (const role of ['heading', 'body'] as const) {
    const [from, to] = [before.typography[role], after.typography[role]];
    const name = [fontName(from), fontName(to)];
    if (name[0] === name[1] && canonical(from) !== canonical(to)) name[1] += nl.brand.otherFile;
    add(`${role}-font`, name[0], name[1]);
  }
  if (before.logo?.id !== after.logo?.id)
    lines.push(
      after.logo ? (before.logo ? 'Logo gewijzigd' : 'Logo toegevoegd') : 'Logo verwijderd',
    );
  return lines;
}
