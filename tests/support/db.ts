// A fresh database per test file: created next to the one DATABASE_URL names,
// migrated, and dropped afterwards. Start Postgres as the README says.
import { randomBytes } from 'node:crypto';
import { after } from 'node:test';
import pg from 'pg';
import { createDatabase, migrate, type Db } from '../../src/lib/server/db/index.ts';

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
export async function createFreshDatabase(prefix = 'image_creator_test') {
  const name = `${prefix}_${randomBytes(6).toString('hex')}`;
  await admin(`CREATE DATABASE ${name}`);
  const url = new URL(adminUrl());
  url.pathname = '/' + name;
  const db = createDatabase(url.href);
  await migrate(db, () => {});
  return {
    db,
    url: url.href,
    async drop() {
      await db.destroy();
      await admin(`DROP DATABASE IF EXISTS ${name} WITH (FORCE)`);
    },
  };
}

/** For a test file: one database for all its tests, dropped at the end. */
export async function freshDatabase(): Promise<Db> {
  const { db, drop } = await createFreshDatabase();
  after(drop);
  return db;
}
