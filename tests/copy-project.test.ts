import assert from 'node:assert/strict';
import { after, test } from 'node:test';
import { readFileSync } from 'node:fs';
import { sql } from 'kysely';
import sharp from 'sharp';
import {
  addFont,
  archive,
  createProfile,
  getProfile,
  publish,
  saveDraft,
  publishedProfiles,
  fontFile,
  startingContent,
} from '../src/lib/server/brands.ts';
import { addLogo, normalizeLogo, logoFile } from '../src/lib/server/logos.ts';
import { copyDreamkit, inspectDreamkit } from '../src/lib/server/db/copy-project.ts';
import type { Db } from '../src/lib/server/db/index.ts';
import { createFreshDatabase } from './support/db.ts';

const source = await createFreshDatabase('copy_staging');
const target = await createFreshDatabase('copy_production');
after(async () => {
  await Promise.all([source.drop(), target.drop()]);
});
const author = { sub: 'synthetic', name: 'Synthetische beheerder' };
const profile = await createProfile(source.db, 'dreamkit', 'Dreamkit proef', author);
const project = 'dreamkit';
const fontBytes = readFileSync(
  new URL(
    '../node_modules/@fontsource/poppins/files/poppins-latin-900-normal.woff2',
    import.meta.url,
  ),
);
const font = await addFont(
  source.db,
  project,
  { family: 'Eigen', weight: 700, format: 'woff2', license: 'Synthetisch', bytes: fontBytes },
  author,
);
assert.equal(font.kind, 'added');
const fontId = (font as { id: string }).id;
const fontRow = await source.db
  .selectFrom('brand_fonts')
  .selectAll()
  .where('id', '=', fontId)
  .executeTakeFirstOrThrow();
const normalized = await normalizeLogo(
  await sharp({ create: { width: 15, height: 8, channels: 4, background: '#ff00ff' } })
    .png()
    .toBuffer(),
);
const logoId = await addLogo(source.db, project, normalized, 'Synthetisch', author);
const logo = (await logoFile(source.db, project, logoId))!;
const { draft } = (await getProfile(source.db, project, profile))!;
const content = {
  ...draft.content,
  typography: {
    ...draft.content.typography,
    heading: {
      family: 'Eigen',
      weight: 700,
      face: { kind: 'asset' as const, asset: { id: fontId, sha256: fontRow.sha256 } },
    },
  },
  logo: { id: logoId, sha256: logo.sha256 },
};
assert.equal(await saveDraft(source.db, project, profile, content, 1, author), 'saved');
assert.deepEqual(await publish(source.db, project, profile, 2, author), {
  kind: 'published',
  revision: 1,
});
assert.equal(
  await saveDraft(source.db, project, profile, { ...content, name: 'Revisie twee' }, 2, author),
  'saved',
);
assert.deepEqual(await publish(source.db, project, profile, 3, author), {
  kind: 'published',
  revision: 2,
});
assert.equal(
  await saveDraft(
    source.db,
    project,
    profile,
    { ...content, name: 'Nog niet gepubliceerd' },
    3,
    author,
  ),
  'saved',
);
const archived = await createProfile(source.db, project, 'Archief', author);
assert.deepEqual(await publish(source.db, project, archived, 1, author), {
  kind: 'published',
  revision: 1,
});
assert.equal(await archive(source.db, project, archived), 'archived');
await createProfile(source.db, project, 'Alleen concept', author);
const pilotProfile = await createProfile(source.db, 'pilot-atelier', 'Proefatelier', author);
assert.deepEqual(await publish(source.db, 'pilot-atelier', pilotProfile, 1, author), {
  kind: 'published',
  revision: 1,
});
const pilotLogo = await addLogo(
  source.db,
  'pilot-atelier',
  normalized,
  'Synthetisch pilot',
  author,
);
const pilotHash = (await logoFile(source.db, 'pilot-atelier', pilotLogo))!.sha256;
const pilotFont = await addFont(
  source.db,
  'pilot-atelier',
  {
    family: 'Pilot',
    weight: 400,
    format: 'woff2',
    license: 'Pilot',
    bytes: Buffer.from('wOF2pilot'),
  },
  author,
);
assert.equal(pilotFont.kind, 'added');
const pilotFontRow = await source.db
  .selectFrom('brand_fonts')
  .selectAll()
  .where('id', '=', (pilotFont as { id: string }).id)
  .executeTakeFirstOrThrow();
// Postgres timestamps have microsecond precision, beyond a JS Date.
await sql`UPDATE brand_profiles SET created_at = '2026-12-21 12:00:00.123456+00' WHERE id = ${profile}`.execute(
  source.db,
);

const tables = [
  'brand_profiles',
  'brand_profile_drafts',
  'brand_profile_revisions',
  'brand_fonts',
  'brand_logos',
] as const;
async function empty(db: Db) {
  for (const table of tables)
    assert.equal((await db.selectFrom(table).selectAll().execute()).length, 0);
}

