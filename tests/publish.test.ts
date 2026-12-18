import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { contrast, formatRatio } from '../src/lib/brand/contrast.ts';
import { hasControl, readContent, valuesOf, wholeNumber } from '../src/lib/brand/form.ts';
import { FONTS, hasWeight, weightsOf, type UploadedFont } from '../src/lib/brand/fonts.ts';
import type { DraftBrandProfile } from '../src/lib/brand/profile.ts';
import { changes, publishProblems } from '../src/lib/brand/publish.ts';

const fixture = (name: string): DraftBrandProfile =>
  JSON.parse(readFileSync(new URL(`../fixtures/brands/${name}.json`, import.meta.url), 'utf8'));
const atelier = fixture('pilot-atelier');
const next = (changes: Partial<DraftBrandProfile>) => ({ ...atelier, revision: 2, ...changes });
const upload: UploadedFont = {
  id: 'font-0123456789abcdef',
  sha256: 'c'.repeat(64),
  family: 'Merk Sans',
  weight: 700,
};
const problems = (document: unknown, uploads: UploadedFont[] = [], previous = atelier) =>
  publishProblems(document, { uploads, previous }).map(({ field, text }) => `${field}: ${text}`);

test('contrast follows WCAG and never rounds a failure up to 4,5:1', () => {
  assert.equal(formatRatio(contrast('#FFFFFF', '#000000')), '21,0:1');
  assert.equal(formatRatio(contrast('#767676', '#FFFFFF')), '4,5:1');
  assert.ok(contrast('#767676', '#FFFFFF') >= 4.5);
  assert.ok(contrast('#777777', '#FFFFFF') < 4.5);
  assert.equal(formatRatio(contrast('#777777', '#FFFFFF')), '4,4:1');
  // The order of the two colours does not matter.
  assert.equal(contrast('#123547', '#FFFFFF'), contrast('#FFFFFF', '#123547'));
});

test('every colour pair needs at least 4,5:1', () => {
  const above = { background: '#767676', foreground: '#FFFFFF' };
  const below = { background: '#777777', foreground: '#FFFFFF' };
  assert.deepEqual(problems(next({ colors: { primary: above } })), []);
  assert.deepEqual(problems(next({ colors: { primary: below } })), [
    'primary-background: Contrast 4,4:1, te laag: minimaal 4,5:1',
  ]);
  assert.deepEqual(problems(next({ colors: { primary: above, secondary: below } })), [
    'secondary-background: Contrast 4,4:1, te laag: minimaal 4,5:1',
  ]);
});

test('a catalogue font needs a known key, its own family name and a weight it has', () => {
  const heading = atelier.typography.heading;
  const with_ = (font: object) =>
    next({ typography: { ...atelier.typography, heading: { ...heading, ...font } } });
  assert.deepEqual(problems(with_({ face: { kind: 'catalog', key: 'comic-sans' } })), [
    'heading-font: Dit lettertype staat niet in de lijst.',
  ]);
  assert.deepEqual(problems(with_({ family: 'Raleway' })), [
    'heading-font: Dit lettertype staat niet in de lijst.',
  ]);
  const poppins = { family: 'Poppins', face: { kind: 'catalog', key: 'poppins' } };
  assert.deepEqual(problems(with_({ ...poppins, weight: 300 })), [
    'heading-font: Dit lettertype heeft geen gewicht 300.',
  ]);
  assert.deepEqual(problems(with_({ ...poppins, weight: 800 })), []);
});

test('an uploaded font must be a file of this project, with its own family and weight', () => {
  const asset = {
    family: 'Merk Sans',
    weight: 700,
    face: { kind: 'asset', asset: { id: upload.id, sha256: upload.sha256 } },
  };
  const document = next({ typography: { ...atelier.typography, heading: asset as never } });
  assert.deepEqual(problems(document, [upload]), []);
  assert.deepEqual(problems(document, []), [
    'heading-font: Dit lettertype hoort niet bij dit project.',
  ]);
  assert.deepEqual(problems(document, [{ ...upload, sha256: 'd'.repeat(64) }]), [
    'heading-font: Dit lettertype hoort niet bij dit project.',
  ]);
  assert.deepEqual(problems(document, [{ ...upload, weight: 400 }]), [
    'heading-font: Dit lettertype heeft geen gewicht 700.',
  ]);
});

