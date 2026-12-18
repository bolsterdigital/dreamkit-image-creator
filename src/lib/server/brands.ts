// The brand catalogue of a project: profiles, drafts, published revisions and
// uploaded fonts. Every function takes the key of the project the route already
// authorised (requireProject, requireBrandAdmin) and puts it in every query, so a
// profile or font of another project is never found, saved, published or served.
// An id from the address of another project gives the same answer as one that
// does not exist, and so does one that cannot be an id (`%00` in an address):
// it never reaches a query.
import { createHash, randomBytes } from 'node:crypto';
import { sql } from 'kysely';
import { listLogos, logoFile } from './logos.ts';
import type { UploadedFont } from '../brand/fonts.ts';
import { draftBrandProfile, isIdentifier, type DraftBrandProfile } from '../brand/profile.ts';
import { compose, publishProblems, sameContent, type Problem } from '../brand/publish.ts';
import type { Db } from './db/index.ts';
import type { BrandContent, FontFormat } from './db/schema.ts';

export interface Author {
  sub: string;
  name?: string;
}

/** Where a new project starts: Inter 700 and 400, white on #191933. */
export const startingContent: Omit<BrandContent, 'name'> = {
  colors: { primary: { background: '#191933', foreground: '#FFFFFF' } },
  typography: {
    heading: { family: 'Inter', weight: 700, face: { kind: 'catalog', key: 'inter' } },
    body: { family: 'Inter', weight: 400, face: { kind: 'catalog', key: 'inter' } },
  },
};

const profilesOf = (db: Db, projectKey: string) =>
  db.selectFrom('brand_profiles').where('project_key', '=', projectKey);

function latestRevisions(db: Db) {
  return db
    .selectFrom('brand_profile_revisions')
    .distinctOn('profile_id')
    .selectAll()
    .orderBy('profile_id')
    .orderBy('revision', 'desc');
}

/** What editors of the project may choose: the latest revision of each live profile. */
export async function publishedProfiles(db: Db, projectKey: string): Promise<DraftBrandProfile[]> {
  const rows = await profilesOf(db, projectKey)
    .innerJoin(latestRevisions(db).as('latest'), 'latest.profile_id', 'brand_profiles.id')
    .where('archived_at', 'is', null)
    .select('latest.document')
    .orderBy('position')
    .orderBy('id')
    .execute();
  return rows.map(({ document }) => document);
}

export interface ProfileSummary {
  id: string;
  name: string;
  archived: boolean;
  changed: boolean;
  primary: BrandContent['colors']['primary'];
  published?: { revision: number; publishedAt: Date };
}

export async function listProfiles(db: Db, projectKey: string): Promise<ProfileSummary[]> {
  const rows = await profilesOf(db, projectKey)
    .innerJoin('brand_profile_drafts as draft', 'draft.profile_id', 'brand_profiles.id')
    .leftJoin(latestRevisions(db).as('latest'), 'latest.profile_id', 'brand_profiles.id')
    .select([
      'brand_profiles.id',
      'archived_at',
      'draft.content',
      'latest.revision',
      'latest.document',
      'latest.published_at',
    ])
    .orderBy('position')
    .orderBy('id')
    .execute();
  return rows.map((row) => ({
    id: row.id,
    name: row.content.name,
    archived: row.archived_at !== null,
    changed: !!row.document && !sameContent(row.content, row.document),
    primary: row.content.colors.primary,
    published: row.revision
      ? { revision: row.revision, publishedAt: row.published_at! }
      : undefined,
  }));
}

export interface ProfileDetail {
  id: string;
  draft: { content: BrandContent; version: number };
  revisions: {
    revision: number;
    publishedAt: Date;
    publishedByName: string | null;
    document: DraftBrandProfile;
  }[];
}

