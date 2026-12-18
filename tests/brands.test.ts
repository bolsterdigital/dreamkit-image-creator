import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { beforeEach, test } from 'node:test';
import { sql } from 'kysely';
import type { DraftBrandProfile } from '../src/lib/brand/profile.ts';
import {
  addFont,
  archive,
  createProfile,
  fontFile,
  fontFormat,
  getProfile,
  listFonts,
  listProfiles,
  listUploads,
  publish,
  publishedProfiles,
  restore,
  saveDraft,
  seedProfiles,
  useRevision,
} from '../src/lib/server/brands.ts';
import { createFreshDatabase, freshDatabase } from './support/db.ts';

const db = await freshDatabase();
const fixture = (name: string): DraftBrandProfile =>
  JSON.parse(readFileSync(new URL(`../fixtures/brands/${name}.json`, import.meta.url), 'utf8'));
const jaap = { sub: 'user-1', name: 'Beheerder Een' };
const woff2 = Buffer.concat([Buffer.from('wOF2'), Buffer.alloc(60, 1)]);

beforeEach(async () => {
  await sql`TRUNCATE brand_profile_revisions, brand_profile_drafts, brand_profiles, brand_fonts, brand_logos`.execute(
    db,
  );
  await seedProfiles(db, 'pilot-atelier', [
    fixture('pilot-atelier'),
    fixture('pilot-atelier-campagne'),
  ]);
  await seedProfiles(db, 'pilot-collectie', [fixture('pilot-collectie')]);
});

const contentOf = ({ name, colors, typography }: DraftBrandProfile) => ({
  name,
  colors,
  typography,
});

test('the first fill publishes fixtures with their own revision, once', async () => {
  assert.deepEqual(
    (await publishedProfiles(db, 'pilot-atelier')).map(({ profileId, revision }) => [
      profileId,
      revision,
    ]),
    [
      ['pilot-atelier', 1],
      ['pilot-atelier-campagne', 1],
    ],
  );
  assert.deepEqual(await publishedProfiles(db, 'pilot-collectie'), [fixture('pilot-collectie')]);
  // Again, or under another project: nothing changes.
  assert.deepEqual(await seedProfiles(db, 'pilot-collectie', [fixture('pilot-atelier')]), {
    added: [],
    skipped: ['pilot-atelier'],
  });
  assert.equal((await publishedProfiles(db, 'pilot-collectie')).length, 1);
});

test('a new profile starts from the first profile, with an id from its project', async () => {
  const id = await createProfile(db, 'pilot-atelier', 'Zomer actie', jaap);
  assert.equal(id, 'pilot-atelier-zomer-actie');
  const profile = (await getProfile(db, 'pilot-atelier', id))!;
  assert.deepEqual(profile.draft, {
    content: { ...contentOf(fixture('pilot-atelier')), name: 'Zomer actie' },
    version: 1,
  });
  assert.deepEqual(profile.revisions, []);
  // The id stays unique, and editors do not see a profile without a revision.
  assert.equal(
    await createProfile(db, 'pilot-atelier', 'Zomer, actie!', jaap),
    'pilot-atelier-zomer-actie-2',
  );
  assert.equal(await createProfile(db, 'pilot-atelier', 'Één €', jaap), 'pilot-atelier-een');
  assert.equal((await publishedProfiles(db, 'pilot-atelier')).length, 2);
  const long = await createProfile(db, 'pilot-atelier', 'x'.repeat(120), jaap);
  assert.ok(long.length <= 80 && /^[a-z0-9]+(?:[-_][a-z0-9]+)*$/.test(long), long);
  // An empty project starts with Inter on #191933.
  const first = await createProfile(db, 'leeg', 'Eerste', jaap);
  assert.equal(
    (await getProfile(db, 'leeg', first))!.draft.content.colors.primary.background,
    '#191933',
  );
});

test('a draft saves only against the version it was read at', async () => {
  const { draft } = (await getProfile(db, 'pilot-atelier', 'pilot-atelier'))!;
  const changed = { ...draft.content, name: 'Nieuw' };
  assert.equal(
    await saveDraft(db, 'pilot-atelier', 'pilot-atelier', changed, draft.version, jaap),
    'saved',
  );
  assert.equal(
    await saveDraft(db, 'pilot-atelier', 'pilot-atelier', changed, draft.version, jaap),
    'conflict',
  );
  const saved = (await getProfile(db, 'pilot-atelier', 'pilot-atelier'))!.draft;
  assert.deepEqual(saved, { content: changed, version: 2 });
  // The editor keeps the published revision until a new one is published.
  assert.equal((await publishedProfiles(db, 'pilot-atelier'))[0]!.name, 'Proefatelier');
  const [listed] = await listProfiles(db, 'pilot-atelier');
  assert.equal(listed!.changed, true);
});

