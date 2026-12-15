import assert from 'node:assert/strict';
import { test } from 'node:test';
import { draftBrandProfile, type DraftBrandProfile } from '../src/lib/brand/profile.ts';

// Contract probe only. All references represent already ingested synthetic bytes.
const logo = { id: 'mark', sha256: 'a'.repeat(64) };
const face = { id: 'display', sha256: 'b'.repeat(64) };
const heading = { family: 'Inter', weight: 700, face: { kind: 'catalog', key: 'inter' } };
const body = { ...heading, weight: 400 };
const primary = { background: '#123547', foreground: '#FFFFFF' };
const secondary = { background: '#FFFFFF', foreground: '#191933' };

function catalog(key: string, weight: number) {
  if (key !== 'inter') throw new Error('unknown font');
  return { family: 'Inter', weight, face: { kind: 'catalog', key } };
}

// Each case changes a required source field, not the parsed profile.
type Input = { background?: string; logo?: typeof logo };
const sources = {
  wordpress(input: Input) {
    const wp = {
      primary_color: input.background,
      primary_text_color: '#FFFFFF',
      heading_font_family: 'Inter',
      heading_font_weight: 700,
      body_font_family: 'Inter',
      body_font_weight: 400,
      custom_logo: input.logo,
    };
    return {
      colors: { primary: { background: wp.primary_color, foreground: wp.primary_text_color } },
      typography: {
        heading: catalog(wp.heading_font_family.toLowerCase(), wp.heading_font_weight),
        body: catalog(wp.body_font_family.toLowerCase(), wp.body_font_weight),
      },
      logo: wp.custom_logo,
    };
  },
  mycel(input: Input) {
    const theme = {
      palettes: {
        light: { primary: { ...primary, background: input.background }, accent: secondary },
      },
      headingFont: 'inter',
      headingWeight: 700,
      bodyFont: 'inter',
    };
    return {
      colors: { primary: theme.palettes.light.primary, secondary: theme.palettes.light.accent },
      typography: {
        heading: catalog(theme.headingFont, theme.headingWeight),
        body: catalog(theme.bodyFont, 400),
      },
      logo: input.logo,
    };
  },
  directus(input: Input) {
    const row = {
      bg: input.background,
      fg: '#FFFFFF',
      title_font: { family: 'Demo', weight: 700, face: { kind: 'asset', asset: face } },
      text_font: body,
      logo_file: input.logo,
    };
    return {
      colors: { primary: { background: row.bg, foreground: row.fg } },
      typography: { heading: row.title_font, body: row.text_font },
      logo: row.logo_file,
    };
  },
  manual(input: Input) {
    return {
      colors: { primary: { ...primary, background: input.background }, secondary },
      typography: { heading, body },
      logo: input.logo,
    };
  },
};

type Medium = 'image' | 'video' | 'slides';
function checkUsage(profile: DraftBrandProfile, medium: Medium, grants: Map<string, Medium[]>) {
  const keys = Object.values(profile.typography).map(({ face, weight }) =>
    face.kind === 'catalog' ? face.key + ':' + weight : face.asset.id + ':' + face.asset.sha256,
  );
  if (profile.logo) keys.push(profile.logo.id + ':' + profile.logo.sha256);
  for (const key of keys) {
    if (!grants.get(key)?.includes(medium)) throw new Error('missing grant for ' + key);
  }
}

for (const [source, map] of Object.entries(sources)) {
  test(source + ': publish only complete revisions with licensed assets', () => {
    const grants = new Map<string, Medium[]>([
      ['inter:400', ['image', 'video']],
      ['inter:700', ['image', 'video']],
      ['display:' + face.sha256, ['image', 'video']],
      ['mark:' + logo.sha256, ['image']],
    ]);
    const history: DraftBrandProfile[] = [];
    function publish(input: Input) {
      const profile = draftBrandProfile.parse({
        schema: 'dreamkit.brand-profile/draft-1',
        profileId: source + '-demo',
        name: 'Test',
        revision: history.length + 1,
        ...map(input),
      });
      checkUsage(profile, 'image', grants);
      history.push(profile);
      return profile;
    }
    const first = publish({ background: primary.background, logo });
    assert.deepEqual(first.colors.primary, primary);
    assert.deepEqual(first.logo, logo);
    assert.deepEqual(first.typography.body, body);
    assert.deepEqual(
      first.typography.heading,
      source === 'directus'
        ? { family: 'Demo', weight: 700, face: { kind: 'asset', asset: face } }
        : heading,
    );
    assert.deepEqual(
      first.colors.secondary,
      source === 'manual' || source === 'mycel' ? secondary : undefined,
    );
    assert.throws(() => checkUsage(first, 'video', grants), /missing grant for mark/);
    assert.throws(() => publish({ logo }), /background/);
    assert.throws(
      () => publish({ background: primary.background, logo: { ...logo, sha256: 'c'.repeat(64) } }),
      /missing grant for mark/,
    );
    assert.deepEqual(history, [first]);
    const next = publish({ background: '#111111' });
    assert.equal(first.profileId, next.profileId);
    assert.deepEqual([first.revision, next.revision], [1, 2]);
    assert.equal(first.colors.primary.background, primary.background);
    assert.equal(next.colors.primary.background, '#111111');
    assert.equal(next.logo, undefined);
    checkUsage(next, 'video', grants);
    assert.throws(
      () => checkUsage(next, 'slides', grants),
      source === 'directus' ? /missing grant for display/ : /missing grant for inter:700/,
    );
  });
}
