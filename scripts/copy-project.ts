// Use with a restored staging dump and the stopped, empty target catalogue.
// --verify inspects a complete target catalogue without writing to it (for restores).
import { createDatabase } from '../src/lib/server/db/index.ts';
import { copyDreamkit, inspectDreamkit } from '../src/lib/server/db/copy-project.ts';

const args = process.argv.slice(2);
const verify = args.length === 1 && args[0] === '--verify';
const sourceUrl = process.env.SOURCE_DATABASE_URL;
const targetUrl = process.env.TARGET_DATABASE_URL;
if ((args.length && !verify) || !targetUrl || (!verify && !sourceUrl)) {
  throw new Error(
    'Supply SOURCE_DATABASE_URL and TARGET_DATABASE_URL, or TARGET_DATABASE_URL with --verify',
  );
}
const target = createDatabase(targetUrl);
const source = !verify && sourceUrl ? createDatabase(sourceUrl) : undefined;
try {
  const report = source ? await copyDreamkit(source, target) : await inspectDreamkit(target);
  console.log(JSON.stringify(report, null, 2));
} catch (error) {
  // A driver error may contain row contents. Never log the detail or URLs.
  const code = (error as { code?: string }).code;
  console.error(code ? `Catalogue check failed (Postgres ${code})` : (error as Error).message);
  process.exitCode = 1;
} finally {
  await Promise.all([source?.destroy(), target.destroy()]);
}
