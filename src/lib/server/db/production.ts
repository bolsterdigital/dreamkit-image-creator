import { sql } from 'kysely';
import { DEFAULT_MIGRATION_TABLE } from 'kysely/migration';
import { migrate, type Db } from './index.ts';
import { migrations } from './migrations.ts';

// Read the ledger directly. The runtime cannot initialize or write it, and an
// older application must also refuse a schema from a newer release.
export async function requireCurrentSchema(db: Db) {
  const expected = Object.keys(migrations).sort();
  const { rows } = await sql<{
    name: string;
  }>`SELECT name FROM ${sql.id('public', DEFAULT_MIGRATION_TABLE)}`
    .execute(db)
    .catch(() => {
      throw new Error('Database schema unavailable; run the migration step');
    });
  const applied = rows.map(({ name }) => name).sort();
  if (applied.length !== expected.length || applied.some((name, i) => name !== expected[i])) {
    throw new Error('Database schema does not match this release; run the migration step');
  }
  // The ledger alone is insufficient if a restore left a catalogue table absent.
  await sql`SELECT * FROM public.brand_profiles, public.brand_profile_drafts,
    public.brand_profile_revisions, public.brand_fonts, public.brand_logos LIMIT 0`
    .execute(db)
    .catch(() => {
      throw new Error('Database catalogue unavailable; check the migration or restore');
    });
}

/** The one-off migration process runs as the schema owner, with writers stopped. */
export async function migrateProduction(db: Db, runtimeRole = 'image_creator_runtime') {
  await db.transaction().execute(async (trx) => {
    // Serialize the entire operation, including grants, across migrator runs.
    await sql`SELECT pg_advisory_xact_lock(3853314791062309108::bigint)`.execute(trx);
    await migrate(trx);
    const role = sql.id(runtimeRole);
    await sql`REVOKE ALL ON ALL TABLES IN SCHEMA public FROM ${role}`.execute(trx);
    await sql`GRANT SELECT ON public.kysely_migration TO ${role}`.execute(trx);
    await sql`GRANT SELECT, INSERT ON public.brand_profiles, public.brand_profile_drafts,
      public.brand_profile_revisions, public.brand_fonts, public.brand_logos TO ${role}`.execute(
      trx,
    );
    // Publishing locks the profile row (SELECT FOR UPDATE); archiving/restoring
    // changes just archived_at. Only the draft content and metadata can change.
    await sql`GRANT UPDATE (archived_at) ON public.brand_profiles TO ${role}`.execute(trx);
    await sql`GRANT UPDATE (content, version, updated_by, updated_at) ON public.brand_profile_drafts TO ${role}`.execute(
      trx,
    );
  });
}

/** Only local development migrates on start; staging and production run as `runtime`. */
export async function initializeDatabase(db: Db, mode = process.env.IMAGE_CREATOR_DB_MODE) {
  switch (mode ?? 'migrate') {
    case 'migrate':
      await migrate(db);
      break;
    case 'runtime':
      await requireCurrentSchema(db);
      break;
    default:
      throw new Error('Invalid IMAGE_CREATOR_DB_MODE');
  }
}
