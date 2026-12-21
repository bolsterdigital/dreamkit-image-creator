// Run separately from the app with DATABASE_URL/PGPASSWORD of the schema owner.
import { createDatabase } from '../src/lib/server/db/index.ts';
import { migrateProduction } from '../src/lib/server/db/production.ts';

const url = process.env.DATABASE_URL;
if (!url) throw new Error('DATABASE_URL is missing');
const db = createDatabase(url);
try {
  await migrateProduction(db);
} finally {
  await db.destroy();
}
