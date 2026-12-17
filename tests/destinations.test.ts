import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readDestinations } from '../src/lib/server/destinations.ts';
import { projects } from './support/issuer.ts';

const read = (value?: unknown) =>
  readDestinations(
    { IMAGE_CREATOR_DESTINATIONS: typeof value === 'object' ? JSON.stringify(value) : undefined },
    projects,
  );
const atelier = { name: 'Atelier', origin: 'https://atelier.example' };

test('each project gets its own destinations, and none without the setting', () => {
  const shared = 'https://beheer.example';
  const destinations = read({
    'pilot-atelier': [atelier, { name: 'Atelier in Mycel', origin: shared, site: 'atelier' }],
    'pilot-collectie': [{ name: 'Collectie', origin: shared, site: 'collectie' }],
  });
  assert.deepEqual(
    destinations.get('pilot-atelier')?.map(({ name }) => name),
    ['Atelier', 'Atelier in Mycel'],
  );
  assert.deepEqual(destinations.get('pilot-collectie'), [
    { name: 'Collectie', origin: shared, site: 'collectie' },
  ]);
  assert.equal(destinations.get('onbekend'), undefined);
  assert.equal(read().size, 0);
});

test('only an exact https origin is accepted, or http on localhost', () => {
  const accepts = (origin: string) => {
    try {
      return read({ 'pilot-atelier': [{ ...atelier, origin }] }).size === 1;
    } catch (error) {
      assert.match(
        String(error),
        /IMAGE_CREATOR_DESTINATIONS is invalid\. pilot-atelier\.0\.origin/,
      );
      return false;
    }
  };
  for (const origin of [
    'https://atelier.example',
    'https://atelier.example:8443',
    'http://localhost:4291',
  ])
    assert.equal(accepts(origin), true, origin);
  for (const origin of [
    '*',
    'null',
    '',
    'atelier.example',
    'https://*.example',
    'https://atelier.example/',
    'https://atelier.example/wp-admin',
    'https://atelier.example:443',
    'https://Atelier.example',
    'https://naam:geheim@atelier.example',
    'http://atelier.example',
    'http://localhost.example',
    'http://127.0.0.1:4291',
    'ftp://localhost',
    'file:///tmp',
    'javascript:alert(1)',
  ])
    assert.equal(accepts(origin), false, origin);
});

test('a mistake names the variable and the place', () => {
  for (const [value, message] of [
    ['', 'is not JSON'],
    ['{', 'is not JSON'],
    ['null', 'is invalid'],
    ['[]', 'is invalid'],
    [JSON.stringify({ onbekend: [atelier] }), 'is invalid. onbekend: '],
    [JSON.stringify({ 'pilot-atelier': atelier }), 'is invalid. pilot-atelier: '],
    [JSON.stringify({ 'pilot-atelier': [{ ...atelier, name: ' ' }] }), 'pilot-atelier.0.name: '],
    [JSON.stringify({ 'pilot-atelier': [{ ...atelier, site: '' }] }), 'pilot-atelier.0.site: '],
    [JSON.stringify({ 'pilot-atelier': [{ ...atelier, sites: 'a' }] }), 'pilot-atelier.0: '],
  ] as const)
    assert.throws(
      () => readDestinations({ IMAGE_CREATOR_DESTINATIONS: value }, projects),
      (error: Error) =>
        error.message.startsWith('IMAGE_CREATOR_DESTINATIONS ') && error.message.includes(message),
      value,
    );
});
