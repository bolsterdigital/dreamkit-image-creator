import { createHash, randomBytes } from 'node:crypto';
import { rasterInfo } from '../photo.ts';
import sharp from 'sharp';
import type { LogoChoice } from '../brand/logo.ts';
import { isIdentifier } from '../brand/profile.ts';
import type { Author } from './brands.ts';
import type { Db } from './db/index.ts';

export class LogoInputError extends Error {}

export const maxLogoBytes = 2 * 1024 * 1024;
const hash = (bytes: Buffer) => createHash('sha256').update(bytes).digest('hex');

export async function normalizeLogo(bytes: Buffer) {
  if (bytes.length > maxLogoBytes) throw new LogoInputError('Logo mag maximaal 2 MiB zijn.');
  const size = rasterInfo(bytes);
  if (size.width * size.height > 4_000_000)
    throw new LogoInputError('Logo mag maximaal 4 megapixel zijn.');
  const input = sharp(bytes, { limitInputPixels: 4_000_000, animated: true, failOn: 'warning' });
  const metadata = await input.metadata();
  if (!['png', 'webp'].includes(metadata.format ?? '') || (metadata.pages ?? 1) !== 1)
    throw new LogoInputError('Kies een statische PNG of WebP.');
  const { data, info } = await input
    .rotate()
    .resize(512, 512, { fit: 'inside', withoutEnlargement: true })
    .toColourspace('srgb')
    .ensureAlpha()
    .png()
    .toBuffer({ resolveWithObject: true });
  if (data.length > 1024 * 1024)
    throw new LogoInputError('Het genormaliseerde logo is groter dan 1 MiB.');
  const stats = await sharp(data).stats();
  if (!stats.channels[3]?.max) throw new LogoInputError('Het logo is volledig transparant.');
  return { bytes: data, width: info.width, height: info.height };
}

export function listLogos(db: Db, projectKey: string): Promise<LogoChoice[]> {
  return db
    .selectFrom('brand_logos')
    .where('project_key', '=', projectKey)
    .select(['id', 'sha256', 'width', 'height'])
    .orderBy('uploaded_at')
    .execute();
}

export function listLogoDetails(db: Db, projectKey: string) {
  return db
    .selectFrom('brand_logos')
    .where('project_key', '=', projectKey)
    .select(['id', 'width', 'height', 'license', 'uploaded_at', 'uploaded_by_name'])
    .orderBy('uploaded_at')
    .execute();
}

export async function addLogo(
  db: Db,
  projectKey: string,
  file: Awaited<ReturnType<typeof normalizeLogo>>,
  license: string,
  author: Author,
) {
  const id = 'logo-' + randomBytes(8).toString('hex');
  await db
    .insertInto('brand_logos')
    .values({
      ...file,
      id,
      project_key: projectKey,
      sha256: hash(file.bytes),
      license,
      uploaded_by: author.sub,
      uploaded_by_name: author.name ?? null,
    })
    .execute();
  return id;
}

export async function logoFile(db: Db, projectKey: string, id: string, expectedHash?: string) {
  if (!isIdentifier(id)) return;
  const file = await db
    .selectFrom('brand_logos')
    .where('project_key', '=', projectKey)
    .where('id', '=', id)
    .select(['bytes', 'sha256'])
    .executeTakeFirst();
  if (file && hash(file.bytes) === file.sha256 && (!expectedHash || expectedHash === file.sha256))
    return file;
}