/** A live (not archived) profile of this project, newest revision first. */
export async function getProfile(
  db: Db,
  projectKey: string,
  profileId: string,
): Promise<ProfileDetail | undefined> {
  if (!isIdentifier(profileId)) return;
  const profile = await profilesOf(db, projectKey)
    .innerJoin('brand_profile_drafts as draft', 'draft.profile_id', 'brand_profiles.id')
    .where('id', '=', profileId)
    .where('archived_at', 'is', null)
    .select(['id', 'draft.content', 'draft.version'])
    .executeTakeFirst();
  if (!profile) return;
  const revisions = await db
    .selectFrom('brand_profile_revisions')
    .where('profile_id', '=', profile.id)
    .select(['revision', 'published_at', 'published_by_name', 'document'])
    .orderBy('revision', 'desc')
    .execute();
  return {
    id: profile.id,
    draft: { content: profile.content, version: profile.version },
    revisions: revisions.map((row) => ({
      revision: row.revision,
      publishedAt: row.published_at,
      publishedByName: row.published_by_name,
      document: row.document,
    })),
  };
}

function slug(name: string) {
  return (
    name
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'profiel'
  );
}

/**
 * A new profile with a draft and no revision. The id is `<projectKey>-<slug>`,
 * with a number on a clash, and stays when the name changes.
 */
export async function createProfile(db: Db, projectKey: string, name: string, author: Author) {
  return db.transaction().execute(async (trx) => {
    // One creation at a time per project keeps positions and ids unique.
    await sql`SELECT pg_advisory_xact_lock(hashtext(${'brand:' + projectKey}))`.execute(trx);
    const first = await profilesOf(trx, projectKey)
      .innerJoin('brand_profile_drafts as draft', 'draft.profile_id', 'brand_profiles.id')
      .where('archived_at', 'is', null)
      .select('draft.content')
      .orderBy('position')
      .orderBy('id')
      .executeTakeFirst();
    const { position } = await profilesOf(trx, projectKey)
      .select(sql<number>`coalesce(max(position) + 1, 0)`.as('position'))
      .executeTakeFirstOrThrow();
    const base = `${projectKey}-${slug(name)}`.slice(0, 74).replace(/-+$/, '');
    let id = base;
    for (
      let n = 2;
      await trx.selectFrom('brand_profiles').where('id', '=', id).select('id').executeTakeFirst();
      n++
    )
      id = `${base}-${n}`;
    const { colors, typography } = first?.content ?? startingContent;
    await trx
      .insertInto('brand_profiles')
      .values({ id, project_key: projectKey, position })
      .execute();
    await trx
      .insertInto('brand_profile_drafts')
      .values({
        profile_id: id,
        content: JSON.stringify({ name, colors, typography }),
        version: 1,
        updated_by: author.sub,
      })
      .execute();
    return id;
  });
}

export type Saved = 'saved' | 'conflict' | 'missing';

/** Saves the draft only if nobody saved it since `version` was read. */
export async function saveDraft(
  db: Db,
  projectKey: string,
  profileId: string,
  content: BrandContent,
  version: number,
  author: Author,
): Promise<Saved> {
  if (!isIdentifier(profileId)) return 'missing';
  const live = profilesOf(db, projectKey)
    .where('id', '=', profileId)
    .where('archived_at', 'is', null)
    .select('id');
  const { numUpdatedRows } = await db
    .updateTable('brand_profile_drafts')
    .set({
      content: JSON.stringify(content),
      version: sql`version + 1`,
      updated_by: author.sub,
      updated_at: new Date(),
    })
    .where('profile_id', 'in', live)
    .where('version', '=', version)
    .executeTakeFirst();
  if (numUpdatedRows) return 'saved';
  return (await live.executeTakeFirst()) ? 'conflict' : 'missing';
}

/** Puts a published revision back in the draft; publishing it is the usual step. */
export async function useRevision(
  db: Db,
  projectKey: string,
  profileId: string,
  revision: number,
  version: number,
  author: Author,
): Promise<Saved> {
  const profile = await getProfile(db, projectKey, profileId);
  const found = profile?.revisions.find((row) => row.revision === revision);
  if (!found) return 'missing';
  const { name, colors, typography, logo } = found.document;
  return saveDraft(db, projectKey, profileId, { name, colors, typography, logo }, version, author);
}

export type Published =
  | { kind: 'published'; revision: number }
  | { kind: 'conflict' }
  | { kind: 'missing' }
  | { kind: 'refused'; problems: Problem[] };