async function allRows(db: Db) {
  return Promise.all(
    tables.map(async (table) =>
      (
        await sql<{ row: string }>`SELECT to_jsonb(t)::text AS row FROM ${sql.id(table)} t`.execute(
          db,
        )
      ).rows
        .map(({ row }) => row)
        .sort(),
    ),
  );
}

test('unexpected source projects and foreign references are refused without writing', async () => {
  await source.db
    .updateTable('brand_profiles')
    .set({ project_key: 'unexpected' })
    .where('id', '=', pilotProfile)
    .execute();
  await assert.rejects(copyDreamkit(source.db, target.db), /Unexpected project/);
  await empty(target.db);
  await source.db
    .updateTable('brand_profiles')
    .set({ project_key: 'pilot-atelier' })
    .where('id', '=', pilotProfile)
    .execute();
  await source.db
    .updateTable('brand_profile_drafts')
    .set({ content: JSON.stringify({ ...content, logo: { id: pilotLogo, sha256: pilotHash } }) })
    .where('profile_id', '=', profile)
    .execute();
  await assert.rejects(copyDreamkit(source.db, target.db), /foreign logo/);
  await empty(target.db);
  await source.db
    .updateTable('brand_profile_drafts')
    .set({
      content: JSON.stringify({
        ...content,
        typography: {
          ...content.typography,
          heading: {
            family: pilotFontRow.family,
            weight: pilotFontRow.weight,
            face: { kind: 'asset', asset: { id: pilotFontRow.id, sha256: pilotFontRow.sha256 } },
          },
        },
      }),
    })
    .where('profile_id', '=', profile)
    .execute();
  await assert.rejects(copyDreamkit(source.db, target.db), /foreign font/);
  await empty(target.db);
  await source.db
    .updateTable('brand_profile_drafts')
    .set({ content: JSON.stringify({ ...content, name: 'Nog niet gepubliceerd' }) })
    .where('profile_id', '=', profile)
    .execute();
});

test('corrupt asset bytes and a nonempty target are refused', async () => {
  await sql`ALTER TABLE brand_fonts DISABLE TRIGGER brand_fonts_unchanging`.execute(source.db);
  await source.db
    .updateTable('brand_fonts')
    .set({ bytes: Buffer.from('bad') })
    .where('id', '=', fontId)
    .execute();
  await sql`ALTER TABLE brand_fonts ENABLE TRIGGER brand_fonts_unchanging`.execute(source.db);
  await assert.rejects(copyDreamkit(source.db, target.db), /bytes\/hash/);
  await empty(target.db);
  await sql`ALTER TABLE brand_fonts DISABLE TRIGGER brand_fonts_unchanging`.execute(source.db);
  await source.db
    .updateTable('brand_fonts')
    .set({ bytes: fontBytes })
    .where('id', '=', fontId)
    .execute();
  await sql`ALTER TABLE brand_fonts ENABLE TRIGGER brand_fonts_unchanging`.execute(source.db);
  await addLogo(target.db, 'pilot-atelier', normalized, 'Niet leeg', author);
  const previous = await allRows(target.db);
  await assert.rejects(copyDreamkit(source.db, target.db), /not empty/);
  assert.deepEqual(await allRows(target.db), previous);
  await sql`TRUNCATE brand_logos`.execute(target.db);
});

test('a write or verification fault rolls back the complete copy', async () => {
  await sql`CREATE FUNCTION damage_copy() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN NEW.published_by := 'changed'; RETURN NEW; END $$;
    CREATE TRIGGER damage BEFORE INSERT ON brand_profile_revisions FOR EACH ROW EXECUTE FUNCTION damage_copy()`.execute(
    target.db,
  );
  await assert.rejects(copyDreamkit(source.db, target.db), /counts or hashes differ/);
  await empty(target.db);
  await sql`DROP TRIGGER damage ON brand_profile_revisions; DROP FUNCTION damage_copy()`.execute(
    target.db,
  );
  await sql`CREATE FUNCTION refuse_copy() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN RAISE EXCEPTION 'synthetic failure'; END $$;
    CREATE TRIGGER refuse BEFORE INSERT ON brand_profile_revisions FOR EACH ROW EXECUTE FUNCTION refuse_copy()`.execute(
    target.db,
  );
  await assert.rejects(copyDreamkit(source.db, target.db), /synthetic failure/);
  await empty(target.db);
  await sql`DROP TRIGGER refuse ON brand_profile_revisions; DROP FUNCTION refuse_copy()`.execute(
    target.db,
  );
});