test('publishing numbers on, and a revision cannot change or go away', async () => {
  const { draft } = (await getProfile(db, 'pilot-collectie', 'pilot-collectie'))!;
  const darker = {
    ...draft.content,
    colors: { ...draft.content.colors, primary: { background: '#0E0E22', foreground: '#FFFFFF' } },
  };
  await saveDraft(db, 'pilot-collectie', 'pilot-collectie', darker, 1, jaap);
  assert.deepEqual(await publish(db, 'pilot-collectie', 'pilot-collectie', 1, jaap), {
    kind: 'conflict',
  });
  assert.deepEqual(await publish(db, 'pilot-collectie', 'pilot-collectie', 2, jaap), {
    kind: 'published',
    revision: 4,
  });
  const [published] = await publishedProfiles(db, 'pilot-collectie');
  assert.deepEqual(published, { ...fixture('pilot-collectie'), ...darker, revision: 4 });
  const row = await db
    .selectFrom('brand_profile_revisions')
    .where('profile_id', '=', 'pilot-collectie')
    .where('revision', '=', 4)
    .select(['published_by', 'published_by_name'])
    .executeTakeFirstOrThrow();
  assert.deepEqual(row, { published_by: 'user-1', published_by_name: 'Beheerder Een' });
  // Nothing changed since revision 4.
  const again = await publish(db, 'pilot-collectie', 'pilot-collectie', 2, jaap);
  assert.equal(again.kind, 'refused');
  for (const statement of [
    sql`UPDATE brand_profile_revisions SET published_by = 'x'`,
    sql`DELETE FROM brand_profile_revisions WHERE profile_id = 'pilot-collectie'`,
  ])
    await assert.rejects(statement.execute(db), /never change/);
  // Two publications at once never share a number.
  await saveDraft(db, 'pilot-collectie', 'pilot-collectie', { ...darker, name: 'Twee' }, 2, jaap);
  const results = await Promise.all(
    [1, 2].map(() => publish(db, 'pilot-collectie', 'pilot-collectie', 3, jaap)),
  );
  assert.deepEqual(results.map((result) => result.kind).sort(), ['published', 'refused']);
});

test('publishing refuses what the rules refuse, and saves nothing', async () => {
  const { draft } = (await getProfile(db, 'pilot-atelier', 'pilot-atelier'))!;
  const pale = {
    ...draft.content,
    colors: { primary: { background: '#777777', foreground: '#FFFFFF' } },
  };
  await saveDraft(db, 'pilot-atelier', 'pilot-atelier', pale, 1, jaap);
  const result = await publish(db, 'pilot-atelier', 'pilot-atelier', 2, jaap);
  assert.equal(result.kind, 'refused');
  assert.equal((await getProfile(db, 'pilot-atelier', 'pilot-atelier'))!.revisions.length, 1);
});

test('an old revision comes back as the draft, and is published the usual way', async () => {
  const { draft } = (await getProfile(db, 'pilot-atelier', 'pilot-atelier'))!;
  await saveDraft(
    db,
    'pilot-atelier',
    'pilot-atelier',
    { ...draft.content, name: 'Ander' },
    1,
    jaap,
  );
  await publish(db, 'pilot-atelier', 'pilot-atelier', 2, jaap);
  assert.equal(await useRevision(db, 'pilot-atelier', 'pilot-atelier', 1, 1, jaap), 'conflict');
  assert.equal(await useRevision(db, 'pilot-atelier', 'pilot-atelier', 9, 2, jaap), 'missing');
  assert.equal(await useRevision(db, 'pilot-atelier', 'pilot-atelier', 1, 2, jaap), 'saved');
  assert.deepEqual(
    (await getProfile(db, 'pilot-atelier', 'pilot-atelier'))!.draft.content,
    contentOf(fixture('pilot-atelier')),
  );
  assert.equal((await publishedProfiles(db, 'pilot-atelier'))[0]!.name, 'Ander');
});