/**
 * Publishes the draft as it was at `version`, as the next revision. One
 * transaction: the profile row is locked, so two publications never share a number.
 */
export async function publish(
  db: Db,
  projectKey: string,
  profileId: string,
  version: number,
  author: Author,
): Promise<Published> {
  if (!isIdentifier(profileId)) return { kind: 'missing' };
  return db.transaction().execute(async (trx) => {
    const profile = await profilesOf(trx, projectKey)
      .innerJoin('brand_profile_drafts as draft', 'draft.profile_id', 'brand_profiles.id')
      .where('id', '=', profileId)
      .where('archived_at', 'is', null)
      .select(['id', 'draft.content', 'draft.version'])
      .forUpdate('brand_profiles')
      .executeTakeFirst();
    if (!profile) return { kind: 'missing' };
    if (profile.version !== version) return { kind: 'conflict' };
    const previous = await trx
      .selectFrom('brand_profile_revisions')
      .where('profile_id', '=', profileId)
      .select('document')
      .orderBy('revision', 'desc')
      .executeTakeFirst();
    const revision = (previous?.document.revision ?? 0) + 1;
    const document = compose(profileId, revision, profile.content);
    const uploads = await listUploads(trx, projectKey);
    const logos = await listLogos(trx, projectKey);
    const problems = publishProblems(document, { uploads, logos, previous: previous?.document });
    if (document.logo && !(await logoFile(trx, projectKey, document.logo.id, document.logo.sha256)))
      return {
        kind: 'refused',
        problems: [{ field: 'logo', label: 'Logo', text: 'Dit logo is niet beschikbaar.' }],
      };
    if (problems.length) return { kind: 'refused', problems };
    await trx
      .insertInto('brand_profile_revisions')
      .values({
        profile_id: profileId,
        revision,
        document: JSON.stringify(draftBrandProfile.parse(document)),
        published_by: author.sub,
        published_by_name: author.name ?? null,
      })
      .execute();
    return { kind: 'published', revision };
  });
}

export type Archived = 'archived' | 'last' | 'missing';

export async function canArchive(db: Db, projectKey: string, profileId: string) {
  const published = await publishedProfiles(db, projectKey);
  return !(published.length === 1 && published[0]!.profileId === profileId);
}

/** Editors stop seeing the profile. The last live published profile stays. */
export async function archive(db: Db, projectKey: string, profileId: string): Promise<Archived> {
  if (!isIdentifier(profileId)) return 'missing';
  return db.transaction().execute(async (trx) => {
    await sql`SELECT pg_advisory_xact_lock(hashtext(${'brand:' + projectKey}))`.execute(trx);
    const found = await profilesOf(trx, projectKey)
      .where('id', '=', profileId)
      .where('archived_at', 'is', null)
      .select('id')
      .executeTakeFirst();
    if (!found) return 'missing';
    if (!(await canArchive(trx, projectKey, profileId))) return 'last';
    await trx
      .updateTable('brand_profiles')
      .set({ archived_at: new Date() })
      .where('project_key', '=', projectKey)
      .where('id', '=', profileId)
      .execute();
    return 'archived';
  });
}

export async function restore(db: Db, projectKey: string, profileId: string) {
  if (!isIdentifier(profileId)) return 'missing';
  const { numUpdatedRows } = await db
    .updateTable('brand_profiles')
    .set({ archived_at: null })
    .where('project_key', '=', projectKey)
    .where('id', '=', profileId)
    .where('archived_at', 'is not', null)
    .executeTakeFirst();
  return numUpdatedRows ? 'restored' : 'missing';
}

// ── Uploaded fonts ───────────────────────────────────────────────────────────

export { maxFontBytes } from '../brand/fonts.ts';

/** The format from the first bytes; the file name and the browser's type are not trusted. */
export function fontFormat(bytes: Uint8Array): FontFormat | undefined {
  const tag = Buffer.from(bytes.subarray(0, 4)).toString('latin1');
  if (tag === 'wOF2') return 'woff2';
  if (tag === 'wOFF') return 'woff';
  if (tag === '\0\x01\0\0' || tag === 'true') return 'truetype';
  if (tag === 'OTTO') return 'opentype';
}