test('unknown logo, and nothing to publish without a change', () => {
  const logo = { id: 'logo', sha256: 'a'.repeat(64) };
  assert.deepEqual(problems(next({ logo })), [
    'logo: Dit logo is niet beschikbaar voor dit project.',
  ]);
  assert.deepEqual(problems(next({})), ['profile: Er is niets veranderd sinds revisie 1.']);
  // Key order is not a change: jsonb keeps its own order.
  const reverse = (value: unknown): unknown =>
    value && typeof value === 'object'
      ? Object.fromEntries(
          Object.entries(value)
            .reverse()
            .map(([k, v]) => [k, reverse(v)]),
        )
      : value;
  assert.deepEqual(problems(reverse(next({}))), [
    'profile: Er is niets veranderd sinds revisie 1.',
  ]);
  assert.deepEqual(problems(next({ name: 'Ander' })), []);
});

test('a document that is not draft-1 names the field', () => {
  assert.deepEqual(problems(next({ name: ' ' })), ['naam: Vul een naam in.']);
  assert.deepEqual(
    problems(next({ colors: { primary: { background: 'blauw', foreground: '#FFFFFF' } } })),
    ['primary-background: Gebruik een hexwaarde zoals #123547.'],
  );
});

test('the form reads back what it showed, and capitals for colours', () => {
  const values = valuesOf(atelier);
  assert.deepEqual(readContent(values, []).content, {
    name: atelier.name,
    colors: atelier.colors,
    typography: atelier.typography,
  });
  const read = readContent(
    {
      ...values,
      'primary.background': '0e2a38',
      useSecondary: 'on',
      'secondary.background': '#ffffff',
      'secondary.foreground': '#191933',
      'heading.font': 'upload:merk sans',
    },
    [upload],
  );
  assert.deepEqual(read.problems, []);
  assert.equal(read.content.colors.primary.background, '#0E2A38');
  assert.deepEqual(read.content.colors.secondary, { background: '#FFFFFF', foreground: '#191933' });
  assert.deepEqual(read.content.typography.heading, {
    family: 'Merk Sans',
    weight: 700,
    face: { kind: 'asset', asset: { id: upload.id, sha256: upload.sha256 } },
  });
  // A family without a file at that weight is no font at all.
  const missing = readContent(
    { ...values, 'heading.font': 'upload:Merk Sans', 'heading.weight': '400' },
    [upload],
  );
  assert.deepEqual(
    missing.problems.map(({ field }) => field),
    ['heading-font'],
  );
});

test('a form value that no page sends is no number, and a name has no invisible characters', () => {
  assert.equal(wholeNumber('12'), 12);
  assert.equal(wholeNumber('0'), 0);
  assert.equal(wholeNumber('2147483647'), 2_147_483_647);
  for (const value of [
    'abc',
    '',
    '1.5',
    '-1',
    '1e3',
    ' 1',
    '0x1',
    '2147483648',
    '9999999999',
    undefined,
    7,
  ])
    assert.equal(wholeNumber(value), undefined, String(value));
  assert.equal(hasControl('Merk Sans'), false);
  assert.equal(hasControl('Merk\0Sans'), true);
  assert.equal(hasControl('Merk\tSans'), true);
  assert.equal(hasControl('regel een\nregel twee', { lines: true }), false);
  assert.equal(hasControl('regel\0', { lines: true }), true);
  const read = readContent({ ...valuesOf(atelier), name: 'Atelier\0' }, []);
  assert.deepEqual(
    read.problems.map(({ field, text }) => `${field}: ${text}`),
    ['naam: Deze tekst bevat een onzichtbaar teken. Typ hem opnieuw.'],
  );
});

test('the change list says what changes, in words', () => {
  const after = {
    ...atelier,
    name: 'Atelier',
    colors: { primary: { background: '#0E2A38', foreground: '#FFFFFF' } },
    typography: {
      ...atelier.typography,
      heading: {
        family: 'Raleway',
        weight: 700,
        face: { kind: 'catalog' as const, key: 'raleway' },
      },
    },
  };
  assert.deepEqual(changes(atelier, after), [
    'Naam: Proefatelier → Atelier',
    'Hoofdkleuren, achtergrond: #123547 → #0E2A38',
    'Lettertype titel: Inter 700 → Raleway 700',
  ]);
});

test('the catalogue follows Mycel and adds the two Dreamkit families', () => {
  assert.equal(Object.keys(FONTS).length, 15);
  assert.equal(FONTS['mycel-serif'].family, 'Source Serif 4');
  assert.deepEqual(weightsOf('vesper-libre'), [400, 500, 700]);
  assert.deepEqual(weightsOf('bricolage-grotesque'), [200, 300, 400, 500, 600, 700, 800]);
  assert.equal(hasWeight('funnel-sans', 800), true);
  assert.equal(hasWeight('funnel-sans', 900), false);
});
