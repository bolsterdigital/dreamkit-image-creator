import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { after, test } from 'node:test';
import { sql } from 'kysely';
import { Migrator } from 'kysely/migration';
import { createDatabase, type Db } from '../src/lib/server/db/index.ts';
import { migrations } from '../src/lib/server/db/migrations.ts';
import {
  initializeDatabase,
  migrateProduction,
  requireCurrentSchema,
} from '../src/lib/server/db/production.ts';
import {
  addFont,
  createProfile,
  getProfile,
  publish,
  saveDraft,
  archive,
  restore,
  publishedProfiles,
  fontFile,
} from '../src/lib/server/brands.ts';
import { addLogo, logoFile, normalizeLogo } from '../src/lib/server/logos.ts';
import sharp from 'sharp';
import { createFreshDatabase } from './support/db.ts';

// The CI cluster is shared by other disposable test databases. Reproduce the
// bootstrap privileges on our own database with unique, short-lived logins.
const database = await createFreshDatabase('production_roles', async () => {});
const suffix = randomBytes(6).toString('hex');
const ownerRole = 'owner_' + suffix;
const runtimeRole = 'runtime_' + suffix;
const deniedRole = 'denied_' + suffix;
const passwords = {
  [ownerRole]: randomBytes(16).toString('hex'),
  [runtimeRole]: randomBytes(16).toString('hex'),
};
let owner: Db | undefined;
let runtime: Db | undefined;
after(async () => {
  await Promise.all([owner?.destroy(), runtime?.destroy()]);
  await database.drop();
  const admin = createDatabase(process.env.DATABASE_URL!);
  try {
    await sql`DROP ROLE IF EXISTS ${sql.id(ownerRole)}, ${sql.id(runtimeRole)}, ${sql.id(deniedRole)}`.execute(
      admin,
    );
  } finally {
    await admin.destroy();
  }
});
for (const role of [ownerRole, runtimeRole]) {
  await sql`CREATE ROLE ${sql.id(role)} LOGIN NOINHERIT PASSWORD ${sql.lit(passwords[role]!)}`.execute(
    database.db,
  );
}
const dbName = new URL(database.url).pathname.slice(1);
await sql`ALTER DATABASE ${sql.id(dbName)} OWNER TO ${sql.id(ownerRole)}`.execute(database.db);
await sql`REVOKE ALL ON DATABASE ${sql.id(dbName)} FROM PUBLIC`.execute(database.db);
await sql`GRANT CONNECT ON DATABASE ${sql.id(dbName)} TO ${sql.id(runtimeRole)}`.execute(
  database.db,
);
await sql`ALTER SCHEMA public OWNER TO ${sql.id(ownerRole)}`.execute(database.db);
await sql`REVOKE ALL ON SCHEMA public FROM PUBLIC`.execute(database.db);
await sql`GRANT USAGE ON SCHEMA public TO ${sql.id(runtimeRole)}`.execute(database.db);
function connectAs(role: string) {
  const url = new URL(database.url);
  url.username = role;
  url.password = passwords[role]!;
  return createDatabase(url.href);
}
const migrationDb = (owner = connectAs(ownerRole));
const appDb = (runtime = connectAs(runtimeRole));
const author = { sub: 'synthetic', name: 'Synthetische beheerder' };

test('runtime rejects an empty schema; a failed migration rolls back schema and grants', async () => {
  await assert.rejects(initializeDatabase(appDb, 'runtime'), /schema unavailable/);
  await sql`CREATE TABLE brand_logos (id text)`.execute(migrationDb);
  await assert.rejects(migrateProduction(migrationDb, runtimeRole), /migration failed/);
  const { rows } = await sql<{
    name: string | null;
  }>`SELECT to_regclass('public.brand_profiles')::text AS name`.execute(migrationDb);
  assert.equal(rows[0]?.name, null);
  await assert.rejects(initializeDatabase(appDb, 'runtime'), /schema unavailable/);
  await sql`DROP TABLE brand_logos`.execute(migrationDb);
});