export interface FontFile extends UploadedFont {
  format: FontFormat;
  license: string;
  uploadedAt: Date;
  uploadedByName: string | null;
}

/** The fonts a profile of this project may use, without their bytes. */
export function listUploads(db: Db, projectKey: string): Promise<UploadedFont[]> {
  return db
    .selectFrom('brand_fonts')
    .where('project_key', '=', projectKey)
    .select(['id', 'sha256', 'family', 'weight'])
    .orderBy(sql`lower(family)`)
    .orderBy('weight')
    .execute();
}

export async function listFonts(db: Db, projectKey: string): Promise<FontFile[]> {
  const rows = await db
    .selectFrom('brand_fonts')
    .where('project_key', '=', projectKey)
    .select([
      'id',
      'sha256',
      'family',
      'weight',
      'format',
      'license',
      'uploaded_at',
      'uploaded_by_name',
    ])
    .orderBy(sql`lower(family)`)
    .orderBy('weight')
    .execute();
  return rows.map(({ uploaded_at, uploaded_by_name, ...font }) => ({
    ...font,
    uploadedAt: uploaded_at,
    uploadedByName: uploaded_by_name,
  }));
}

export type Added = { kind: 'added'; id: string } | { kind: 'duplicate' };

/** Stores a checked font file. A file never changes or goes away: revisions point to it. */
export async function addFont(
  db: Db,
  projectKey: string,
  font: { family: string; weight: number; format: FontFormat; bytes: Uint8Array; license: string },
  author: Author,
): Promise<Added> {
  const id = 'font-' + randomBytes(8).toString('hex');
  const bytes = Buffer.from(font.bytes);
  const inserted = await db
    .insertInto('brand_fonts')
    .values({
      id,
      project_key: projectKey,
      family: font.family,
      weight: font.weight,
      format: font.format,
      sha256: createHash('sha256').update(bytes).digest('hex'),
      bytes,
      license: font.license,
      uploaded_by: author.sub,
      uploaded_by_name: author.name ?? null,
    })
    .onConflict((conflict) => conflict.doNothing())
    .returning('id')
    .executeTakeFirst();
  return inserted ? { kind: 'added', id } : { kind: 'duplicate' };
}

export async function fontFile(db: Db, projectKey: string, id: string) {
  if (!isIdentifier(id)) return;
  return db
    .selectFrom('brand_fonts')
    .where('project_key', '=', projectKey)
    .where('id', '=', id)
    .select(['bytes', 'format'])
    .executeTakeFirst();
}

// ── First fill ───────────────────────────────────────────────────────────────

/**
 * Puts profiles in an empty catalogue as published revisions, with their own
 * revision numbers. A profile that exists, in any project, is left alone.
 */
export async function seedProfiles(db: Db, projectKey: string, documents: DraftBrandProfile[]) {
  const added: string[] = [];
  const skipped: string[] = [];
  for (const input of documents) {
    const document = draftBrandProfile.parse(input);
    const done = await db.transaction().execute(async (trx) => {
      const { position } = await profilesOf(trx, projectKey)
        .select(sql<number>`coalesce(max(position) + 1, 0)`.as('position'))
        .executeTakeFirstOrThrow();
      const inserted = await trx
        .insertInto('brand_profiles')
        .values({ id: document.profileId, project_key: projectKey, position })
        .onConflict((conflict) => conflict.column('id').doNothing())
        .returning('id')
        .executeTakeFirst();
      if (!inserted) return false;
      const { name, colors, typography, logo } = document;
      await trx
        .insertInto('brand_profile_drafts')
        .values({
          profile_id: document.profileId,
          content: JSON.stringify({ name, colors, typography, logo }),
          version: 1,
          updated_by: 'seed',
        })
        .execute();
      await trx
        .insertInto('brand_profile_revisions')
        .values({
          profile_id: document.profileId,
          revision: document.revision,
          document: JSON.stringify(document),
          published_by: 'seed',
          published_by_name: null,
        })
        .execute();
      return true;
    });
    (done ? added : skipped).push(document.profileId);
  }
  return { added, skipped };
}
