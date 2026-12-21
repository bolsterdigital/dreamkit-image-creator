// A fresh database per test file: created next to the one DATABASE_URL names,
// migrated, and dropped afterwards. Start Postgres as the README says.
import { randomBytes } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { after } from 'node:test';
import { sql } from 'kysely';
import pg from 'pg';
import type { DraftBrandProfile } from '../../src/lib/brand/profile.ts';
import { seedProfiles } from '../../src/lib/server/brands.ts';
import { createDatabase, migrate, type Db } from '../../src/lib/server/db/index.ts';
import { migrateProduction } from '../../src/lib/server/db/production.ts';

export function adminUrl() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error('DATABASE_URL is missing: start Postgres as in the README');
  return url;
}

async function admin(statement: string) {
  const client = new pg.Client({ connectionString: adminUrl() });
  await client.connect();
  try {
    await client.query(statement);
  } finally {
    await client.end();
  }
}

/** Creates and migrates an empty database; `drop` removes it again. */
export async function createFreshDatabase(
  prefix = 'image_creator_test',
  initialize = (db: Db) => migrate(db, () => {}),
) {
  const name = `${prefix}_${randomBytes(6).toString('hex')}`;
  await admin(`CREATE DATABASE ${name}`);
  const url = new URL(adminUrl());
  url.pathname = '/' + name;
  const db = createDatabase(url.href);
  await initialize(db);
  return {
    db,
    url: url.href,
    async drop() {
      await db.destroy();
      await admin(`DROP DATABASE IF EXISTS ${name} WITH (FORCE)`);
    },
  };
}

/** A disposable, restricted login for the browser app; the harness keeps the
 * owner connection for fixture resets. Drop the test database before the role. */
export async function createRuntimeLogin(db: Db, databaseUrl: string) {
  const name = 'image_creator_runtime_' + randomBytes(6).toString('hex');
  const password = randomBytes(16).toString('hex');
  const url = new URL(databaseUrl);
  const database = sql.id(url.pathname.slice(1));
  const role = sql.id(name);
  await sql`CREATE ROLE ${role} LOGIN NOINHERIT PASSWORD ${sql.lit(password)}`.execute(db);
  await sql`REVOKE ALL ON DATABASE ${database} FROM PUBLIC`.execute(db);
  await sql`GRANT CONNECT ON DATABASE ${database} TO ${role}`.execute(db);
  await sql`REVOKE ALL ON SCHEMA public FROM PUBLIC`.execute(db);
  await sql`GRANT USAGE ON SCHEMA public TO ${role}`.execute(db);
  await migrateProduction(db, name);
  url.username = name;
  url.password = password;
  return { url: url.href, drop: () => admin(`DROP ROLE ${name}`) };
}

/** For a test file: one database for all its tests, dropped at the end. */
export async function freshDatabase(): Promise<Db> {
  const { db, drop } = await createFreshDatabase();
  after(drop);
  return db;
}

const fixture = (name: string): DraftBrandProfile =>
  JSON.parse(readFileSync(new URL(`../../fixtures/brands/${name}.json`, import.meta.url), 'utf8'));

/** The catalogue as staging has it after its first fill (staging-app.md § 7). */
export async function fillCatalogue(db: Db) {
  // TRUNCATE passes the row triggers that keep revisions and fonts unchanged.
  await sql`TRUNCATE brand_profile_revisions, brand_profile_drafts, brand_profiles, brand_fonts, brand_logos`.execute(
    db,
  );
  await seedProfiles(db, 'pilot-atelier', [
    fixture('pilot-atelier'),
    fixture('pilot-atelier-campagne'),
  ]);
  await seedProfiles(db, 'pilot-collectie', [fixture('pilot-collectie')]);
}
