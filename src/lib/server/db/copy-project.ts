import { createHash } from 'node:crypto';
import { sql } from 'kysely';
import { draftBrandProfile, type DraftBrandProfile } from '../../brand/profile.ts';
import { FONTS, hasWeight, isFontKey } from '../../brand/fonts.ts';
import { requireCurrentSchema } from './production.ts';
import { migrations } from './migrations.ts';
import type { Db } from './index.ts';

const project = 'dreamkit';
const stagingProjects = [project, 'pilot-atelier', 'pilot-collectie'];
// Dependency order for inserts. The predicates are deliberately fixed to the
// selected project, including descendants which have no project_key column.
const projectTables = {
  brand_profiles: sql`project_key = ${project}`,
  brand_fonts: sql`project_key = ${project}`,
  brand_logos: sql`project_key = ${project}`,
  brand_profile_drafts: sql`profile_id IN (SELECT id FROM public.brand_profiles WHERE project_key = ${project})`,
  brand_profile_revisions: sql`profile_id IN (SELECT id FROM public.brand_profiles WHERE project_key = ${project})`,
};
type Table = keyof typeof projectTables;
const tables = Object.keys(projectTables) as Table[];
type Snapshot = Record<Table, string[]>;
const hash = (bytes: string | Buffer) => createHash('sha256').update(bytes).digest('hex');

async function readCatalogue(db: Db, selected: boolean): Promise<Snapshot> {
  // Use Postgres JSON text throughout the copy. JS Date would round microseconds;
  // JS numbers could also round JSONB numbers. Bytea is represented as hex.
  await sql`SET LOCAL TIME ZONE 'UTC'`.execute(db);
  await sql`SET LOCAL DateStyle TO 'ISO, YMD'`.execute(db);
  await sql`SET LOCAL bytea_output TO 'hex'`.execute(db);
  const snapshot = {} as Snapshot;
  for (const table of tables) {
    const { rows } = await sql<{ data: string }>`
      SELECT to_jsonb(row)::text AS data FROM ${sql.id('public', table)} AS row
      WHERE ${selected ? projectTables[table] : sql`true`}
    `.execute(db);
    snapshot[table] = rows.map(({ data }) => data).sort();
  }
  return snapshot;
}

function manifest(snapshot: Snapshot) {
  return Object.fromEntries(
    tables.map((table) => [
      table,
      { count: snapshot[table].length, sha256: hash(snapshot[table].join('\n')) },
    ]),
  );
}

interface ProjectRow {
  id: string;
  project_key: string;
}
interface AssetRow extends ProjectRow {
  bytes: string;
  sha256: string;
  family?: string;
  weight?: number;
}

function validateCatalogue(snapshot: Snapshot) {
  const profiles: (ProjectRow & { archived_at: string | null })[] = snapshot.brand_profiles.map(
    (row) => JSON.parse(row),
  );
  const drafts: { profile_id: string; content: object }[] = snapshot.brand_profile_drafts.map(
    (row) => JSON.parse(row),
  );
  const revisions: { profile_id: string; revision: number; document: unknown }[] =
    snapshot.brand_profile_revisions.map((row) => JSON.parse(row));
  const profileIds = new Set(profiles.map(({ id }) => id));
  const assets = (table: 'brand_fonts' | 'brand_logos') => {
    const rows: AssetRow[] = snapshot[table].map((row) => JSON.parse(row));
    for (const row of rows) {
      if (
        row.project_key !== project ||
        !/^\\x(?:[\da-f]{2})+$/.test(row.bytes) ||
        hash(Buffer.from(row.bytes.slice(2), 'hex')) !== row.sha256
      ) {
        throw new Error(`Invalid project or bytes/hash in ${table}`);
      }
    }
    return new Map(rows.map((row) => [row.id, row]));
  };
  const fonts = assets('brand_fonts');
  const logos = assets('brand_logos');
  if (profiles.some((row) => row.project_key !== project))
    throw new Error('Unexpected project in catalogue');
  if (
    !profiles.some(
      ({ id, archived_at }) =>
        archived_at === null && revisions.some((row) => row.profile_id === id),
    )
  )
    throw new Error('Dreamkit has no live published profile');
  if (
    drafts.length !== profiles.length ||
    new Set(drafts.map(({ profile_id }) => profile_id)).size !== profiles.length
  )
    throw new Error('Missing or duplicate profile drafts');

  function validateDocument(profileId: string, revision: number, content: unknown) {
    const parsed = draftBrandProfile.safeParse(content);
    if (
      !profileIds.has(profileId) ||
      !parsed.success ||
      parsed.data.profileId !== profileId ||
      parsed.data.revision !== revision
    ) {
      throw new Error('Invalid profile or revision reference');
    }
    // The schema trims family names. Compare the stored values exactly, just as
    // publication does, since the copy preserves the original JSONB document.
    const { typography, logo } = content as DraftBrandProfile;
    for (const { family, weight, face } of [typography.heading, typography.body]) {
      if (face.kind === 'catalog') {
        if (
          !isFontKey(face.key) ||
          FONTS[face.key].family !== family ||
          !hasWeight(face.key, weight)
        )
          throw new Error('Invalid catalogue font reference');
      } else {
        const font = fonts.get(face.asset.id);
        if (
          !font ||
          font.sha256 !== face.asset.sha256 ||
          font.family !== family ||
          font.weight !== weight
        )
          throw new Error('Missing or foreign font reference');
      }
    }
    if (logo && logos.get(logo.id)?.sha256 !== logo.sha256)
      throw new Error('Missing or foreign logo reference');
  }
  const draftContent = draftBrandProfile.pick({
    name: true,
    colors: true,
    typography: true,
    logo: true,
  });
  for (const { profile_id, content } of drafts) {
    if (!draftContent.safeParse(content).success) throw new Error('Invalid profile draft');
    validateDocument(profile_id, 1, {
      ...content,
      schema: 'dreamkit.brand-profile/draft-1',
      profileId: profile_id,
      revision: 1,
    });
  }
  for (const { profile_id, revision, document } of revisions)
    validateDocument(profile_id, revision, document);
}

