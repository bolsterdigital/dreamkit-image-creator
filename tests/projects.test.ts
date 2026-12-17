import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { parseStrictJson } from '../src/lib/server/json.ts';
import { readRegistry } from '../src/lib/server/projects.ts';
import { projectsJson } from './support/issuer.ts';

const valid = JSON.parse(projectsJson);
const read = (value: unknown) =>
  readRegistry({
    IMAGE_CREATOR_PROJECTS: typeof value === 'string' ? value : JSON.stringify(value),
  });
const refuses = (value: unknown, pattern: RegExp) =>
  assert.throws(
    () => read(value),
    pattern,
    typeof value === 'string' ? value : JSON.stringify(value),
  );
const atelier = valid.projects['pilot-atelier'];

test('a valid registry gives each project with its key, roles and the ZITADEL project', () => {
  const registry = read(valid)!;
  assert.equal(registry.zitadelProjectId, '404122826379886595');
  assert.deepEqual(registry.projects.get('pilot-atelier'), { key: 'pilot-atelier', ...atelier });
  assert.deepEqual([...registry.projects.keys()], ['pilot-atelier', 'pilot-collectie']);
  // Without a brand role nobody manages the brand of that project.
  const { brandRole, ...editorOnly } = atelier;
  assert.equal(brandRole, 'image-creator-brand:pilot-atelier');
  const without = read({ ...valid, projects: { 'pilot-atelier': editorOnly } })!;
  assert.equal(without.projects.get('pilot-atelier')!.brandRole, undefined);
  // No setting, no projects: every project route answers as unavailable.
  assert.equal(readRegistry({}), undefined);
});

test('Compose on staging carries the same registry as the tests', () => {
  const compose = readFileSync(new URL('../deploy/staging/compose.yaml', import.meta.url), 'utf8');
  const block = compose.match(/^ {6}IMAGE_CREATOR_PROJECTS: >-\n((?: {8}.*\n)+)/m)?.[1] ?? '';
  assert.deepEqual(JSON.parse(block.replace(/\n/g, ' ')), valid);
});

test('unknown fields, odd keys and an id that is not ZITADEL stop the start', () => {
  for (const value of [
    { ...valid, extra: true },
    { ...valid, projects: { 'pilot-atelier': { ...atelier, profiles: [] } } },
    { ...valid, projects: { 'Pilot-Atelier': atelier } },
    { ...valid, projects: { 'pilot--atelier': atelier } },
    { ...valid, projects: { '-pilot': atelier } },
    { ...valid, projects: { ['a'.repeat(65)]: atelier } },
    { ...valid, zitadelProjectId: 'abc' },
    { ...valid, projects: { 'pilot-atelier': { ...atelier, orgId: '' } } },
    { ...valid, projects: { 'pilot-atelier': { ...atelier, role: '' } } },
    { ...valid, projects: { 'pilot-atelier': { ...atelier, name: ' ' } } },
    { zitadelProjectId: valid.zitadelProjectId },
  ])
    refuses(value, /IMAGE_CREATOR_PROJECTS is invalid/);
  refuses(
    `{"zitadelProjectId":"1","projects":{"__proto__":${JSON.stringify(atelier)}}}`,
    /reserved key "__proto__"/,
  );
  refuses('{', /not JSON/);
});

test('a repeated key never hides a second project or role', () => {
  const twice = `{"zitadelProjectId":"1","projects":{"a":${JSON.stringify(atelier)},"a":${JSON.stringify({ ...atelier, orgId: '2' })}}}`;
  refuses(twice, /duplicate key "a"/);
  const roleTwice = `{"zitadelProjectId":"1","projects":{"a":{"name":"A","orgId":"1","role":"x","role":"y"}}}`;
  refuses(roleTwice, /duplicate key "role"/);
  // Equal keys in different objects, and quotes or braces inside strings, are fine.
  assert.deepEqual(parseStrictJson('{"a":{"a":1},"b":[{"a":"}\\",{"}]}'), {
    a: { a: 1 },
    b: [{ a: '}",{' }],
  });
  assert.throws(() => parseStrictJson('{"a":[{"b":1,"b":2}]}'), /duplicate key "b"/);
});

test('one organisation and role open one project, for one purpose', () => {
  const other = { ...atelier, name: 'Ander', brandRole: undefined };
  for (const value of [
    // The same organisation and role under a second key.
    { ...valid, projects: { ...valid.projects, ander: { ...other, brandRole: undefined } } },
    // A brand role that is another project's editor role, or its own.
    {
      ...valid,
      projects: {
        ...valid.projects,
        ander: { ...other, role: 'image-creator-brand:pilot-atelier' },
      },
    },
    { ...valid, projects: { a: { ...atelier, brandRole: atelier.role } } },
  ])
    refuses(value, /IMAGE_CREATOR_PROJECTS is invalid\. .*role/);
  // The same role in another organisation is another project.
  assert.equal(
    read({ ...valid, projects: { ...valid.projects, ander: { ...atelier, orgId: '5' } } })!.projects
      .size,
    3,
  );
});
