// First fill of the brand catalogue: fixtures become published revisions of one
// project, with their own revision numbers. Existing profiles stay as they are.
//   npm run seed -- --project pilot-atelier fixtures/brands/pilot-atelier.json fixtures/brands/pilot-atelier-campagne.json
// The order of the files is the order editors see. Reads DATABASE_URL (and PGPASSWORD).
// On staging it runs as the schema owner, apart from the app (staging-app.md § 7).
import { readFileSync } from 'node:fs';
import { parseArgs } from 'node:util';
import { seedProfiles } from '../src/lib/server/brands.ts';
import { createDatabase, migrate } from '../src/lib/server/db/index.ts';

const { values, positionals } = parseArgs({
  options: { project: { type: 'string' } },
  allowPositionals: true,
});
const url = process.env.DATABASE_URL;
if (!values.project || !positionals.length || !url) {
  console.error('Usage: DATABASE_URL=… node scripts/seed.ts --project <key> <profile.json>…');
  process.exit(2);
}
const db = createDatabase(url);
try {
  await migrate(db);
  const documents = positionals.map((file) => JSON.parse(readFileSync(file, 'utf8')));
  const { added, skipped } = await seedProfiles(db, values.project, documents);
  console.log(`[seed] ${values.project}: added ${added.join(', ') || 'nothing'}`);
  if (skipped.length) console.log(`[seed] ${values.project}: already there ${skipped.join(', ')}`);
} finally {
  await db.destroy();
}