test('archiving hides a profile from editors, but never the last published one', async () => {
  assert.equal(await archive(db, 'pilot-atelier', 'pilot-atelier-campagne'), 'archived');
  assert.deepEqual(
    (await publishedProfiles(db, 'pilot-atelier')).map(({ profileId }) => profileId),
    ['pilot-atelier'],
  );
  assert.equal(await archive(db, 'pilot-atelier', 'pilot-atelier'), 'last');
  assert.equal(await getProfile(db, 'pilot-atelier', 'pilot-atelier-campagne'), undefined);
  assert.equal(await archive(db, 'pilot-atelier', 'pilot-atelier-campagne'), 'missing');
  // An unpublished profile can go; the archived one comes back.
  const fresh = await createProfile(db, 'pilot-atelier', 'Proef', jaap);
  assert.equal(await archive(db, 'pilot-atelier', fresh), 'archived');
  assert.equal(await restore(db, 'pilot-atelier', 'pilot-atelier-campagne'), 'restored');
  assert.equal(await restore(db, 'pilot-atelier', 'pilot-atelier-campagne'), 'missing');
  assert.equal((await publishedProfiles(db, 'pilot-atelier')).length, 2);
});

test('a profile of project B cannot be read, saved, published or archived through project A', async () => {
  const id = 'pilot-collectie';
  const { draft } = (await getProfile(db, id, id))!;
  assert.equal(await getProfile(db, 'pilot-atelier', id), undefined);
  assert.equal(
    await saveDraft(db, 'pilot-atelier', id, { ...draft.content, name: 'Overgenomen' }, 1, jaap),
    'missing',
  );
  assert.deepEqual(await publish(db, 'pilot-atelier', id, 1, jaap), { kind: 'missing' });
  assert.equal(await useRevision(db, 'pilot-atelier', id, 3, 1, jaap), 'missing');
  assert.equal(await archive(db, 'pilot-atelier', id), 'missing');
  await archive(db, id, id).catch(() => {});
  assert.equal(await restore(db, 'pilot-atelier', id), 'missing');
  assert.deepEqual((await getProfile(db, id, id))!.draft, draft);
  assert.ok(!(await listProfiles(db, 'pilot-atelier')).some((profile) => profile.id === id));
});

test('an id that cannot be one, as from `%00` in an address, is not found and reaches no query', async () => {
  const { draft } = (await getProfile(db, 'pilot-atelier', 'pilot-atelier'))!;
  for (const id of ['pilot-atelier\0', '\0', 'Pilot-Atelier', 'x'.repeat(81)]) {
    assert.equal(await getProfile(db, 'pilot-atelier', id), undefined);
    assert.equal(await saveDraft(db, 'pilot-atelier', id, draft.content, 1, jaap), 'missing');
    assert.deepEqual(await publish(db, 'pilot-atelier', id, 1, jaap), { kind: 'missing' });
    assert.equal(await useRevision(db, 'pilot-atelier', id, 1, 1, jaap), 'missing');
    assert.equal(await archive(db, 'pilot-atelier', id), 'missing');
    assert.equal(await restore(db, 'pilot-atelier', id), 'missing');
    assert.equal(await fontFile(db, 'pilot-atelier', id), undefined);
  }
});

test('a font file is recognised by its bytes, stays as it is and stays in its project', async () => {
  assert.equal(fontFormat(woff2), 'woff2');
  assert.equal(fontFormat(Buffer.from('wOFF....')), 'woff');
  assert.equal(fontFormat(Buffer.from([0, 1, 0, 0, 9])), 'truetype');
  assert.equal(fontFormat(Buffer.from('OTTO....')), 'opentype');
  for (const bytes of ['<svg>', 'ttcf....', 'PK\x03\x04', ''])
    assert.equal(fontFormat(Buffer.from(bytes)), undefined);

  const font = {
    family: 'Merk Sans',
    weight: 700,
    format: 'woff2' as const,
    bytes: woff2,
    license: 'Gekocht, web en sociale media',
  };
  const added = await addFont(db, 'pilot-atelier', font, jaap);
  assert.equal(added.kind, 'added');
  const id = (added as { id: string }).id;
  assert.match(id, /^font-[0-9a-f]{16}$/);
  // The same family and weight again, in other capitals: refused.
  assert.deepEqual(await addFont(db, 'pilot-atelier', { ...font, family: 'merk sans' }, jaap), {
    kind: 'duplicate',
  });
  assert.equal((await addFont(db, 'pilot-collectie', font, jaap)).kind, 'added');

  const [listed] = await listFonts(db, 'pilot-atelier');
  assert.equal(listed!.uploadedByName, 'Beheerder Een');
  assert.equal(listed!.sha256, createHash('sha256').update(woff2).digest('hex'));
  assert.deepEqual(await fontFile(db, 'pilot-atelier', id), { bytes: woff2, format: 'woff2' });
  assert.equal(await fontFile(db, 'pilot-collectie', id), undefined);
  assert.equal(
    (await listUploads(db, 'pilot-collectie')).some((upload) => upload.id === id),
    false,
  );
  for (const statement of [sql`UPDATE brand_fonts SET family = 'x'`, sql`DELETE FROM brand_fonts`])
    await assert.rejects(statement.execute(db), /never change/);
});