test('invalid catalogue keys, families and weights in drafts and revisions prevent copy and inspection', async () => {
  const invalid = await createFreshDatabase('copy_invalid_fonts');
  try {
    const expected = await copyDreamkit(source.db, invalid.db);
    const { content: archivedContent } = await invalid.db
      .selectFrom('brand_profile_drafts')
      .select('content')
      .where('profile_id', '=', archived)
      .executeTakeFirstOrThrow();
    // Simulate malformed stored data in an offline, disposable catalogue only.
    await sql`ALTER TABLE brand_profile_revisions DISABLE TRIGGER brand_profile_revisions_unchanging`.execute(
      invalid.db,
    );
    for (const [table, column] of [
      ['brand_profile_drafts', 'content'],
      ['brand_profile_revisions', 'document'],
    ] as const) {
      for (const role of ['heading', 'body'] as const) {
        const valid = startingContent.typography[role];
        const invalidFonts = [
          { ...valid, face: { kind: 'catalog', key: 'unknown-catalog-font' } },
          { ...valid, family: 'Wrong family' },
          { ...valid, family: ` ${valid.family} ` },
          { ...valid, weight: 450 },
          { family: 'Poppins', weight: 900, face: { kind: 'catalog', key: 'poppins' } },
        ];
        for (const font of invalidFonts) {
          await sql`UPDATE ${sql.id(table)} SET ${sql.id(column)} = jsonb_set(${sql.id(column)}, ARRAY['typography', ${role}], ${JSON.stringify(font)}::jsonb) WHERE profile_id = ${archived}`.execute(
            invalid.db,
          );
          await assert.rejects(copyDreamkit(invalid.db, target.db), /Invalid catalogue font/);
          await empty(target.db);
          await assert.rejects(inspectDreamkit(invalid.db), /Invalid catalogue font/);
        }
        await sql`UPDATE ${sql.id(table)} SET ${sql.id(column)} = jsonb_set(${sql.id(column)}, ARRAY['typography', ${role}], ${JSON.stringify(archivedContent.typography[role])}::jsonb) WHERE profile_id = ${archived}`.execute(
          invalid.db,
        );
      }
    }
    await sql`ALTER TABLE brand_profile_revisions ENABLE TRIGGER brand_profile_revisions_unchanging`.execute(
      invalid.db,
    );
    assert.deepEqual(await inspectDreamkit(invalid.db), expected);
  } finally {
    await invalid.drop();
  }
});

test('two concurrent copy attempts produce one complete, unmodified Dreamkit catalogue', async () => {
  const before = await allRows(source.db);
  const results = await Promise.allSettled([
    copyDreamkit(source.db, target.db),
    copyDreamkit(source.db, target.db),
  ]);
  const success = results.find((result) => result.status === 'fulfilled');
  assert.equal(results.filter((result) => result.status === 'fulfilled').length, 1);
  assert.match(String(results.find((result) => result.status === 'rejected')?.reason), /not empty/);
  assert.deepEqual(
    Object.fromEntries(
      Object.entries(success!.value.tables).map(([table, { count }]) => [table, count]),
    ),
    {
      brand_profiles: 3,
      brand_fonts: 1,
      brand_logos: 1,
      brand_profile_drafts: 3,
      brand_profile_revisions: 3,
    },
  );
  assert.deepEqual(await allRows(source.db), before);
  assert.deepEqual(await inspectDreamkit(target.db), success!.value);
  assert.deepEqual(
    await publishedProfiles(target.db, 'dreamkit'),
    await publishedProfiles(source.db, 'dreamkit'),
  );
  assert.deepEqual(
    await getProfile(target.db, 'dreamkit', profile),
    await getProfile(source.db, 'dreamkit', profile),
  );
  assert.deepEqual(await fontFile(target.db, 'dreamkit', fontId), {
    bytes: fontBytes,
    format: 'woff2',
  });
  assert.deepEqual(await logoFile(target.db, 'dreamkit', logoId), logo);
  assert.equal(
    (
      await target.db
        .selectFrom('brand_profiles')
        .where('id', '=', archived)
        .select('archived_at')
        .executeTakeFirstOrThrow()
    ).archived_at?.toISOString(),
    (
      await source.db
        .selectFrom('brand_profiles')
        .where('id', '=', archived)
        .select('archived_at')
        .executeTakeFirstOrThrow()
    ).archived_at?.toISOString(),
  );
  assert.equal(
    (
      await sql<{
        stamp: string;
      }>`SELECT created_at::text AS stamp FROM brand_profiles WHERE id = ${profile}`.execute(
        target.db,
      )
    ).rows[0]?.stamp,
    '2026-12-21 12:00:00.123456+00',
  );
  assert.deepEqual(await publishedProfiles(target.db, 'pilot-atelier'), []);
  assert.equal(await logoFile(target.db, 'pilot-atelier', pilotLogo), undefined);
  await assert.rejects(copyDreamkit(source.db, target.db), /not empty/);
});