test('the existing 002 schema upgrades its grants and the runtime cannot migrate or manage it', async () => {
  const previous = await new Migrator({
    db: migrationDb,
    provider: { getMigrations: async () => migrations },
  }).migrateToLatest();
  assert.equal(previous.error, undefined);
  const id = await createProfile(migrationDb, 'dreamkit', 'Bestaand', author);
  await assert.rejects(initializeDatabase(appDb, 'runtime'), /schema unavailable/);
  await migrateProduction(migrationDb, runtimeRole);
  await migrateProduction(migrationDb, runtimeRole);
  await initializeDatabase(appDb, 'runtime');
  await assert.rejects(migrateProduction(appDb, runtimeRole), /migration failed/);
  await assert.rejects(initializeDatabase(appDb, 'invalid'), /Invalid IMAGE_CREATOR_DB_MODE/);
  assert.equal((await getProfile(appDb, 'dreamkit', id))?.draft.content.name, 'Bestaand');
  const { rows } = await sql<{
    elevated: boolean;
  }>`SELECT rolsuper OR rolcreatedb OR rolcreaterole OR rolreplication OR rolbypassrls AS elevated FROM pg_roles WHERE rolname = current_user`.execute(
    appDb,
  );
  assert.equal(rows[0]?.elevated, false);
  await sql`CREATE TABLE future_table (id integer)`.execute(migrationDb);
  for (const statement of [
    sql`CREATE TABLE denied (id integer)`,
    sql`CREATE TEMP TABLE denied (id integer)`,
    sql`CREATE SCHEMA denied`,
    sql`ALTER TABLE brand_profiles ADD COLUMN denied integer`,
    sql`DROP TABLE brand_profiles`,
    sql`TRUNCATE brand_profile_revisions`,
    sql`CREATE ROLE ${sql.id(deniedRole)}`,
    sql`SET ROLE ${sql.id(ownerRole)}`,
    sql`UPDATE kysely_migration SET name = 'x'`,
    sql`SELECT * FROM kysely_migration_lock`,
    sql`SELECT * FROM future_table`,
    sql`UPDATE brand_profiles SET project_key = 'pilot-atelier'`,
    sql`DELETE FROM brand_profiles`,
  ])
    await assert.rejects(statement.execute(appDb), /permission denied|must be owner/);
  await sql`DROP TABLE future_table`.execute(migrationDb);
  await sql`INSERT INTO kysely_migration VALUES ('003_future', '2026-12-21T00:00:00Z')`.execute(
    migrationDb,
  );
  await assert.rejects(requireCurrentSchema(appDb), /does not match/);
  await sql`DELETE FROM kysely_migration WHERE name = '003_future'`.execute(migrationDb);
  await sql`DELETE FROM kysely_migration WHERE name = '002_brand_logos'`.execute(migrationDb);
  await assert.rejects(requireCurrentSchema(appDb), /does not match/);
  await sql`INSERT INTO kysely_migration VALUES ('002_brand_logos', '2026-12-21T00:00:00Z')`.execute(
    migrationDb,
  );
  await sql`ALTER TABLE brand_logos RENAME TO missing_logos`.execute(migrationDb);
  await assert.rejects(requireCurrentSchema(appDb), /catalogue unavailable/);
  await sql`ALTER TABLE missing_logos RENAME TO brand_logos`.execute(migrationDb);
});

test('runtime supports normal profile, revision, font and logo operations; immutable rows resist changes', async () => {
  const id = await createProfile(appDb, 'dreamkit', 'Eigen assets', author);
  const bytes = Buffer.from('wOF2synthetic');
  const font = await addFont(
    appDb,
    'dreamkit',
    { family: 'Eigen', weight: 700, format: 'woff2', bytes, license: 'Test' },
    author,
  );
  assert.equal(font.kind, 'added');
  const fontId = (font as { id: string }).id;
  const fontRow = await appDb
    .selectFrom('brand_fonts')
    .selectAll()
    .where('id', '=', fontId)
    .executeTakeFirstOrThrow();
  const logo = await normalizeLogo(
    await sharp({ create: { width: 10, height: 10, channels: 4, background: '#ff00ff' } })
      .png()
      .toBuffer(),
  );
  const logoId = await addLogo(appDb, 'dreamkit', logo, 'Test', author);
  const logoRow = await appDb
    .selectFrom('brand_logos')
    .selectAll()
    .where('id', '=', logoId)
    .executeTakeFirstOrThrow();
  const { draft } = (await getProfile(appDb, 'dreamkit', id))!;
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
    logo: { id: logoId, sha256: logoRow.sha256 },
  };
  assert.equal(await saveDraft(appDb, 'dreamkit', id, content, draft.version, author), 'saved');
  assert.deepEqual(await publish(appDb, 'dreamkit', id, draft.version + 1, author), {
    kind: 'published',
    revision: 1,
  });
  assert.equal((await publishedProfiles(appDb, 'dreamkit'))[0]?.profileId, id);
  assert.deepEqual(await fontFile(appDb, 'dreamkit', fontId), { bytes, format: 'woff2' });
  assert.deepEqual((await logoFile(appDb, 'dreamkit', logoId))?.bytes, logo.bytes);
  assert.equal(await getProfile(appDb, 'pilot-atelier', id), undefined);
  assert.equal(await fontFile(appDb, 'pilot-atelier', fontId), undefined);
  assert.equal(await logoFile(appDb, 'pilot-atelier', logoId), undefined);
  const second = await createProfile(appDb, 'dreamkit', 'Tweede', author);
  assert.deepEqual(await publish(appDb, 'dreamkit', second, 1, author), {
    kind: 'published',
    revision: 1,
  });
  assert.equal(await archive(appDb, 'dreamkit', id), 'archived');
  assert.equal(await restore(appDb, 'dreamkit', id), 'restored');
  for (const table of ['brand_profile_revisions', 'brand_fonts', 'brand_logos']) {
    await assert.rejects(
      sql`UPDATE ${sql.id(table)} SET ${sql.id(table === 'brand_profile_revisions' ? 'published_by' : 'license')} = 'changed'`.execute(
        appDb,
      ),
      /permission denied/,
    );
    await assert.rejects(sql`DELETE FROM ${sql.id(table)}`.execute(appDb), /permission denied/);
    await assert.rejects(sql`DELETE FROM ${sql.id(table)}`.execute(migrationDb), /never change/);
  }
});
