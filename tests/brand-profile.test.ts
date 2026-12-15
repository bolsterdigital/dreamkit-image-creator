import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { draftBrandProfile } from '../src/lib/brand/profile.ts';

const examples = ['pilot-atelier', 'pilot-atelier-campagne', 'pilot-collectie'].map((name) =>
  JSON.parse(readFileSync(new URL(`../fixtures/brands/${name}.json`, import.meta.url), 'utf8')),
);

test('site and standalone projects publish the same structure', () => {
  for (const profile of examples) {
    assert.deepEqual(draftBrandProfile.parse(profile), profile);
  }
});

test('rejects unknown versions and client-supplied connector settings', () => {
  const profile = examples[0];
  assert.equal(draftBrandProfile.safeParse({ ...profile, schema: 'unknown' }).success, false);
  assert.equal(
    draftBrandProfile.safeParse({ ...profile, sourceUrl: 'https://example.test' }).success,
    false,
  );
  assert.equal(draftBrandProfile.safeParse({ ...profile, logo: { id: 'logo' } }).success, false);
});