function requireCopySchema() {
  // Re-evaluate the selected tables and reference validation if the schema changes.
  if (Object.keys(migrations).sort().join(',') !== '001_brand_catalogue,002_brand_logos') {
    throw new Error('Review project copy for the new catalogue schema');
  }
}

/** Validate an entire production catalogue, including after an isolated restore. */
export async function inspectDreamkit(db: Db) {
  requireCopySchema();
  return db
    .transaction()
    .setIsolationLevel('repeatable read')
    .setAccessMode('read only')
    .execute(async (trx) => {
      await requireCurrentSchema(trx);
      const snapshot = await readCatalogue(trx, false);
      validateCatalogue(snapshot);
      return { project, tables: manifest(snapshot) };
    });
}

/** Copy one project from an offline restored staging dump into an empty catalogue.
 * Source reads share a snapshot. All destination writes and checks commit together.
 */
export async function copyDreamkit(source: Db, target: Db) {
  requireCopySchema();
  return source
    .transaction()
    .setIsolationLevel('repeatable read')
    .setAccessMode('read only')
    .execute(async (snapshot) => {
      await requireCurrentSchema(snapshot);
      const { rows } = await sql<{ project_key: string }>`
      SELECT project_key FROM public.brand_profiles
      UNION SELECT project_key FROM public.brand_fonts
      UNION SELECT project_key FROM public.brand_logos
    `.execute(snapshot);
      if (rows.some(({ project_key }) => !stagingProjects.includes(project_key)))
        throw new Error('Unexpected project in staging dump');
      const { rows: orphans } = await sql`
      SELECT 1 FROM public.brand_profile_drafts d LEFT JOIN public.brand_profiles p ON p.id = d.profile_id WHERE p.id IS NULL
      UNION ALL SELECT 1 FROM public.brand_profile_revisions r LEFT JOIN public.brand_profiles p ON p.id = r.profile_id WHERE p.id IS NULL
    `.execute(snapshot);
      if (orphans.length) throw new Error('Orphaned profile data in staging dump');
      const before = await readCatalogue(snapshot, true);
      validateCatalogue(before);
      const expected = manifest(before);
      return target.transaction().execute(async (trx) => {
        // Blocks other writers and concurrent copy attempts until verification and commit.
        await sql`LOCK TABLE ${sql.join(tables.map((table) => sql.id('public', table)))} IN SHARE ROW EXCLUSIVE MODE`.execute(
          trx,
        );
        await requireCurrentSchema(trx);
        for (const table of tables) {
          const { rows } = await sql<{
            occupied: boolean;
          }>`SELECT EXISTS (SELECT 1 FROM ${sql.id('public', table)}) AS occupied`.execute(trx);
          if (rows[0]?.occupied) throw new Error('Target catalogue is not empty');
        }
        for (const table of tables) {
          const relation = sql.id('public', table);
          await sql`INSERT INTO ${relation} SELECT * FROM jsonb_populate_recordset(NULL::${relation}, ${'[' + before[table].join(',') + ']'}::jsonb)`.execute(
            trx,
          );
        }
        const after = await readCatalogue(trx, false);
        validateCatalogue(after);
        const actual = manifest(after);
        if (JSON.stringify(actual) !== JSON.stringify(expected))
          throw new Error('Catalogue copy counts or hashes differ');
        return { project, tables: actual };
      });
    });
}
