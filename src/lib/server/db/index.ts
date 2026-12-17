// Postgres through Kysely. The server migrates before it listens (hooks.server.ts),
// so a failed migration stops the start.
import { Kysely, PostgresDialect } from 'kysely';
import { Migrator } from 'kysely/migration';
import pg from 'pg';
import { migrations } from './migrations.ts';
import type { Database } from './schema.ts';

export type { Database };
export type Db = Kysely<Database>;

export function createDatabase(connectionString: string): Db {
  const pool = new pg.Pool({ connectionString, max: 10 });
  // An idle connection that drops must not end the process; the next query retries.
  pool.on('error', (error) => console.warn('[db] idle connection failed:', codeOf(error)));
  return new Kysely<Database>({ dialect: new PostgresDialect({ pool }) });
}

export async function migrate(db: Kysely<any>, log: (line: string) => void = console.log) {
  const migrator = new Migrator({ db, provider: { getMigrations: async () => migrations } });
  const { error, results = [] } = await migrator.migrateToLatest();
  for (const { migrationName, status } of results)
    log(`[db] migration ${migrationName}: ${status}`);
  // A migration quotes no user data, so its own message is safe to show.
  if (error) throw new Error('migration failed: ' + (error as Error).message);
  if (!results.length) log(`[db] schema current (${Object.keys(migrations).length} migrations)`);
}

// Driver errors can quote a statement or a value, so log the code only.
function codeOf(error: unknown) {
  const { code, name } = error as { code?: unknown; name?: unknown };
  return String(typeof code === 'string' ? code : name);
}
