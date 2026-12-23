import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readDestinations } from '../src/lib/server/destinations.ts';
import { readRegistry } from '../src/lib/server/projects.ts';
import { composeSetting } from './support/compose.ts';
import { projectsJson } from './support/issuer.ts';

// The rehearsal of the staging proof (e2e/staging/editor.ts) starts the app with
// these two values, so a change in Compose that breaks them shows up here.
test('Compose on staging carries the registry of the tests and destinations that fit it', () => {
  const env = {
    IMAGE_CREATOR_PROJECTS: composeSetting('IMAGE_CREATOR_PROJECTS'),
    IMAGE_CREATOR_DESTINATIONS: composeSetting('IMAGE_CREATOR_DESTINATIONS'),
  };
  assert.deepEqual(JSON.parse(env.IMAGE_CREATOR_PROJECTS), JSON.parse(projectsJson));
  const destinations = readDestinations(env, readRegistry(env)!.projects);
  // Every address staging may send an image to: one WordPress site, which the
  // staging proof also uses (e2e/staging/run.ts).
  assert.deepEqual(Object.fromEntries(destinations), {
    'pilot-collectie': [{ name: 'Wortelschot', origin: 'https://wortelschot.staging.dreamkit.eu' }],
  });
});

test('a setting ends at whatever key follows it, and a missing one stops', () => {
  const compose = `services:
  app:
    environment:
      FIRST: >-
        {"a":
          1}
      PLAIN: 'x'
      LAST: >-
        [1,
        2]
    depends_on:
      db:
        condition: service_healthy
`;
  assert.equal(composeSetting('FIRST', compose), '{"a": 1}');
  assert.equal(composeSetting('LAST', compose), '[1, 2]');
  for (const name of ['PLAIN', 'MISSING'])
    assert.throws(() => composeSetting(name, compose), new RegExp(`${name} staat niet`));
});