test('a profile uses an uploaded font of its own project only', async () => {
  const added = await addFont(
    db,
    'pilot-collectie',
    { family: 'Merk Sans', weight: 700, format: 'woff2', bytes: woff2, license: 'Eigen' },
    jaap,
  );
  const [file] = await listUploads(db, 'pilot-collectie');
  const { draft } = (await getProfile(db, 'pilot-atelier', 'pilot-atelier'))!;
  const heading = {
    family: 'Merk Sans',
    weight: 700,
    face: { kind: 'asset' as const, asset: { id: file!.id, sha256: file!.sha256 } },
  };
  await saveDraft(
    db,
    'pilot-atelier',
    'pilot-atelier',
    { ...draft.content, typography: { ...draft.content.typography, heading } },
    1,
    jaap,
  );
  const result = await publish(db, 'pilot-atelier', 'pilot-atelier', 2, jaap);
  assert.equal(result.kind, 'refused');
  assert.equal(added.kind, 'added');
  // In its own project the same reference publishes.
  const own = (await getProfile(db, 'pilot-collectie', 'pilot-collectie'))!.draft;
  await saveDraft(
    db,
    'pilot-collectie',
    'pilot-collectie',
    { ...own.content, typography: { ...own.content.typography, heading } },
    1,
    jaap,
  );
  assert.deepEqual(await publish(db, 'pilot-collectie', 'pilot-collectie', 2, jaap), {
    kind: 'published',
    revision: 4,
  });
});

test('logos stay project-bound and immutable across revision restore', async () => {
  const { addLogo, listLogos, logoFile, normalizeLogo } =
    await import('../src/lib/server/logos.ts');
  const sharp = (await import('sharp')).default;
  const bytes = await sharp({
    create: { width: 100, height: 50, channels: 4, background: '#ff00ff80' },
  })
    .png()
    .toBuffer();
  const normalized = await normalizeLogo(bytes);
  const id = await addLogo(db, 'pilot-atelier', normalized, 'Toestemming', jaap);
  const { sha256 } = (await listLogos(db, 'pilot-atelier'))[0]!;
  assert.equal(sha256, createHash('sha256').update(normalized.bytes).digest('hex'));
  assert.equal(await logoFile(db, 'pilot-collectie', id), undefined);
  const { draft } = (await getProfile(db, 'pilot-atelier', 'pilot-atelier'))!;
  await saveDraft(
    db,
    'pilot-atelier',
    'pilot-atelier',
    { ...draft.content, logo: { id, sha256 } },
    1,
    jaap,
  );
  assert.deepEqual(await publish(db, 'pilot-atelier', 'pilot-atelier', 2, jaap), {
    kind: 'published',
    revision: 2,
  });
  await useRevision(db, 'pilot-atelier', 'pilot-atelier', 1, 2, jaap);
  assert.deepEqual(await publish(db, 'pilot-atelier', 'pilot-atelier', 3, jaap), {
    kind: 'published',
    revision: 3,
  });
  await useRevision(db, 'pilot-atelier', 'pilot-atelier', 2, 3, jaap);
  assert.deepEqual((await getProfile(db, 'pilot-atelier', 'pilot-atelier'))!.draft.content.logo, {
    id,
    sha256,
  });
  assert.deepEqual((await logoFile(db, 'pilot-atelier', id))!.bytes, normalized.bytes);
});

test('migration 002 preserves a catalogue created by migration 001', async () => {
  const { Migrator } = await import('kysely/migration');
  const { migrations } = await import('../src/lib/server/db/migrations.ts');
  const { migrate } = await import('../src/lib/server/db/index.ts');
  const old = await createFreshDatabase('image_creator_upgrade', async (db) => {
    const migrator = new Migrator({
      db,
      provider: {
        getMigrations: async () => ({ '001_brand_catalogue': migrations['001_brand_catalogue']! }),
      },
    });
    const result = await migrator.migrateToLatest();
    assert.equal(result.error, undefined);
  });
  try {
    const document = fixture('pilot-atelier');
    await seedProfiles(old.db, 'pilot-atelier', [document]);
    await migrate(old.db, () => {});
    assert.deepEqual(await publishedProfiles(old.db, 'pilot-atelier'), [document]);
    assert.deepEqual(await old.db.selectFrom('brand_logos').selectAll().execute(), []);
    const { draft } = (await getProfile(old.db, 'pilot-atelier', document.profileId))!;
    assert.equal(draft.content.logo, undefined);
  } finally {
    await old.drop();
  }
});
