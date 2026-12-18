import type { DraftBrandProfile } from './profile.ts';
import { sha256 } from './load-fonts.ts';
export type LogoRef = NonNullable<DraftBrandProfile['logo']>;
export type LogoResolver = (logo: LogoRef) => Promise<Blob>;

export async function loadLogo(resolve: LogoResolver, logo: LogoRef) {
  const blob = await resolve(logo);
  if ((await sha256(await blob.arrayBuffer())) !== logo.sha256) throw new Error('logo changed');
  return createImageBitmap(blob);
}
